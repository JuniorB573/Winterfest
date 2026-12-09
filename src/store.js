import { COUNTRIES, LANGUAGES, detectCountryFromBrowser } from './countries.js';
import {
  INITIAL_MARKERS,
  INITIAL_CHECKLISTS,
  INITIAL_MUTUAL_AID,
  RESPONDER_UNITS,
} from './data.js';
import { createTranslator } from './i18n.js';
import { fetchLiveWeather } from './liveServices.js';

const STORAGE_KEY = 'nordsecours_winterfest_state_v5';
export const RESPONDER_DEMO_CODE = '1120';

export function markersForCountry(countryCode) {
  const country = COUNTRIES[countryCode] || COUNTRIES.INTL;
  const source = country.mapProfile?.markers || INITIAL_MARKERS;
  return structuredClone(source).map((m) => ({
    flags: 0,
    verifiedByResponder: m.type === 'responder' || m.id.endsWith('-1'),
    ...m,
  }));
}

const defaultState = () => {
  const countryCode = detectCountryFromBrowser();
  const country = COUNTRIES[countryCode] || COUNTRIES.CA;
  const markers = markersForCountry(countryCode);
  return {
    schemaVersion: 5,
    lang: country.defaultLang || 'en-CA',
    countryCode,
    customLocation: null,
    mapMode: 'real',
    activeTab: 'map',
    polarTheme: false,
    bannerVisible: true,
    customBannerText: null,
    selectedMarkerId: markers[0]?.id || null,
    mapFilter: 'all',
    showRadarOverlay: true,
    markers,
    votedIds: [],
    flaggedIds: [],
    responderUnlocked: false,
    checklists: structuredClone(INITIAL_CHECKLISTS),
    mutualAid: structuredClone(INITIAL_MUTUAL_AID),
    units: structuredClone(RESPONDER_UNITS),
    weather: {
      tempC: -11,
      windKmh: 28,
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
    if (parsed.schemaVersion !== 5) return defaultState();
    const base = defaultState();
    const validLang = LANGUAGES[parsed.lang] ? parsed.lang : base.lang;
    return {
      ...base,
      ...parsed,
      lang: validLang,
      countryCode: COUNTRIES[parsed.countryCode] ? parsed.countryCode : base.countryCode,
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

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues
  }
  if (window.location.protocol.startsWith('http')) {
    fetch('/api/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        schemaVersion: 5,
        lang: state.lang,
        countryCode: state.countryCode,
        customLocation: state.customLocation,
        markers: state.markers,
        mutualAid: state.mutualAid,
        customBannerText: state.customBannerText,
        bannerVisible: state.bannerVisible,
      }),
    }).catch(() => {
      // Static mode fallback: silent no-op
    });
  }
}

export async function hydrateFromServerIfAvailable() {
  if (!window.location.protocol.startsWith('http')) return;
  try {
    const res = await fetch('/api/state', { cache: 'no-store' });
    if (!res.ok) return;
    const remote = await res.json();
    if (
      remote &&
      remote.schemaVersion === 5 &&
      Array.isArray(remote.markers) &&
      remote.markers.length > 0
    ) {
      state = {
        ...state,
        lang: LANGUAGES[remote.lang] ? remote.lang : state.lang,
        countryCode: COUNTRIES[remote.countryCode] ? remote.countryCode : state.countryCode,
        customLocation: remote.customLocation ?? state.customLocation,
        markers: remote.markers,
        mutualAid: Array.isArray(remote.mutualAid) ? remote.mutualAid : state.mutualAid,
        customBannerText: remote.customBannerText ?? state.customBannerText,
        bannerVisible:
          typeof remote.bannerVisible === 'boolean' ? remote.bannerVisible : state.bannerVisible,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      listeners.forEach((fn) => fn(state));
    }
  } catch {
    // Running statically without Python backend
  }
}

export function setState(updater) {
  const patch = typeof updater === 'function' ? updater(state) : updater;
  state = { ...state, ...patch };
  persist();
  listeners.forEach((fn) => fn(state));
}

export function confirmMarkerOnce(markerId) {
  if (state.votedIds.includes(markerId)) return false;
  setState((prev) => ({
    votedIds: [...prev.votedIds, markerId],
    markers: prev.markers.map((m) =>
      m.id === markerId ? { ...m, confirmations: (m.confirmations || 0) + 1 } : m
    ),
  }));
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
  return true;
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
    const customMarkers = prev.markers.filter(
      (m) => m.isCustom && m.countryCode === country.code
    );
    const nextMarkers = [...customMarkers, ...markersForCountry(country.code)];
    return {
      countryCode: country.code,
      customLocation: null,
      lang: country.defaultLang || 'en-CA',
      markers: nextMarkers,
      selectedMarkerId: nextMarkers[0]?.id || null,
      mapFilter: 'all',
    };
  });
  syncActiveWeather();
}

export function applyCustomLocation(place) {
  const matchedCode = COUNTRIES[place.countryCode] ? place.countryCode : 'INTL';
  const country = COUNTRIES[matchedCode];
  setState((prev) => {
    const customMarkers = prev.markers.filter(
      (m) => m.isCustom && m.countryCode === matchedCode
    );
    const nextMarkers = [...customMarkers, ...markersForCountry(matchedCode)];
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
      markers: nextMarkers,
      selectedMarkerId: nextMarkers[0]?.id || null,
      mapFilter: 'all',
    };
  });
  syncActiveWeather();
}

export function resetDemoData() {
  const preservedUnlock = state.responderUnlocked;
  localStorage.removeItem(STORAGE_KEY);
  state = {
    ...defaultState(),
    responderUnlocked: preservedUnlock,
  };
  persist();
  listeners.forEach((fn) => fn(state));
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
