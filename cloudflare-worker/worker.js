/**
 * Cloudflare Worker backend for NordSecours AI Assistant.
 * Holds your API key securely in Cloudflare Worker Secrets (never exposed to clients).
 *
 * Supported backends:
 *  - Gemini API: set secret AI_API_KEY (auto-detected if key starts with "AIza", or set var AI_PROVIDER="gemini")
 *  - OpenAI-compatible API: set secret AI_API_KEY and var AI_PROVIDER="openai"
 *  - Cloudflare Workers AI (no external key): bind [ai] in wrangler.toml
 */

const SYSTEM_PROMPT = `You are the official NordSecours Winterfest guide assistant.
Answer concisely in the user's language (French or English) using ONLY verified NordSecours features:
- Map & Reports: Uses real OpenStreetMap streets via Leaflet (free, no key) online, and falls back automatically to the built-in SVG Tactical Map offline (sw.js).
- Map Search: Users can search any report, shelter, street, or city in the map search bar with fuzzy/similarity suggestions.
- Reporting: Citizens click "+ Report on Map" then click the map to add Black ice, Power outage, Mutual aid, or Heated shelter pins (with optional max shelter capacity).
- Anti-fake Verification: Max 1 confirmation (👍) and 1 false-report flag (🚩) per device. Trust badges: Unverified, Community Confirmed (3+ 👍), Verified by Responders (🛡️). Reports reaching 3 🚩 flags without official verification are auto-hidden.
- Shelter Occupancy: Shelters with capacity show free beds and real-time −1 / +1 buttons.
- Responders HQ: Protected behind an access code so regular citizens cannot alter official alerts, verify/reject reports, register responder teams, or assign units.
- Country / City / Language: "Country" auto-detects or searches any city worldwide via Open-Meteo Geocoding, adapting emergency numbers (112, 911, 15, 18, 999...), °C/°F units, and default language. "Language" switches languages anytime.
- Weather: Syncs live temperature & wind via Open-Meteo and calculates wind-chill risk.
- SOS & Medical ID: Direct emergency numbers for the active country, GPS SMS builder, and 100% offline Medical ID stored in localStorage.
- Voice Readout: "Listen / Écouter" buttons read alerts, map reports, wind chill, first aid protocols, mutual aid, SOS numbers/SMS, and chat replies aloud.
- Data: Starts clean with 0 fictional incidents or shelters; only real user/responder entries appear.`;

function corsHeaders(origin = '*') {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json; charset=utf-8',
  };
}

async function callGemini(apiKey, userMessage, model = 'gemini-2.5-flash') {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts: [{ text: userMessage }] }],
      generationConfig: { temperature: 0.3, maxOutputTokens: 350 },
    }),
  });
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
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
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: corsHeaders(origin),
      });
    }

    try {
      const body = await request.json();
      const question = String(body?.question || '').trim();
      if (!question) {
        return new Response(JSON.stringify({ error: 'Missing question' }), {
          status: 400,
          headers: corsHeaders(origin),
        });
      }

      const lang = String(body?.lang || 'fr');
      const ctx = body?.context ? JSON.stringify(body.context) : '{}';
      const prompt = `Language: ${lang}\nApp context: ${ctx}\nUser question: ${question}`;

      const apiKey = env.GEMINI_API_KEY || env.AI_API_KEY || '';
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
        return new Response(JSON.stringify({ error: 'AI_API_KEY or Cloudflare AI binding not configured' }), {
          status: 503,
          headers: corsHeaders(origin),
        });
      }

      return new Response(JSON.stringify({ answer: answer.trim() }), {
        status: 200,
        headers: corsHeaders(origin),
      });
    } catch (err) {
      return new Response(JSON.stringify({ error: err.message || 'Worker error' }), {
        status: 500,
        headers: corsHeaders(origin),
      });
    }
  },
};
