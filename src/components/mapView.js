import { COUNTRIES, guessCountryFromCoords } from '../countries.js';
import { MARKER_TYPES } from '../data.js';
import { reverseGeocode, searchLocations } from '../liveServices.js';
import { listenButtonHtml } from '../speech.js';
import {
  addMarkerReport,
  adjustShelterOccupancy,
  applyCustomLocation,
  confirmMarkerOnce,
  flagMarkerOnce,
  getActiveCenter,
  getState,
  loc,
  setState,
  t,
} from '../store.js';
import { escapeHtml, openModal, severityBadge, showToast, statusBadge, trustBadge } from '../ui.js';

let isPlacingPin = false;
let isSearchBandOpen = true;
let isLocationPillVisible = true;
let zoomLevel = 1;
let pan = { x: 0, y: 0 };
let leafletInstance = null;
let searchDebounceTimer = null;
let reverseGeoTimer = null;
let pendingFocusZoom = null;
let lastStoreCenterKey = '';
let viewportOverride = null;

function isoToFlag(iso2) {
  const code = String(iso2 || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return '🌍';
  return String.fromCodePoint(...code.split('').map((c) => 127397 + c.charCodeAt(0)));
}

function normalizeSearch(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function editDistance(a, b) {
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function similarityScore(query, haystack) {
  const q = normalizeSearch(query);
  const h = normalizeSearch(haystack);
  if (!q || !h) return 0;
  if (h.includes(q)) return 100 + (h.startsWith(q) ? 20 : 0);

  const qWords = q.split(' ').filter((w) => w.length >= 2);
  const hWords = h.split(' ').filter((w) => w.length >= 2);
  let score = 0;
  for (const qw of qWords) {
    let bestWord = 0;
    for (const hw of hWords) {
      if (hw.includes(qw)) {
        bestWord = Math.max(bestWord, 45);
      } else if (qw.length >= 3 && hw.length >= 3) {
        const dist = editDistance(qw, hw.slice(0, Math.max(qw.length, hw.length)));
        const maxLen = Math.max(qw.length, hw.length);
        const ratio = 1 - dist / maxLen;
        if (ratio >= 0.55) {
          bestWord = Math.max(bestWord, Math.round(ratio * 40));
        }
      }
    }
    score += bestWord;
  }
  return score;
}

function findSimilarMarkers(query, markers) {
  const q = normalizeSearch(query);
  if (!q) return [];
  return markers
    .filter((m) => m.status !== 'resolved' && m.status !== 'flagged')
    .map((m) => {
      const meta = MARKER_TYPES[m.type] || MARKER_TYPES.ice;
      const text = `${loc(m.title)} ${loc(m.zone)} ${loc(m.description)} ${loc(meta.label)}`;
      return { marker: m, score: similarityScore(q, text) };
    })
    .filter((entry) => entry.score >= 22)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((entry) => entry.marker);
}

function markerToLatLng(marker, center) {
  if (typeof marker.lat === 'number' && typeof marker.lng === 'number') {
    return [marker.lat, marker.lng];
  }
  const lat = center[0] + (320 - marker.y) * 0.00018;
  const lng = center[1] + (marker.x - 500) * 0.00028;
  return [lat, lng];
}

function latLngToGrid(lat, lng, center) {
  const x = Math.max(40, Math.min(960, Math.round(500 + (lng - center[1]) / 0.00028)));
  const y = Math.max(40, Math.min(600, Math.round(320 - (lat - center[0]) / 0.00018)));
  return { x, y };
}

function renderShelterStats(marker) {
  if (marker.type !== 'shelter' || !marker.capacityMax) return '';
  const pct = Math.min(100, Math.round((marker.capacityUsed / marker.capacityMax) * 100));
  const free = Math.max(0, marker.capacityMax - marker.capacityUsed);
  const amenities = (marker.amenities || [])
    .map((a) => `<span class="badge badge--neutral">${escapeHtml(loc(a))}</span>`)
    .join('');

  return `
    <div style="margin:10px 0;">
      <div class="row-between" style="font-size:0.82rem;margin-bottom:4px;">
        <strong>${escapeHtml(t('shelterOccupancy'))}</strong>
        <span class="mono">${marker.capacityUsed}/${marker.capacityMax} (${escapeHtml(t('spotsFree', { n: free }))})</span>
      </div>
      <div class="progress-bar">
        <div class="progress-bar__fill" style="width:${pct}%"></div>
      </div>
      ${amenities ? `<div class="row-wrap" style="margin-top:8px;">${amenities}</div>` : ''}
    </div>
  `;
}

function openReportModal(coords = { x: 500, y: 320, lat: null, lng: null }) {
  const center = getActiveCenter();
  const [lat, lng] =
    typeof coords.lat === 'number' && typeof coords.lng === 'number'
      ? [coords.lat, coords.lng]
      : markerToLatLng(coords, center);

  openModal({
    title: t('reportModalTitle'),
    bodyHtml: `
      <form id="report-form" novalidate>
        <div class="form-group">
          <label for="rep-type">${escapeHtml(t('repTypeLabel'))}</label>
          <select id="rep-type" class="form-control" required>
            <option value="ice">${escapeHtml(t('repOptIce'))}</option>
            <option value="power">${escapeHtml(t('repOptPower'))}</option>
            <option value="help">${escapeHtml(t('repOptHelp'))}</option>
            <option value="shelter">${escapeHtml(t('repOptShelter'))}</option>
          </select>
        </div>
        <div class="form-group">
          <label for="rep-title">${escapeHtml(t('repTitleLabel'))}</label>
          <input id="rep-title" class="form-control" type="text" required placeholder="${escapeHtml(t('repTitlePlaceholder'))}" />
        </div>
        <div class="form-group">
          <label for="rep-zone">${escapeHtml(t('repZoneLabel'))}</label>
          <input id="rep-zone" class="form-control" type="text" required placeholder="${escapeHtml(t('repZonePlaceholder'))}" />
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label for="rep-severity">${escapeHtml(t('repSeverityLabel'))}</label>
            <select id="rep-severity" class="form-control">
              <option value="critical">${escapeHtml(t('sevCriticalOption'))}</option>
              <option value="moderate" selected>${escapeHtml(t('sevModerateOption'))}</option>
              <option value="info">${escapeHtml(t('sevInfoOption'))}</option>
            </select>
          </div>
          <div class="form-group">
            <label>${escapeHtml(t('repCoordsLabel'))}</label>
            <input class="form-control mono" type="text" readonly value="${lat.toFixed(4)}, ${lng.toFixed(4)}" />
          </div>
        </div>
        <div class="grid-2" id="rep-shelter-fields" style="display:none;">
          <div class="form-group">
            <label for="rep-cap-max">${escapeHtml(t('repCapMaxLabel'))}</label>
            <input id="rep-cap-max" class="form-control" type="number" min="0" max="5000" placeholder="0" />
          </div>
          <div class="form-group">
            <label for="rep-cap-used">${escapeHtml(t('repCapUsedLabel'))}</label>
            <input id="rep-cap-used" class="form-control" type="number" min="0" max="5000" value="0" />
          </div>
        </div>
        <div class="form-group">
          <label for="rep-desc">${escapeHtml(t('repDescLabel'))}</label>
          <textarea id="rep-desc" class="form-control" rows="3" required placeholder="${escapeHtml(t('repDescPlaceholder'))}"></textarea>
        </div>
        <div class="row-between">
          <button type="button" class="btn btn--ghost" id="rep-cancel">${escapeHtml(t('cancel'))}</button>
          <button type="submit" class="btn btn--primary">${escapeHtml(t('repSubmit'))}</button>
        </div>
      </form>
    `,
    onMount(root, close) {
      const typeSelect = root.querySelector('#rep-type');
      const shelterFields = root.querySelector('#rep-shelter-fields');
      const toggleShelterFields = () => {
        if (!shelterFields || !typeSelect) return;
        shelterFields.style.display = typeSelect.value === 'shelter' ? 'grid' : 'none';
      };
      typeSelect?.addEventListener('change', toggleShelterFields);
      toggleShelterFields();

      root.querySelector('#rep-cancel')?.addEventListener('click', close);
      root.querySelector('#report-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const type = typeSelect.value;
        const title = root.querySelector('#rep-title').value.trim();
        const zone = root.querySelector('#rep-zone').value.trim();
        const severity = root.querySelector('#rep-severity').value;
        const description = root.querySelector('#rep-desc').value.trim();
        const rawCapMax = Number(root.querySelector('#rep-cap-max')?.value || 0);
        const rawCapUsed = Number(root.querySelector('#rep-cap-used')?.value || 0);
        const capMax = type === 'shelter' && rawCapMax > 0 ? rawCapMax : undefined;
        const capUsed = capMax ? Math.max(0, Math.min(capMax, rawCapUsed)) : undefined;

        const newMarker = {
          id: 'm-' + Date.now(),
          isCustom: true,
          countryCode: getState().countryCode,
          type,
          title,
          zone,
          x: Math.max(40, Math.min(960, Math.round(coords.x))),
          y: Math.max(40, Math.min(600, Math.round(coords.y))),
          lat,
          lng,
          severity,
          status: 'open',
          description,
          capacityMax: capMax,
          capacityUsed: capUsed,
          amenities:
            type === 'shelter'
              ? [{ en: 'Heating', fr: 'Chauffage', de: 'Heizung', nl: 'Verwarming', it: 'Riscaldamento' }]
              : undefined,
          confirmations: 1,
          flags: 0,
          verifiedByResponder: false,
          updatedAt: { en: 'Just now', fr: "À l'instant", de: 'Gerade eben', nl: 'Zojuist', it: 'Adesso' },
          assignedUnit: null,
        };

        addMarkerReport(newMarker);
        isPlacingPin = false;
        close();
        showToast(t('toastReportAdded'));
      });
    },
  });
}

function buildSvgMap(markers, selectedId, isDark, country) {
  const roadColor = isDark ? '#1e3a5f' : '#ffffff';
  const roadStroke = isDark ? '#2c4f7c' : '#cbd5e1';
  const waterColor = isDark ? '#0b2948' : '#93c5fd';
  const zoneLabelColor = isDark ? 'rgba(226,232,240,0.28)' : 'rgba(15,23,42,0.28)';
  const gridColor = isDark ? 'rgba(148,163,184,0.1)' : 'rgba(15,23,42,0.06)';
  const profile = country.mapProfile || COUNTRIES.INTL.mapProfile;
  const riverPath = profile.riverPath || 'M -20 430 Q 250 370 500 415 T 1020 390';
  const districtsHtml = (profile.districts || [])
    .map(
      (d) =>
        `<text x="${d.x}" y="${d.y}" font-size="16" font-weight="800" fill="${zoneLabelColor}" letter-spacing="2">${escapeHtml(
          loc(d.label)
        )}</text>`
    )
    .join('');

  const markerElements = markers
    .map((m) => {
      const meta = MARKER_TYPES[m.type] || MARKER_TYPES.ice;
      const isSelected = m.id === selectedId;
      const isUrgent = m.severity === 'critical' && m.status !== 'resolved';
      const titleText = loc(m.title);
      return `
        <g class="map-marker" data-marker-id="${escapeHtml(m.id)}" transform="translate(${m.x}, ${m.y})">
          ${isUrgent ? `<circle class="marker-pulse" r="20" fill="${meta.color}" opacity="0.35" />` : ''}
          ${isSelected ? `<circle r="22" fill="none" stroke="${meta.color}" stroke-width="3" stroke-dasharray="4 3" />` : ''}
          <circle class="marker-circle" r="15" fill="${meta.color}" stroke="#ffffff" stroke-width="2.5" />
          <text text-anchor="middle" dominant-baseline="central" font-size="14">${meta.icon}</text>
          <rect x="-56" y="19" width="112" height="18" rx="6" fill="${isDark ? '#0f1e33' : '#ffffff'}" stroke="${meta.color}" stroke-width="1" opacity="0.92" />
          <text y="31" text-anchor="middle" font-size="9.5" font-weight="700" fill="${isDark ? '#f1f5f9' : '#0f172a'}">
            ${escapeHtml(titleText.slice(0, 18))}${titleText.length > 18 ? '…' : ''}
          </text>
        </g>
      `;
    })
    .join('');

  return `
    <svg id="tactical-map-svg" class="map-svg" viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${escapeHtml(t('mapTitle'))}">
      <defs>
        <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
          <path d="M 50 0 L 0 0 0 50" fill="none" stroke="${gridColor}" stroke-width="1" />
        </pattern>
        <radialGradient id="snowRadar">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.48" />
          <stop offset="100%" stop-color="#38bdf8" stop-opacity="0" />
        </radialGradient>
        <radialGradient id="iceRadar">
          <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.4" />
          <stop offset="100%" stop-color="#f59e0b" stop-opacity="0" />
        </radialGradient>
      </defs>

      <g id="map-viewport" transform="translate(${pan.x}, ${pan.y}) scale(${zoomLevel})">
        <rect width="1000" height="640" fill="url(#grid)" />

        <path d="${riverPath}" fill="none" stroke="${waterColor}" stroke-width="44" stroke-linecap="round" />

        <g stroke="${roadStroke}" stroke-width="14" fill="none" stroke-linecap="round">
          <path d="M 80 140 L 920 140" />
          <path d="M 70 305 L 930 295" />
          <path d="M 110 520 L 890 505" />
          <path d="M 240 50 L 260 600" />
          <path d="M 510 40 L 530 610" />
          <path d="M 770 60 L 740 590" />
        </g>
        <g stroke="${roadColor}" stroke-width="9" fill="none" stroke-linecap="round">
          <path d="M 80 140 L 920 140" />
          <path d="M 70 305 L 930 295" />
          <path d="M 110 520 L 890 505" />
          <path d="M 240 50 L 260 600" />
          <path d="M 510 40 L 530 610" />
          <path d="M 770 60 L 740 590" />
        </g>

        ${districtsHtml}
        ${markerElements}
      </g>
    </svg>
  `;
}

function mountLeafletMap(container, visibleMarkers, selectedId, state, center) {
  const mapEl = container.querySelector('#leaflet-map');
  if (!mapEl || typeof window.L === 'undefined') return;

  if (leafletInstance) {
    leafletInstance.remove();
    leafletInstance = null;
  }

  const L = window.L;
  const fallbackCenter = viewportOverride ? [viewportOverride.lat, viewportOverride.lng] : center;
  const fallbackZoom = viewportOverride ? viewportOverride.zoom : 12;
  const focusView = pendingFocusZoom || { center: fallbackCenter, zoom: fallbackZoom };
  pendingFocusZoom = null;
  const map = L.map(mapEl, { zoomControl: false }).setView(focusView.center, focusView.zoom);
  leafletInstance = map;

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
  }).addTo(map);

  visibleMarkers.forEach((m) => {
    const meta = MARKER_TYPES[m.type] || MARKER_TYPES.ice;
    const isSelected = m.id === selectedId;
    const [lat, lng] = markerToLatLng(m, center);
    const icon = L.divIcon({
      className: '',
      html: `<div class="leaflet-pin ${isSelected ? 'is-selected' : ''}" style="background:${meta.color}">${meta.icon}</div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });
    const lm = L.marker([lat, lng], { icon }).addTo(map);
    lm.on('click', (ev) => {
      L.DomEvent.stopPropagation(ev);
      setState({ selectedMarkerId: m.id });
    });
  });

  map.on('click', (e) => {
    if (!isPlacingPin) return;
    const grid = latLngToGrid(e.latlng.lat, e.latlng.lng, center);
    openReportModal({ ...grid, lat: e.latlng.lat, lng: e.latlng.lng });
  });

  map.on('moveend', () => {
    const c = map.getCenter();
    const movedDist = Math.abs(c.lat - focusView.center[0]) + Math.abs(c.lng - focusView.center[1]);
    if (movedDist < 0.005 && !viewportOverride) return;

    const approxCode = guessCountryFromCoords(c.lat, c.lng);
    const approxCountry = COUNTRIES[approxCode] || COUNTRIES.INTL;
    const fallbackText = `${approxCountry.flag} ${loc(approxCountry.name)} (${c.lat.toFixed(2)}, ${c.lng.toFixed(2)})`;
    viewportOverride = {
      lat: c.lat,
      lng: c.lng,
      zoom: map.getZoom(),
      label: viewportOverride?.label || fallbackText,
    };

    const labelEl = container.querySelector('#map-location-label');
    if (labelEl) labelEl.textContent = fallbackText;

    clearTimeout(reverseGeoTimer);
    reverseGeoTimer = setTimeout(async () => {
      const geo = await reverseGeocode(c.lat, c.lng, state.lang);
      const latest = map.getCenter();
      if (Math.abs(latest.lat - c.lat) > 0.02 || Math.abs(latest.lng - c.lng) > 0.02) return;
      const flag = geo?.countryCode ? isoToFlag(geo.countryCode) : approxCountry.flag;
      const countryName = geo?.country || loc(approxCountry.name);
      const cityPart = geo?.city ? ` • ${geo.city}` : '';
      const fullLabel = `${flag} ${countryName}${cityPart} (${c.lat.toFixed(2)}, ${c.lng.toFixed(2)})`;
      if (viewportOverride) viewportOverride.label = fullLabel;
      const liveLabel = container.querySelector('#map-location-label');
      if (liveLabel) liveLabel.textContent = fullLabel;
    }, 500);
  });
}

export function renderMapView(container) {
  if (leafletInstance) {
    leafletInstance.remove();
    leafletInstance = null;
  }

  const state = getState();
  const country = COUNTRIES[state.countryCode] || COUNTRIES.CA;
  const profile = country.mapProfile || COUNTRIES.INTL.mapProfile;
  const center = getActiveCenter();
  const centerKey = `${state.countryCode}:${center[0].toFixed(4)},${center[1].toFixed(4)}`;
  if (lastStoreCenterKey && lastStoreCenterKey !== centerKey) {
    viewportOverride = null;
  }
  lastStoreCenterKey = centerKey;

  const hasLeaflet = typeof window.L !== 'undefined';
  const isOnline = navigator.onLine !== false;
  const effectiveMode = state.mapMode === 'real' && hasLeaflet && isOnline ? 'real' : 'tactical';

  const activeCity = state.customLocation?.city || profile.city;
  const activeCountryName = state.customLocation?.countryLabel || loc(country.name);
  const activeCoords = state.customLocation
    ? `${center[0].toFixed(2)}, ${center[1].toFixed(2)}`
    : profile.coords;
  const pillLabelText =
    viewportOverride?.label || `${country.flag} ${activeCountryName} • ${activeCity} (${activeCoords})`;

  const visibleMarkers = state.markers.filter((m) => {
    if (m.status === 'resolved' || m.status === 'flagged') return false;
    if (state.mapFilter === 'all') return true;
    return m.type === state.mapFilter;
  });

  const selected = state.selectedMarkerId
    ? visibleMarkers.find((m) => m.id === state.selectedMarkerId) || null
    : null;

  const filterButtons = [
    { id: 'all', label: t('filterAll'), icon: '🌐' },
    ...Object.values(MARKER_TYPES).map((m) => ({
      id: m.id,
      label: loc(m.label),
      icon: m.icon,
    })),
  ]
    .map((f) => {
      const count =
        f.id === 'all'
          ? state.markers.filter((m) => m.status !== 'resolved' && m.status !== 'flagged').length
          : state.markers.filter(
              (m) => m.type === f.id && m.status !== 'resolved' && m.status !== 'flagged'
            ).length;
      return `
        <button class="chip ${state.mapFilter === f.id ? 'is-active' : ''}" data-filter="${f.id}" type="button">
          <span>${f.icon}</span>
          <span>${escapeHtml(f.label)}</span>
          <span class="mono">(${count})</span>
        </button>
      `;
    })
    .join('');

  const feedItems = visibleMarkers
    .map((m) => {
      const meta = MARKER_TYPES[m.type] || MARKER_TYPES.ice;
      return `
        <button class="feed-item ${selected && selected.id === m.id ? 'is-selected' : ''}" data-select-marker="${escapeHtml(m.id)}" type="button">
          <div class="feed-item__top">
            <span class="badge ${meta.badgeClass}">${meta.icon} ${escapeHtml(loc(meta.label))}</span>
            ${severityBadge(m.severity)}
          </div>
          <div class="feed-item__title">${escapeHtml(loc(m.title))}</div>
          <div class="feed-item__meta">
            <span>${escapeHtml(loc(m.zone))}</span>
            <span>👍 ${m.confirmations}</span>
          </div>
        </button>
      `;
    })
    .join('');

  const selectedMeta = selected ? MARKER_TYPES[selected.type] || MARKER_TYPES.ice : null;
  const hasVotedSelected = selected ? state.votedIds.includes(selected.id) : false;
  const hasFlaggedSelected = selected ? state.flaggedIds.includes(selected.id) : false;

  const selectedSpeechText = selected
    ? [
        loc(selectedMeta.label),
        loc(selected.title),
        loc(selected.zone),
        loc(selected.description),
        selected.type === 'shelter' && selected.capacityMax
          ? `${t('shelterOccupancy')}: ${selected.capacityUsed} / ${selected.capacityMax}, ${t('spotsFree', {
              n: Math.max(0, selected.capacityMax - selected.capacityUsed),
            })}`
          : '',
        selected.assignedUnit ? `${t('assignedUnitLabel')} ${selected.assignedUnit}` : '',
      ]
        .filter(Boolean)
        .join('. ')
    : '';

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1 class="section-title">${escapeHtml(t('mapTitle'))}</h1>
        <p class="section-desc">${escapeHtml(t('mapDesc'))}</p>
      </div>
      <div class="row-wrap">
        ${
          !isSearchBandOpen
            ? `<button id="btn-open-search-band" class="btn btn--ghost" type="button" title="${escapeHtml(t('mapSearchBtn'))}">🔍 ${escapeHtml(t('mapSearchBtn'))}</button>`
            : ''
        }
        <button id="btn-place-pin" class="btn btn--primary" type="button">
          ${escapeHtml(isPlacingPin ? t('btnPlacingPin') : t('btnPlacePin'))}
        </button>
      </div>
    </div>

    ${
      isSearchBandOpen
        ? `
      <div class="map-search card" id="map-search-box">
        <form id="map-search-form" class="map-search__form" autocomplete="off" novalidate>
          <input id="map-search-input" class="form-control" type="search" placeholder="${escapeHtml(t('mapSearchPlaceholder'))}" aria-label="${escapeHtml(t('mapSearchPlaceholder'))}" />
          <button class="btn btn--primary btn--sm nowrap" type="submit">🔍 ${escapeHtml(t('mapSearchBtn'))}</button>
          <button id="btn-close-search-band" class="btn btn--ghost btn--sm" type="button" aria-label="${escapeHtml(t('closeLabel'))}" title="${escapeHtml(t('closeLabel'))}">✕</button>
        </form>
        <div id="map-search-dropdown" class="map-search__dropdown" style="display:none;"></div>
      </div>
    `
        : ''
    }

    <div class="map-workspace">
      <aside class="map-sidebar">
        <div class="card">
          <div class="row-between" style="margin-bottom:8px;">
            <strong>${escapeHtml(t('quickFilters'))}</strong>
            <span class="badge badge--info">${escapeHtml(t('activeCount', { n: visibleMarkers.length }))}</span>
          </div>
          <div class="filter-chips">${filterButtons}</div>
        </div>
        <div class="feed-list">
          ${feedItems || `<div class="card muted">${escapeHtml(state.markers.length === 0 ? t('noReportsYet') : t('noActiveFilter'))}</div>`}
        </div>
      </aside>

      <section class="map-stage">
        <div class="map-toolbar">
          <div class="map-toolbar__group">
            ${
              isLocationPillVisible
                ? `<span class="badge badge--info" style="background:var(--bg-elevated);border:1px solid var(--border);padding:6px 10px;gap:6px;">
                     <span id="map-location-label">${escapeHtml(pillLabelText)}</span>
                     <button id="btn-dismiss-location-pill" type="button" aria-label="${escapeHtml(t('closeLabel'))}" title="${escapeHtml(t('closeLabel'))}" style="border:none;background:transparent;color:inherit;cursor:pointer;font-weight:800;padding:0 2px;line-height:1;">✕</button>
                   </span>`
                : ''
            }
            <button id="btn-toggle-mapmode" class="btn btn--ghost btn--sm" style="background:var(--bg-elevated)" type="button" ${!hasLeaflet || !isOnline ? 'disabled' : ''}>
              ${escapeHtml(effectiveMode === 'real' ? t('mapModeReal') : t('mapModeTactical'))}
            </button>
            ${
              !isOnline
                ? `<span class="badge badge--warning" style="padding:6px 10px;">${escapeHtml(t('offlineModeBadge'))}</span>`
                : `<span class="badge ${state.syncMode === 'shared' ? 'badge--success' : 'badge--neutral'}" style="padding:6px 10px;">${escapeHtml(state.syncMode === 'shared' ? t('syncSharedBadge') : t('syncLocalBadge'))}</span>`
            }
          </div>
          <div class="map-toolbar__group">
            <button id="btn-zoom-in" class="btn btn--ghost btn--sm" style="background:var(--bg-elevated)" type="button" title="${escapeHtml(t('zoomInLabel'))}" aria-label="${escapeHtml(t('zoomInLabel'))}">➕</button>
            <button id="btn-zoom-out" class="btn btn--ghost btn--sm" style="background:var(--bg-elevated)" type="button" title="${escapeHtml(t('zoomOutLabel'))}" aria-label="${escapeHtml(t('zoomOutLabel'))}">➖</button>
            <button id="btn-zoom-reset" class="btn btn--ghost btn--sm" style="background:var(--bg-elevated)" type="button" title="${escapeHtml(t('zoomResetLabel'))}" aria-label="${escapeHtml(t('zoomResetLabel'))}">🎯</button>
          </div>
        </div>

        ${
          isPlacingPin
            ? `<div class="placement-hint">
                 <span>${escapeHtml(t('placementHint'))}</span>
                 <button id="btn-cancel-place" class="btn btn--sm btn--danger" type="button">${escapeHtml(t('cancel'))}</button>
               </div>`
            : ''
        }

        ${
          effectiveMode === 'real'
            ? `<div id="leaflet-map" class="leaflet-map-canvas ${isPlacingPin ? 'is-placing' : ''}"></div>`
            : `<div id="map-svg-wrap" class="map-svg-wrap ${isPlacingPin ? 'is-placing' : ''}">
                 ${buildSvgMap(visibleMarkers, selected?.id, state.polarTheme, country)}
               </div>`
        }

        <div class="map-legend">
          <span><i class="legend-dot" style="background:#059669"></i>${escapeHtml(t('legendShelter'))}</span>
          <span><i class="legend-dot" style="background:#d97706"></i>${escapeHtml(t('legendIce'))}</span>
          <span><i class="legend-dot" style="background:#dc2626"></i>${escapeHtml(t('legendPower'))}</span>
          <span><i class="legend-dot" style="background:#7c3aed"></i>${escapeHtml(t('legendHelp'))}</span>
          <span><i class="legend-dot" style="background:#0284c7"></i>${escapeHtml(t('legendResponder'))}</span>
        </div>

        ${
          selected
            ? `
          <div class="map-inspector">
            <div class="map-inspector__header">
              <div>
                <div class="row-wrap" style="margin-bottom:5px;">
                  <span class="badge ${selectedMeta.badgeClass}">${selectedMeta.icon} ${escapeHtml(loc(selectedMeta.label))}</span>
                  ${statusBadge(selected.status)}
                  ${trustBadge(selected)}
                </div>
                <h3 style="margin:0;font-size:1.02rem;">${escapeHtml(loc(selected.title))}</h3>
                <div class="muted" style="font-size:0.8rem;margin-top:2px;">${escapeHtml(loc(selected.zone))} • ${escapeHtml(loc(selected.updatedAt))}</div>
              </div>
              <div class="row-wrap" style="gap:4px;">
                ${listenButtonHtml({
                  id: `marker-${selected.id}`,
                  text: selectedSpeechText,
                  playLabel: t('listenBtn'),
                  stopLabel: t('stopListenBtn'),
                })}
                <button id="btn-close-inspector" class="btn btn--ghost btn--sm" type="button" aria-label="${escapeHtml(t('closeLabel'))}">✕</button>
              </div>
            </div>
            <p style="font-size:0.88rem;margin:10px 0;">${escapeHtml(loc(selected.description))}</p>
            ${renderShelterStats(selected)}
            ${
              selected.assignedUnit
                ? `<div style="font-size:0.82rem;margin-bottom:8px;">${escapeHtml(t('assignedUnitLabel'))} <strong>${escapeHtml(selected.assignedUnit)}</strong></div>`
                : ''
            }
            <div class="row-between" style="margin-top:10px;flex-wrap:wrap;">
              <div class="row-wrap">
                <button id="btn-confirm-marker" class="btn btn--ghost btn--sm" type="button" ${hasVotedSelected ? 'disabled' : ''}>
                  ${escapeHtml(
                    hasVotedSelected
                      ? t('confirmedLabel', { n: selected.confirmations })
                      : t('confirmBtn', { n: selected.confirmations })
                  )}
                </button>
                ${
                  !selected.verifiedByResponder
                    ? `<button id="btn-flag-marker" class="btn btn--ghost btn--sm" type="button" ${hasFlaggedSelected ? 'disabled' : ''}>
                         ${escapeHtml(
                           hasFlaggedSelected
                             ? t('flaggedLabel', { n: selected.flags || 0 })
                             : t('flagBtn', { n: selected.flags || 0 })
                         )}
                       </button>`
                    : ''
                }
              </div>
              ${
                selected.type === 'shelter' && selected.capacityMax
                  ? `<div class="row-wrap">
                       <button id="btn-shelter-dec" class="btn btn--ghost btn--sm mono" type="button" title="-1">−1</button>
                       <button id="btn-reserve-spot" class="btn btn--success btn--sm mono" type="button">+1</button>
                     </div>`
                  : `<button id="btn-go-dispatch" class="btn btn--primary btn--sm" type="button">${escapeHtml(t('manageRespondersBtn'))}</button>`
              }
            </div>
          </div>
        `
            : ''
        }
      </section>
    </div>
  `;

  if (effectiveMode === 'real') {
    mountLeafletMap(container, visibleMarkers, selected?.id, state, center);
  }

  // Fuzzy location & marker search
  const searchInput = container.querySelector('#map-search-input');
  const searchDropdown = container.querySelector('#map-search-dropdown');
  const searchForm = container.querySelector('#map-search-form');
  let latestPlaceResults = [];

  const focusMarker = (marker) => {
    const coords = markerToLatLng(marker, center);
    pendingFocusZoom = { center: coords, zoom: 15 };
    zoomLevel = 1.35;
    pan = { x: Math.round(500 - marker.x * 1.35), y: Math.round(320 - marker.y * 1.35) };
    if (searchDropdown) searchDropdown.style.display = 'none';
    setState({ selectedMarkerId: marker.id, mapFilter: 'all' });
  };

  const focusPlace = (place) => {
    pendingFocusZoom = { center: [place.lat, place.lon], zoom: 13 };
    viewportOverride = null;
    isLocationPillVisible = true;
    if (searchDropdown) searchDropdown.style.display = 'none';
    applyCustomLocation(place);
    showToast(t('mapSearchMovedToast', { place: place.name }));
  };

  const renderSearchSuggestions = (query, remotePlaces = []) => {
    if (!searchDropdown) return;
    const clean = query.trim();
    if (!clean) {
      searchDropdown.style.display = 'none';
      searchDropdown.innerHTML = '';
      return;
    }

    const pinMatches = findSimilarMarkers(clean, getState().markers);
    latestPlaceResults = remotePlaces;

    if (!pinMatches.length && !remotePlaces.length) {
      searchDropdown.innerHTML = `<div class="row-between muted" style="padding:8px 12px;font-size:0.84rem;"><span>${escapeHtml(t('mapSearchEmpty'))}</span><button type="button" class="btn btn--ghost btn--sm" data-close-dropdown="1" style="padding:1px 6px;" aria-label="${escapeHtml(t('closeLabel'))}">✕</button></div>`;
      searchDropdown.style.display = 'block';
      searchDropdown.querySelector('[data-close-dropdown]')?.addEventListener('click', () => {
        searchDropdown.style.display = 'none';
      });
      return;
    }

    let html = '';
    if (pinMatches.length) {
      html += `<div class="map-search__group row-between"><span>${escapeHtml(t('mapSearchGroupPins'))}</span><button type="button" class="btn btn--ghost btn--sm" data-close-dropdown="1" style="padding:1px 6px;" aria-label="${escapeHtml(t('closeLabel'))}">✕</button></div>`;
      html += pinMatches
        .map((m) => {
          const meta = MARKER_TYPES[m.type] || MARKER_TYPES.ice;
          return `
            <button type="button" class="map-search__item" data-jump-marker="${escapeHtml(m.id)}">
              <span>${meta.icon} <strong>${escapeHtml(loc(m.title))}</strong></span>
              <span class="muted" style="font-size:0.78rem;">${escapeHtml(loc(m.zone))}</span>
            </button>
          `;
        })
        .join('');
    }

    if (remotePlaces.length) {
      html += `<div class="map-search__group row-between"><span>${escapeHtml(t('mapSearchGroupPlaces'))}</span>${!pinMatches.length ? `<button type="button" class="btn btn--ghost btn--sm" data-close-dropdown="1" style="padding:1px 6px;" aria-label="${escapeHtml(t('closeLabel'))}">✕</button>` : ''}</div>`;
      html += remotePlaces
        .map(
          (p, idx) => `
          <button type="button" class="map-search__item" data-jump-place="${idx}">
            <span>📍 <strong>${escapeHtml(p.name)}</strong>${p.admin1 ? `, ${escapeHtml(p.admin1)}` : ''}</span>
            <span class="badge badge--neutral">${escapeHtml(p.country || p.countryCode)}</span>
          </button>
        `
        )
        .join('');
    }

    searchDropdown.innerHTML = html;
    searchDropdown.style.display = 'block';

    searchDropdown.querySelectorAll('[data-close-dropdown]').forEach((btn) => {
      btn.addEventListener('click', () => {
        searchDropdown.style.display = 'none';
      });
    });

    searchDropdown.querySelectorAll('[data-jump-marker]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-jump-marker');
        const target = getState().markers.find((m) => m.id === id);
        if (target) focusMarker(target);
      });
    });

    searchDropdown.querySelectorAll('[data-jump-place]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const place = latestPlaceResults[Number(btn.getAttribute('data-jump-place'))];
        if (place) focusPlace(place);
      });
    });
  };

  searchInput?.addEventListener('input', () => {
    const q = searchInput.value;
    clearTimeout(searchDebounceTimer);
    renderSearchSuggestions(q, []);
    if (q.trim().length >= 2 && navigator.onLine !== false) {
      searchDebounceTimer = setTimeout(async () => {
        const places = await searchLocations(q.trim(), getState().lang);
        if (searchInput.value === q) {
          renderSearchSuggestions(q, places);
        }
      }, 260);
    }
  });

  container.querySelector('#btn-open-search-band')?.addEventListener('click', () => {
    isSearchBandOpen = true;
    renderMapView(container);
    container.querySelector('#map-search-input')?.focus();
  });

  container.querySelector('#btn-close-search-band')?.addEventListener('click', () => {
    isSearchBandOpen = false;
    clearTimeout(searchDebounceTimer);
    renderMapView(container);
  });

  container.querySelector('#btn-dismiss-location-pill')?.addEventListener('click', () => {
    isLocationPillVisible = false;
    renderMapView(container);
  });

  searchForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const q = (searchInput?.value || '').trim();
    if (!q) return;
    const pinMatches = findSimilarMarkers(q, getState().markers);
    if (pinMatches.length) {
      focusMarker(pinMatches[0]);
      return;
    }
    const places = await searchLocations(q, getState().lang);
    if (places.length) {
      focusPlace(places[0]);
    } else {
      renderSearchSuggestions(q, []);
    }
  });

  container.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setState({ mapFilter: btn.getAttribute('data-filter') });
    });
  });

  container.querySelectorAll('[data-select-marker], [data-marker-id]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = el.getAttribute('data-select-marker') || el.getAttribute('data-marker-id');
      setState({ selectedMarkerId: id });
    });
  });

  container.querySelector('#btn-place-pin')?.addEventListener('click', () => {
    isPlacingPin = !isPlacingPin;
    renderMapView(container);
  });

  container.querySelector('#btn-cancel-place')?.addEventListener('click', () => {
    isPlacingPin = false;
    renderMapView(container);
  });

  container.querySelector('#btn-toggle-mapmode')?.addEventListener('click', () => {
    setState((prev) => ({ mapMode: prev.mapMode === 'real' ? 'tactical' : 'real' }));
  });

  container.querySelector('#btn-zoom-in')?.addEventListener('click', () => {
    if (effectiveMode === 'real' && leafletInstance) {
      leafletInstance.zoomIn();
      return;
    }
    zoomLevel = Math.min(1.8, +(zoomLevel + 0.15).toFixed(2));
    renderMapView(container);
  });
  container.querySelector('#btn-zoom-out')?.addEventListener('click', () => {
    if (effectiveMode === 'real' && leafletInstance) {
      leafletInstance.zoomOut();
      return;
    }
    zoomLevel = Math.max(0.85, +(zoomLevel - 0.15).toFixed(2));
    renderMapView(container);
  });
  container.querySelector('#btn-zoom-reset')?.addEventListener('click', () => {
    viewportOverride = null;
    if (effectiveMode === 'real' && leafletInstance) {
      leafletInstance.setView(center, 12);
      const labelEl = container.querySelector('#map-location-label');
      if (labelEl) labelEl.textContent = `${country.flag} ${activeCountryName} • ${activeCity} (${activeCoords})`;
      return;
    }
    zoomLevel = 1;
    pan = { x: 0, y: 0 };
    renderMapView(container);
  });

  if (effectiveMode === 'tactical') {
    const svg = container.querySelector('#tactical-map-svg');
    const viewport = container.querySelector('#map-viewport');
    let dragStart = null;

    svg?.addEventListener('pointerdown', (e) => {
      if (isPlacingPin || e.target.closest('.map-marker')) return;
      const rect = svg.getBoundingClientRect();
      svg.setPointerCapture?.(e.pointerId);
      dragStart = {
        clientX: e.clientX,
        clientY: e.clientY,
        originX: pan.x,
        originY: pan.y,
        scaleX: 1000 / Math.max(1, rect.width),
        scaleY: 640 / Math.max(1, rect.height),
      };
    });

    svg?.addEventListener('pointermove', (e) => {
      if (!dragStart || !viewport) return;
      const dx = (e.clientX - dragStart.clientX) * dragStart.scaleX;
      const dy = (e.clientY - dragStart.clientY) * dragStart.scaleY;
      pan = {
        x: Math.max(-350, Math.min(350, dragStart.originX + dx)),
        y: Math.max(-220, Math.min(220, dragStart.originY + dy)),
      };
      viewport.setAttribute('transform', `translate(${pan.x}, ${pan.y}) scale(${zoomLevel})`);
    });

    const endDrag = () => {
      dragStart = null;
    };
    svg?.addEventListener('pointerup', endDrag);
    svg?.addEventListener('pointercancel', endDrag);

    svg?.addEventListener('click', (e) => {
      if (!isPlacingPin) return;
      const rect = svg.getBoundingClientRect();
      const viewX = ((e.clientX - rect.left) / rect.width) * 1000;
      const viewY = ((e.clientY - rect.top) / rect.height) * 640;
      const mapX = (viewX - pan.x) / zoomLevel;
      const mapY = (viewY - pan.y) / zoomLevel;
      openReportModal({ x: mapX, y: mapY });
    });
  }

  container.querySelector('#btn-close-inspector')?.addEventListener('click', () => {
    setState({ selectedMarkerId: null });
  });

  container.querySelector('#btn-confirm-marker')?.addEventListener('click', () => {
    if (!selected) return;
    const ok = confirmMarkerOnce(selected.id);
    showToast(ok ? t('toastConfirmed') : t('toastAlreadyConfirmed'));
  });

  container.querySelector('#btn-flag-marker')?.addEventListener('click', () => {
    if (!selected) return;
    const ok = flagMarkerOnce(selected.id);
    showToast(ok ? t('toastFlagged') : t('toastAlreadyFlagged'));
  });

  container.querySelector('#btn-shelter-dec')?.addEventListener('click', () => {
    if (!selected) return;
    adjustShelterOccupancy(selected.id, -1);
  });

  container.querySelector('#btn-reserve-spot')?.addEventListener('click', () => {
    if (!selected) return;
    adjustShelterOccupancy(selected.id, +1);
    showToast(t('toastShelterCheckedIn'));
  });

  container.querySelector('#btn-go-dispatch')?.addEventListener('click', () => {
    setState({ activeTab: 'responders' });
  });
}
