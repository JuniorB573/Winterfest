/**
 * Cloudflare Worker backend for NordSecours:
 *  1) Shared multi-user state via Cloudflare KV binding (NORDSECOURS_KV)
 *  2) Server-side Responder authentication via Cloudflare Secret (RESPONDER_CODE) + HMAC-SHA256 tokens
 *  3) AI Assistant proxy via Cloudflare Secret (GEMINI_API_KEY / AI_API_KEY)
 */

const KV_KEY = 'shared_state_v6';

const SYSTEM_PROMPT = `You are the official NordSecours Winterfest guide assistant.
CRITICAL LANGUAGE RULE: Answer strictly and 100% in the exact requested Language (French, English, German, Dutch, or Italian — matching the requested Language code/name). Never mix languages or fall back to another language.
Use ONLY verified NordSecours features:
- Map & Reports: Uses real OpenStreetMap streets via Leaflet (free, no key) online, and falls back automatically to the built-in SVG Tactical Map offline (sw.js).
- Map Search: Users can search any report, shelter, street, or city in the map search bar with fuzzy/similarity suggestions.
- Reporting: Citizens click "+ Report on Map" then click the map to add Black ice, Power outage, Mutual aid, or Heated shelter pins (with optional max shelter capacity).
- Anti-fake Verification: Max 1 confirmation (👍) and 1 false-report flag (🚩) per device. Trust badges: Unverified, Community Confirmed (3+ 👍), Verified by Responders (🛡️). Reports reaching 3 🚩 flags without official verification are auto-hidden.
- Shelter Occupancy: Shelters with capacity show free beds and real-time −1 / +1 buttons.
- Responders HQ: Protected server-side via Cloudflare Secret so regular citizens cannot alter official alerts, verify/reject reports, register responder teams, or assign units.
- Country / City / Language: "Country" auto-detects or searches any city worldwide via Open-Meteo Geocoding, adapting emergency numbers (112, 911, 15, 18, 999...), °C/°F units, and default language. "Language" switches languages anytime.
- Weather: Syncs live temperature & wind via Open-Meteo and calculates wind-chill risk.
- SOS & Medical ID: Direct emergency numbers for the active country, GPS SMS builder, and 100% offline Medical ID stored in localStorage.
- Voice Readout: "Listen / Écouter" buttons read alerts, map reports, wind chill, first aid protocols, mutual aid, SOS numbers/SMS, and chat replies aloud.`;

function corsHeaders(origin = '*') {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  };
}

function jsonResponse(payload, status = 200, origin = '*') {
  return new Response(JSON.stringify(payload), {
    status,
    headers: corsHeaders(origin),
  });
}

function emptySharedState() {
  return {
    schemaVersion: 6,
    markers: [],
    mutualAid: [],
    units: [],
    customBannerText: null,
    bannerVisible: false,
    updatedAt: null,
  };
}

function stripInternalVotes(state) {
  return {
    schemaVersion: 6,
    markers: (state.markers || []).map(({ votedClients, flaggedClients, ...rest }) => rest),
    mutualAid: state.mutualAid || [],
    units: state.units || [],
    customBannerText: state.customBannerText ?? null,
    bannerVisible: Boolean(state.bannerVisible),
    updatedAt: state.updatedAt || null,
  };
}

function getKvStore(env) {
  if (!env || typeof env !== 'object') return null;
  if (env.NORDSECOURS_KV && typeof env.NORDSECOURS_KV.get === 'function') {
    return env.NORDSECOURS_KV;
  }
  return (
    Object.values(env).find(
      (v) => v && typeof v === 'object' && typeof v.get === 'function' && typeof v.put === 'function'
    ) || null
  );
}

async function readSharedState(env) {
  const kv = getKvStore(env);
  if (!kv) {
    return { state: emptySharedState(), kvConfigured: false };
  }
  try {
    const raw = await kv.get(KV_KEY, 'json');
    if (raw && raw.schemaVersion === 6) {
      return {
        state: {
          ...emptySharedState(),
          ...raw,
          markers: Array.isArray(raw.markers) ? raw.markers : [],
          mutualAid: Array.isArray(raw.mutualAid) ? raw.mutualAid : [],
          units: Array.isArray(raw.units) ? raw.units : [],
        },
        kvConfigured: true,
      };
    }
  } catch {
    // Fall through to empty state
  }
  return { state: emptySharedState(), kvConfigured: true };
}

async function writeSharedState(env, nextState) {
  const kv = getKvStore(env);
  if (!kv) return false;
  nextState.updatedAt = new Date().toISOString();
  await kv.put(KV_KEY, JSON.stringify(nextState));
  return true;
}

function toBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function importHmacKey(secret) {
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    'raw',
    enc.encode(`ns-session:${secret}`),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

async function createResponderToken(secret) {
  const payload = JSON.stringify({ role: 'responder', exp: Date.now() + 12 * 3600 * 1000 });
  const payloadB64 = toBase64Url(new TextEncoder().encode(payload));
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payloadB64));
  return `${payloadB64}.${toBase64Url(new Uint8Array(sig))}`;
}

async function verifyResponderToken(token, secret) {
  if (!token || !secret || !token.includes('.')) return false;
  const [payloadB64, sigB64] = token.split('.', 2);
  try {
    const key = await importHmacKey(secret);
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      fromBase64Url(sigB64),
      new TextEncoder().encode(payloadB64)
    );
    if (!valid) return false;
    const parsed = JSON.parse(new TextDecoder().decode(fromBase64Url(payloadB64)));
    return parsed.role === 'responder' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function applyCitizenAction(state, body) {
  const type = String(body?.type || '');
  const clientId = String(body?.clientId || 'anon').slice(0, 64);

  if (type === 'add_marker' && body?.marker && typeof body.marker === 'object') {
    const m = body.marker;
    const capMax = m.type === 'shelter' && Number(m.capacityMax) > 0 ? Math.min(5000, Number(m.capacityMax)) : undefined;
    const capUsed = capMax ? Math.max(0, Math.min(capMax, Number(m.capacityUsed || 0))) : undefined;
    const sanitized = {
      id: String(m.id || `m-${Date.now()}`).slice(0, 64),
      isCustom: true,
      countryCode: String(m.countryCode || 'INTL').slice(0, 8),
      type: ['shelter', 'ice', 'power', 'help'].includes(m.type) ? m.type : 'ice',
      title: String(m.title || '').slice(0, 140),
      zone: String(m.zone || '').slice(0, 140),
      x: Number(m.x) || 500,
      y: Number(m.y) || 320,
      lat: typeof m.lat === 'number' ? m.lat : undefined,
      lng: typeof m.lng === 'number' ? m.lng : undefined,
      severity: ['critical', 'moderate', 'info'].includes(m.severity) ? m.severity : 'moderate',
      status: 'open',
      description: String(m.description || '').slice(0, 600),
      capacityMax: capMax,
      capacityUsed: capUsed,
      amenities: Array.isArray(m.amenities) ? m.amenities.slice(0, 8) : undefined,
      confirmations: 1,
      flags: 0,
      votedClients: [clientId],
      flaggedClients: [],
      verifiedByResponder: false,
      updatedAt: { en: 'Just now', fr: "À l'instant", de: 'Gerade eben', nl: 'Zojuist', it: 'Adesso' },
      assignedUnit: null,
    };
    if (!sanitized.title) return { ok: false, error: 'Title required' };
    state.markers = [sanitized, ...state.markers].slice(0, 500);
    return { ok: true };
  }

  if (type === 'confirm_marker') {
    const id = String(body?.markerId || '');
    let changed = false;
    state.markers = state.markers.map((m) => {
      if (m.id !== id) return m;
      const voted = Array.isArray(m.votedClients) ? m.votedClients : [];
      if (voted.includes(clientId)) return m;
      changed = true;
      return { ...m, confirmations: (m.confirmations || 0) + 1, votedClients: [...voted, clientId] };
    });
    return { ok: changed, alreadyVoted: !changed };
  }

  if (type === 'flag_marker') {
    const id = String(body?.markerId || '');
    let changed = false;
    state.markers = state.markers.map((m) => {
      if (m.id !== id) return m;
      const flagged = Array.isArray(m.flaggedClients) ? m.flaggedClients : [];
      if (flagged.includes(clientId)) return m;
      changed = true;
      const nextFlags = (m.flags || 0) + 1;
      return {
        ...m,
        flags: nextFlags,
        flaggedClients: [...flagged, clientId],
        status: nextFlags >= 3 && !m.verifiedByResponder ? 'flagged' : m.status,
      };
    });
    return { ok: changed, alreadyFlagged: !changed };
  }

  if (type === 'adjust_shelter') {
    const id = String(body?.markerId || '');
    const delta = Number(body?.delta) > 0 ? 1 : -1;
    state.markers = state.markers.map((m) => {
      if (m.id !== id || m.type !== 'shelter' || !m.capacityMax) return m;
      const nextUsed = Math.max(0, Math.min(m.capacityMax, (m.capacityUsed || 0) + delta));
      return { ...m, capacityUsed: nextUsed };
    });
    return { ok: true };
  }

  if (type === 'add_aid' && body?.post && typeof body.post === 'object') {
    const p = body.post;
    const sanitized = {
      id: String(p.id || `a-${Date.now()}`).slice(0, 64),
      kind: p.kind === 'offer' ? 'offer' : 'request',
      urgent: Boolean(p.urgent),
      title: String(p.title || '').slice(0, 140),
      zone: String(p.zone || '').slice(0, 140),
      author: String(p.author || '').slice(0, 80),
      details: String(p.details || '').slice(0, 600),
      status: 'open',
      helper: null,
      time: { en: 'Just now', fr: "À l'instant", de: 'Gerade eben', nl: 'Zojuist', it: 'Adesso' },
    };
    if (!sanitized.title || !sanitized.author) return { ok: false, error: 'Fields required' };
    state.mutualAid = [sanitized, ...state.mutualAid].slice(0, 300);
    return { ok: true };
  }

  if (type === 'match_aid') {
    const id = String(body?.postId || '');
    const helper = String(body?.helper || '').trim().slice(0, 80);
    if (!helper) return { ok: false, error: 'Helper name required' };
    state.mutualAid = state.mutualAid.map((p) =>
      p.id === id ? { ...p, status: 'matched', helper } : p
    );
    return { ok: true };
  }

  return { ok: false, error: 'Unknown citizen action' };
}

function applyResponderAction(state, body) {
  const type = String(body?.type || '');

  if (type === 'broadcast') {
    const text = String(body?.text || '').trim().slice(0, 280);
    if (!text) return { ok: false, error: 'Text required' };
    state.customBannerText = text;
    state.bannerVisible = true;
    return { ok: true };
  }

  if (type === 'clear_broadcast') {
    state.customBannerText = null;
    state.bannerVisible = false;
    return { ok: true };
  }

  if (type === 'verify_marker') {
    const id = String(body?.markerId || '');
    state.markers = state.markers.map((m) =>
      m.id === id
        ? {
            ...m,
            verifiedByResponder: true,
            status: m.status === 'flagged' ? 'open' : m.status,
            updatedAt: { en: 'Just now', fr: "À l'instant", de: 'Gerade eben', nl: 'Zojuist', it: 'Adesso' },
          }
        : m
    );
    return { ok: true };
  }

  if (type === 'reject_marker') {
    const id = String(body?.markerId || '');
    state.markers = state.markers.filter((m) => m.id !== id);
    return { ok: true };
  }

  if (type === 'resolve_marker') {
    const id = String(body?.markerId || '');
    state.markers = state.markers.map((m) =>
      m.id === id ? { ...m, status: 'resolved', updatedAt: { en: 'Resolved', fr: 'Résolu', de: 'Gelöst', nl: 'Opgelost', it: 'Risolto' } } : m
    );
    return { ok: true };
  }

  if (type === 'reopen_marker') {
    const id = String(body?.markerId || '');
    state.markers = state.markers.map((m) =>
      m.id === id ? { ...m, status: 'open', updatedAt: { en: 'Reopened', fr: 'Rouvert', de: 'Wiedereröffnet', nl: 'Heropend', it: 'Riaperto' } } : m
    );
    return { ok: true };
  }

  if (type === 'assign_unit') {
    const id = String(body?.markerId || '');
    const unit = body?.unit ? String(body.unit).slice(0, 80) : null;
    state.markers = state.markers.map((m) =>
      m.id === id
        ? {
            ...m,
            assignedUnit: unit,
            status: unit && m.status === 'open' ? 'in_progress' : m.status,
            updatedAt: { en: 'Just now', fr: "À l'instant", de: 'Gerade eben', nl: 'Zojuist', it: 'Adesso' },
          }
        : m
    );
    return { ok: true };
  }

  if (type === 'add_unit' && body?.unit) {
    const u = body.unit;
    const sanitized = {
      id: String(u.id || `u-${Date.now()}`).slice(0, 64),
      name: String(u.name || '').trim().slice(0, 80),
      type: String(u.type || '').trim().slice(0, 80),
      zone: String(u.zone || '').trim().slice(0, 80),
      statusKey: 'statusAvailable',
    };
    if (!sanitized.name) return { ok: false, error: 'Unit name required' };
    state.units = [...state.units, sanitized].slice(0, 100);
    return { ok: true };
  }

  if (type === 'update_unit_status') {
    const id = String(body?.unitId || '');
    const statusKey = ['statusAvailable', 'statusInIntervention', 'statusDeployed'].includes(body?.statusKey)
      ? body.statusKey
      : 'statusAvailable';
    state.units = state.units.map((u) => (u.id === id ? { ...u, statusKey } : u));
    return { ok: true };
  }

  if (type === 'remove_unit') {
    const id = String(body?.unitId || '');
    state.units = state.units.filter((u) => u.id !== id);
    return { ok: true };
  }

  return { ok: false, error: 'Unknown responder action' };
}

async function postGeminiModel(apiKey, model, userMessage) {
  const cleanModel = String(model).replace(/^models\//, '');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cleanModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const generationConfig = {
    temperature: 0.3,
    maxOutputTokens: 350,
    ...(cleanModel.includes('2.5') ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
  };
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts: [{ text: userMessage }] }],
      generationConfig,
    }),
  });
}

async function discoverGeminiModels(apiKey) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`,
    { signal: AbortSignal.timeout(6000) }
  );
  if (!res.ok) return [];
  const data = await res.json();
  return (data?.models || [])
    .filter(
      (m) =>
        Array.isArray(m.supportedGenerationMethods) &&
        m.supportedGenerationMethods.includes('generateContent') &&
        /gemini/i.test(m.name || '') &&
        !/tts|image|audio|robotics|computer-use|embedding|aqa/i.test(m.name || '')
    )
    .sort((a, b) => {
      const score = (name) =>
        (/gemini-2\.5-flash$/i.test(name) ? 5 : 0) +
        (/gemini-flash-latest/i.test(name) ? 4 : 0) +
        (/gemini-2\.0-flash$/i.test(name) ? 3 : 0) +
        (/flash/i.test(name) && !/preview/i.test(name) ? 2 : 0) +
        (/flash/i.test(name) ? 1 : 0);
      return score(b.name) - score(a.name);
    })
    .slice(0, 4)
    .map((m) => String(m.name).replace(/^models\//, ''));
}

async function callGemini(apiKey, userMessage, preferredModel) {
  const preset = [
    preferredModel,
    'gemini-2.5-flash',
    'gemini-2.0-flash',
    'gemini-2.5-flash-lite',
    'gemini-flash-latest',
  ].filter(Boolean);

  const tried = new Set();
  let lastError = 'Gemini request failed';
  const isRetryable = (status) => status === 404 || status === 429 || status === 503 || status === 400;

  for (const model of preset) {
    if (tried.has(model)) continue;
    tried.add(model);
    const res = await postGeminiModel(apiKey, model, userMessage);
    if (res.ok) {
      const data = await res.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    }
    const errText = await res.text().catch(() => '');
    lastError = `Gemini HTTP ${res.status} (${model}): ${errText.slice(0, 180)}`;
    if (!isRetryable(res.status)) throw new Error(lastError);
  }

  const discovered = await discoverGeminiModels(apiKey);
  for (const model of discovered) {
    if (tried.has(model)) continue;
    tried.add(model);
    const res = await postGeminiModel(apiKey, model, userMessage);
    if (res.ok) {
      const data = await res.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    }
    const errText = await res.text().catch(() => '');
    lastError = `Gemini HTTP ${res.status} (${model}): ${errText.slice(0, 180)}`;
    if (!isRetryable(res.status)) throw new Error(lastError);
  }

  throw new Error(lastError);
}

async function callOpenAICompatible(apiKey, userMessage, env) {
  const baseUrl = env.AI_BASE_URL || 'https://api.openai.com/v1/chat/completions';
  const model = env.AI_MODEL || 'gpt-4o-mini';
  const res = await fetch(baseUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      max_tokens: 350,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userMessage },
      ],
    }),
  });
  if (!res.ok) throw new Error(`API HTTP ${res.status}`);
  const data = await res.json();
  return data?.choices?.[0]?.message?.content || '';
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '*';
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    // 1. Shared state read
    if (request.method === 'GET' && path === '/api/state') {
      const { state, kvConfigured } = await readSharedState(env);
      return jsonResponse({ ...stripInternalVotes(state), kvConfigured }, 200, origin);
    }

    // 2. Citizen public actions (saved to shared KV)
    if (request.method === 'POST' && path === '/api/action') {
      if (!getKvStore(env)) {
        return jsonResponse({ ok: false, kvConfigured: false, error: 'NORDSECOURS_KV not bound' }, 503, origin);
      }
      const body = await request.json().catch(() => null);
      const { state } = await readSharedState(env);
      const result = applyCitizenAction(state, body);
      if (!result.ok) {
        return jsonResponse({ ...result, kvConfigured: true }, 400, origin);
      }
      await writeSharedState(env, state);
      return jsonResponse({ ...result, kvConfigured: true, state: stripInternalVotes(state) }, 200, origin);
    }

    // 3. Server-side Responder authentication
    if (request.method === 'POST' && path === '/api/responder/auth') {
      const secret = String(env.RESPONDER_CODE || '').trim();
      if (!secret) {
        return jsonResponse({ ok: false, error: 'RESPONDER_CODE secret not configured' }, 503, origin);
      }
      const body = await request.json().catch(() => null);
      const pin = String(body?.code || '').trim();
      if (!pin || pin !== secret) {
        return jsonResponse({ ok: false, error: 'Invalid access code' }, 401, origin);
      }
      const token = await createResponderToken(secret);
      return jsonResponse({ ok: true, token }, 200, origin);
    }

    // 4. Protected Responder actions
    if (request.method === 'POST' && path === '/api/responder/action') {
      const secret = String(env.RESPONDER_CODE || '').trim();
      const authHeader = request.headers.get('Authorization') || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      const isAuthed = await verifyResponderToken(token, secret);
      if (!isAuthed) {
        return jsonResponse({ ok: false, error: 'Unauthorized' }, 401, origin);
      }
      if (!getKvStore(env)) {
        return jsonResponse({ ok: false, kvConfigured: false, error: 'NORDSECOURS_KV not bound' }, 503, origin);
      }
      const body = await request.json().catch(() => null);
      const { state } = await readSharedState(env);
      const result = applyResponderAction(state, body);
      if (!result.ok) {
        return jsonResponse(result, 400, origin);
      }
      await writeSharedState(env, state);
      return jsonResponse({ ok: true, kvConfigured: true, state: stripInternalVotes(state) }, 200, origin);
    }

    // 5. AI Assistant endpoint (POST / or /api/assistant)
    if (request.method === 'POST' && (path === '/' || path === '/api/assistant')) {
      try {
        const body = await request.json();
        const question = String(body?.question || '').trim();
        if (!question) {
          return jsonResponse({ error: 'Missing question' }, 400, origin);
        }

        const lang = String(body?.lang || 'en');
        const langName = String(body?.langName || lang);
        const ctx = body?.context ? JSON.stringify(body.context) : '{}';
        const prompt = `Requested Language: ${langName} [${lang}]\nApp context: ${ctx}\nUser question: ${question}\nReply strictly in ${langName}.`;

        const apiKey = String(env.GEMINI_API_KEY || env.AI_API_KEY || '').trim();
        let answer = '';
        if (apiKey) {
          const defaultProvider = env.GEMINI_API_KEY || apiKey.startsWith('AIza') ? 'gemini' : 'openai';
          const provider = (env.AI_PROVIDER || defaultProvider).toLowerCase();
          answer =
            provider === 'gemini'
              ? await callGemini(apiKey, prompt, env.AI_MODEL || 'gemini-2.5-flash')
              : await callOpenAICompatible(apiKey, prompt, env);
        } else if (env.AI) {
          const res = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
            messages: [
              { role: 'system', content: SYSTEM_PROMPT },
              { role: 'user', content: prompt },
            ],
          });
          answer = res?.response || '';
        } else {
          return jsonResponse({ error: 'GEMINI_API_KEY or AI_API_KEY not configured' }, 503, origin);
        }

        return jsonResponse({ answer: answer.trim() }, 200, origin);
      } catch (err) {
        return jsonResponse({ error: err.message || 'Worker error' }, 500, origin);
      }
    }

    return jsonResponse({ error: 'Not found' }, 404, origin);
  },
};
