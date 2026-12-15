import { DEFAULT_CLOUDFLARE_WORKER_URL } from './assistantKnowledge.js';
import { COUNTRIES, LANGUAGES, detectCountryFromBrowser } from './countries.js';
import { INITIAL_CHECKLISTS } from './data.js';
import { createTranslator } from './i18n.js';
import { fetchLiveWeather } from './liveServices.js';

const STORAGE_KEY = 'nordsecours_winterfest_state_v6';
const CLIENT_ID_KEY = 'nordsecours_client_id';
const RESPONDER_TOKEN_KEY = 'nordsecours_responder_token';

function getApiBase() {
  if (typeof window === 'undefined') return '';
  const host = window.location.hostname;
  if (host === '127.0.0.1' || host === 'localhost') return '';
  return String(DEFAULT_CLOUDFLARE_WORKER_URL || '').replace(/\/+$/, '');
}

function getClientId() {
  try {
    let id = localStorage.getItem(CLIENT_ID_KEY);
    if (!id) {
      id =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `c-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(CLIENT_ID_KEY, id);
    }
    return id;
  } catch {
    return 'anon';
  }
}

function getResponderToken() {
  try {
    return sessionStorage.getItem(RESPONDER_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

function setResponderToken(token) {
  try {
    if (token) sessionStorage.setItem(RESPONDER_TOKEN_KEY, token);
    else sessionStorage.removeItem(RESPONDER_TOKEN_KEY);
  } catch {
    // Ignore storage issues
  }
}

const defaultState = () => {
  const countryCode = detectCountryFromBrowser();
  const country = COUNTRIES[countryCode] || COUNTRIES.CA;
  return {
    schemaVersion: 6,
    lang: country.defaultLang || 'en-CA',
    countryCode,
    customLocation: null,
    mapMode: 'real',
    activeTab: 'map',
    polarTheme: false,
    bannerVisible: false,
    customBannerText: null,
    selectedMarkerId: null,
    mapFilter: 'all',
    showRadarOverlay: false,
    markers: [],
    votedIds: [],
    flaggedIds: [],
    responderUnlocked: Boolean(getResponderToken()),
    syncMode: 'local', // 'shared' | 'local' | 'offline'
    checklists: structuredClone(INITIAL_CHECKLISTS),
    mutualAid: [],
    units: [],
    assistantVoiceMode: false,
    weather: {
      tempC: 0,
      windKmh: 0,
      isLive: false,
      syncedAt: null,
    },
    medicalProfile: {
      fullName: '',
      bloodType: 'O+',
      allergies: '',
      conditions: '',
      emergencyContact: '',
    },
  };
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    if (parsed.schemaVersion !== 6) return defaultState();
    const base = defaultState();
    const validLang = LANGUAGES[parsed.lang] ? parsed.lang : base.lang;
    return {
      ...base,
      ...parsed,
      lang: validLang,
      countryCode: COUNTRIES[parsed.countryCode] ? parsed.countryCode : base.countryCode,
      responderUnlocked: Boolean(getResponderToken()),
      markers: Array.isArray(parsed.markers) ? parsed.markers : [],
      mutualAid: Array.isArray(parsed.mutualAid) ? parsed.mutualAid : [],
      units: Array.isArray(parsed.units) ? parsed.units : [],
      votedIds: Array.isArray(parsed.votedIds) ? parsed.votedIds : [],
      flaggedIds: Array.isArray(parsed.flaggedIds) ? parsed.flaggedIds : [],
      weather: { ...base.weather, ...(parsed.weather || {}) },
      medicalProfile: { ...base.medicalProfile, ...(parsed.medicalProfile || {}) },
    };
  } catch {
    return defaultState();
  }
}

let state = loadState();
const listeners = new Set();

export const { t, loc } = createTranslator(() => state.lang);

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getActiveCenter() {
  if (state.customLocation && typeof state.customLocation.lat === 'number') {
    return [state.customLocation.lat, state.customLocation.lon];
  }
  const country = COUNTRIES[state.countryCode] || COUNTRIES.CA;
  return country.mapProfile?.center || [45.5017, -73.5673];
}

function saveLocal() {
  try {
    const { syncMode, responderUnlocked, ...persistable } = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
  } catch {
    // Ignore storage quota issues
  }
}

function applySharedSnapshot(remote) {
  if (!remote || remote.schemaVersion !== 6 || !Array.isArray(remote.markers)) return;
  const nextSyncMode = remote.kvConfigured === false ? 'local' : 'shared';
  state = {
    ...state,
    syncMode: nextSyncMode,
    markers: remote.markers,
    mutualAid: Array.isArray(remote.mutualAid) ? remote.mutualAid : state.mutualAid,
    units: Array.isArray(remote.units) ? remote.units : state.units,
    customBannerText: remote.customBannerText ?? null,
    bannerVisible:
      typeof remote.bannerVisible === 'boolean' ? remote.bannerVisible : state.bannerVisible,
  };
  saveLocal();
  listeners.forEach((fn) => fn(state));
}

export async function hydrateFromServerIfAvailable() {
  if (!window.location.protocol.startsWith('http')) return;
  if (navigator.onLine === false) {
    if (state.syncMode !== 'offline') {
      state = { ...state, syncMode: 'offline' };
      listeners.forEach((fn) => fn(state));
    }
    return;
  }
  const base = getApiBase();
  try {
    const res = await fetch(`${base}/api/state`, { cache: 'no-store' });
    if (!res.ok) return;
    const remote = await res.json();
    if (remote && remote.schemaVersion === 6 && Array.isArray(remote.markers)) {
      applySharedSnapshot(remote);
    } else if (remote && remote.kvConfigured === false) {
      state = { ...state, syncMode: 'local' };
      listeners.forEach((fn) => fn(state));
    }
  } catch {
    // Offline or API unreachable; stay in local mode
  }
}

export function setState(updater) {
  const patch = typeof updater === 'function' ? updater(state) : updater;
  state = { ...state, ...patch };
  saveLocal();
  listeners.forEach((fn) => fn(state));
}

async function postCitizenAction(payload) {
  if (!window.location.protocol.startsWith('http') || navigator.onLine === false) return;
  try {
    const res = await fetch(`${getApiBase()}/api/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, clientId: getClientId() }),
    });
    if (!res.ok) return;
    const data = await res.json();
    if (data?.state) applySharedSnapshot({ ...data.state, kvConfigured: data.kvConfigured });
  } catch {
    // Keep optimistic local update
  }
}

export function addMarkerReport(marker) {
  setState((prev) => ({
    markers: [marker, ...prev.markers],
    selectedMarkerId: marker.id,
    mapFilter: 'all',
  }));
  postCitizenAction({ type: 'add_marker', marker });
}

export function confirmMarkerOnce(markerId) {
  if (state.votedIds.includes(markerId)) return false;
  setState((prev) => ({
    votedIds: [...prev.votedIds, markerId],
    markers: prev.markers.map((m) =>
      m.id === markerId ? { ...m, confirmations: (m.confirmations || 0) + 1 } : m
    ),
  }));
  postCitizenAction({ type: 'confirm_marker', markerId });
  return true;
}

export function flagMarkerOnce(markerId) {
  if (state.flaggedIds.includes(markerId)) return false;
  setState((prev) => ({
    flaggedIds: [...prev.flaggedIds, markerId],
    markers: prev.markers.map((m) => {
      if (m.id !== markerId) return m;
      const nextFlags = (m.flags || 0) + 1;
      return {
        ...m,
        flags: nextFlags,
        status: nextFlags >= 3 && !m.verifiedByResponder ? 'flagged' : m.status,
      };
    }),
  }));
  postCitizenAction({ type: 'flag_marker', markerId });
  return true;
}

export function adjustShelterOccupancy(markerId, delta) {
  setState((prev) => ({
    markers: prev.markers.map((m) => {
      if (m.id !== markerId || m.type !== 'shelter' || !m.capacityMax) return m;
      const nextUsed = Math.max(0, Math.min(m.capacityMax, (m.capacityUsed || 0) + delta));
      return { ...m, capacityUsed: nextUsed };
    }),
  }));
  postCitizenAction({ type: 'adjust_shelter', markerId, delta });
}

export function addMutualAidPost(post) {
  setState((prev) => ({ mutualAid: [post, ...prev.mutualAid] }));
  postCitizenAction({ type: 'add_aid', post });
}

export function matchMutualAidPost(postId, helper) {
  setState((prev) => ({
    mutualAid: prev.mutualAid.map((p) =>
      p.id === postId ? { ...p, status: 'matched', helper } : p
    ),
  }));
  postCitizenAction({ type: 'match_aid', postId, helper });
}

export async function authenticateResponder(code) {
  if (navigator.onLine === false) {
    return { ok: false, reason: 'offline' };
  }
  try {
    const res = await fetch(`${getApiBase()}/api/responder/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: String(code || '').trim() }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data?.ok && data?.token) {
      setResponderToken(data.token);
      setState({ responderUnlocked: true });
      await hydrateFromServerIfAvailable();
      return { ok: true };
    }
    if (res.status === 503) return { ok: false, reason: 'not_configured' };
    return { ok: false, reason: 'invalid' };
  } catch {
    return { ok: false, reason: 'offline' };
  }
}

export function lockResponderHq() {
  setResponderToken('');
  setState({ responderUnlocked: false });
}

export async function dispatchResponderAction(payload, optimisticUpdater) {
  const token = getResponderToken();
  if (!token) {
    lockResponderHq();
    return { ok: false, reason: 'unauthorized' };
  }
  if (optimisticUpdater) {
    setState(optimisticUpdater);
  }
  try {
    const res = await fetch(`${getApiBase()}/api/responder/action`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    if (res.status === 401) {
      lockResponderHq();
      await hydrateFromServerIfAvailable();
      return { ok: false, reason: 'unauthorized' };
    }
    const data = await res.json().catch(() => ({}));
    if (res.ok && data?.state) {
      applySharedSnapshot({ ...data.state, kvConfigured: data.kvConfigured });
      return { ok: true };
    }
    return { ok: false, reason: data?.error || 'error' };
  } catch {
    return { ok: false, reason: 'offline' };
  }
}

export async function syncActiveWeather() {
  const [lat, lon] = getActiveCenter();
  const live = await fetchLiveWeather(lat, lon);
  if (!live) return false;
  setState((prev) => ({
    weather: {
      ...prev.weather,
      tempC: live.tempC,
      windKmh: live.windKmh,
      isLive: true,
      syncedAt: live.syncedAt,
    },
  }));
  return true;
}

export function switchCountry(nextCode) {
  const country = COUNTRIES[nextCode] || COUNTRIES.INTL;
  setState((prev) => {
    const countryMarkers = prev.markers.filter((m) => m.countryCode === country.code);
    return {
      countryCode: country.code,
      customLocation: null,
      lang: country.defaultLang || 'en-CA',
      selectedMarkerId: countryMarkers[0]?.id || null,
      mapFilter: 'all',
    };
  });
  syncActiveWeather();
}

export function applyCustomLocation(place) {
  const matchedCode = COUNTRIES[place.countryCode] ? place.countryCode : 'INTL';
  const country = COUNTRIES[matchedCode];
  setState((prev) => {
    const countryMarkers = prev.markers.filter((m) => m.countryCode === matchedCode);
    return {
      countryCode: matchedCode,
      customLocation: {
        city: place.name,
        countryLabel: place.country || loc(country.name),
        isoCode: place.countryCode,
        lat: place.lat,
        lon: place.lon,
      },
      lang: country.defaultLang || prev.lang,
      selectedMarkerId: countryMarkers[0]?.id || null,
      mapFilter: 'all',
    };
  });
  syncActiveWeather();
}

export function computeWindChill(tempC, windKmh) {
  if (tempC > 10 || windKmh < 4.8) return Math.round(tempC);
  const wc =
    13.12 +
    0.6215 * tempC -
    11.37 * Math.pow(windKmh, 0.16) +
    0.3965 * tempC * Math.pow(windKmh, 0.16);
  return Math.round(wc);
}
