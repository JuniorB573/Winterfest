import { COUNTRIES, LANGUAGES, detectCountryFromBrowser } from './countries.js';
import {
  INITIAL_MARKERS,
  INITIAL_CHECKLISTS,
  INITIAL_MUTUAL_AID,
  RESPONDER_UNITS,
} from './data.js';
import { createTranslator } from './i18n.js';

const STORAGE_KEY = 'nordsecours_winterfest_state_v3';

export function markersForCountry(countryCode) {
  const country = COUNTRIES[countryCode] || COUNTRIES.CA;
  const source = country.mapProfile?.markers || INITIAL_MARKERS;
  return structuredClone(source);
}

const defaultState = () => {
  const countryCode = detectCountryFromBrowser();
  const country = COUNTRIES[countryCode] || COUNTRIES.CA;
  const markers = markersForCountry(countryCode);
  return {
    schemaVersion: 3,
    lang: country.defaultLang || 'en',
    countryCode,
    activeTab: 'map',
    polarTheme: false,
    bannerVisible: true,
    customBannerText: null,
    selectedMarkerId: markers[0]?.id || null,
    mapFilter: 'all',
    showRadarOverlay: true,
    markers,
    checklists: structuredClone(INITIAL_CHECKLISTS),
    mutualAid: structuredClone(INITIAL_MUTUAL_AID),
    units: structuredClone(RESPONDER_UNITS),
    weather: {
      tempC: -11,
      windKmh: 28,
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
    if (parsed.schemaVersion !== 3) return defaultState();
    const base = defaultState();
    const validLang = LANGUAGES[parsed.lang] ? parsed.lang : base.lang;
    return {
      ...base,
      ...parsed,
      lang: validLang,
      countryCode: COUNTRIES[parsed.countryCode] ? parsed.countryCode : base.countryCode,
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
        schemaVersion: 3,
        lang: state.lang,
        countryCode: state.countryCode,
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
      remote.schemaVersion === 3 &&
      Array.isArray(remote.markers) &&
      remote.markers.length > 0
    ) {
      state = {
        ...state,
        lang: LANGUAGES[remote.lang] ? remote.lang : state.lang,
        countryCode: COUNTRIES[remote.countryCode] ? remote.countryCode : state.countryCode,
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

export function switchCountry(nextCode) {
  const country = COUNTRIES[nextCode] || COUNTRIES.CA;
  setState((prev) => {
    const customMarkers = prev.markers.filter(
      (m) => m.isCustom && m.countryCode === country.code
    );
    const nextMarkers = [...customMarkers, ...markersForCountry(country.code)];
    return {
      countryCode: country.code,
      lang: country.defaultLang || 'en',
      markers: nextMarkers,
      selectedMarkerId: nextMarkers[0]?.id || null,
      mapFilter: 'all',
    };
  });
}

export function resetDemoData() {
  localStorage.removeItem(STORAGE_KEY);
  state = defaultState();
  persist();
  listeners.forEach((fn) => fn(state));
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
