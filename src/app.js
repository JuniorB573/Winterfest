import {
  COUNTRIES,
  LANGUAGES,
  detectCountryFromBrowser,
  formatTemp,
  guessCountryFromCoords,
} from './countries.js';
import { searchLocations } from './liveServices.js';
import {
  applyCustomLocation,
  computeWindChill,
  getState,
  hydrateFromServerIfAvailable,
  loc,
  setState,
  subscribe,
  switchCountry,
  syncActiveWeather,
  t,
} from './store.js';
import { renderMapView } from './components/mapView.js';
import { renderPrepView } from './components/prepView.js';
import { renderCommunityView } from './components/communityView.js';
import { renderRespondersView } from './components/respondersView.js';
import { openSosModal } from './components/sosModal.js';
import { renderAssistantWidget } from './components/assistantWidget.js';
import { initSpeechDelegation, stopSpeaking } from './speech.js';
import { closeModal, escapeHtml, initLocalizedFormValidation, openModal, showToast } from './ui.js';

const mainContent = document.getElementById('main-content');
const alertBanner = document.getElementById('alert-banner');
const alertBannerBadge = document.getElementById('alert-banner-badge');
const alertBannerText = document.getElementById('alert-banner-text');
const alertBannerListen = document.getElementById('alert-banner-listen');
const alertBannerClose = document.getElementById('alert-banner-close');
const brandSubtitle = document.getElementById('brand-subtitle');
const weatherPill = document.getElementById('btn-weather-pill');
const themeBtn = document.getElementById('btn-theme-toggle');
const countryBtn = document.getElementById('btn-country-picker');
const langBtn = document.getElementById('btn-lang-toggle');
const sosBtn = document.getElementById('btn-sos');
let lastRenderedLang = null;

export function openCountryModal() {
  const state = getState();
  const listHtml = Object.values(COUNTRIES)
    .map((c) => {
      const isSelected = c.code === state.countryCode && !state.customLocation;
      const primaryNums = c.numbers
        .slice(0, 3)
        .map((n) => n.number)
        .join(' / ');
      const langNames = (c.languages || [c.defaultLang])
        .map((code) => LANGUAGES[code]?.nativeName || code)
        .join(', ');
      return `
        <button type="button" class="feed-item ${isSelected ? 'is-selected' : ''}" data-pick-country="${c.code}">
          <div class="row-between">
            <div>
              <strong>${c.flag} ${escapeHtml(loc(c.name))} <span class="mono muted">(${c.code})</span></strong>
              <div class="muted" style="font-size:0.78rem;">${escapeHtml(c.mapProfile?.city || '')} • ${escapeHtml(langNames)}</div>
            </div>
            <span class="badge ${isSelected ? 'badge--info' : 'badge--neutral'} mono">${escapeHtml(primaryNums)}</span>
          </div>
        </button>
      `;
    })
    .join('');

  openModal({
    title: t('countryModalTitle'),
    bodyHtml: `
      <div class="stack-md">
        <p class="muted" style="margin:0;font-size:0.9rem;">${escapeHtml(t('countryModalDesc'))}</p>
        <form id="city-search-form" class="row-between" novalidate>
          <input id="city-search-input" class="form-control" type="text" placeholder="${escapeHtml(t('countrySearchPlaceholder'))}" />
          <button class="btn btn--primary btn--sm nowrap" type="submit">${escapeHtml(t('countrySearchBtn'))}</button>
        </form>
        <div id="city-search-results" class="stack-sm"></div>
        <button id="btn-auto-detect-country" class="btn btn--ghost" type="button">
          ${escapeHtml(t('countryAutoBtn'))}
        </button>
        <div class="stack-sm">${listHtml}</div>
      </div>
    `,
    onMount(root, close) {
      const resultsBox = root.querySelector('#city-search-results');
      root.querySelector('#city-search-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const q = root.querySelector('#city-search-input').value.trim();
        if (!q) return;
        const results = await searchLocations(q, getState().lang);
        if (!results.length) {
          resultsBox.innerHTML = `<div class="muted" style="font-size:0.84rem;">${escapeHtml(t('countrySearchEmpty'))}</div>`;
          return;
        }
        resultsBox.innerHTML = results
          .map(
            (r, idx) => `
            <button type="button" class="feed-item" data-search-idx="${idx}">
              <div class="row-between">
                <strong>📍 ${escapeHtml(r.name)}${r.admin1 ? `, ${escapeHtml(r.admin1)}` : ''}</strong>
                <span class="badge badge--info mono">${escapeHtml(r.country)} (${escapeHtml(r.countryCode)})</span>
              </div>
            </button>
          `
          )
          .join('');
        resultsBox.querySelectorAll('[data-search-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const place = results[Number(btn.getAttribute('data-search-idx'))];
            applyCustomLocation(place);
            close();
            showToast(t('locationAdaptedToast', { city: place.name, country: place.country || place.countryCode }));
          });
        });
      });

      root.querySelectorAll('[data-pick-country]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const code = btn.getAttribute('data-pick-country');
          const c = COUNTRIES[code] || COUNTRIES.CA;
          switchCountry(code);
          close();
          showToast(t('countryChangedToast', { country: `${c.flag} ${loc(c.name)}` }));
        });
      });

      root.querySelector('#btn-auto-detect-country')?.addEventListener('click', () => {
        const applyDetected = (code, coords = null) => {
          const c = COUNTRIES[code] || COUNTRIES.CA;
          if (coords) {
            applyCustomLocation({
              name: `${coords.lat.toFixed(2)}, ${coords.lon.toFixed(2)}`,
              country: loc(c.name),
              countryCode: code,
              lat: coords.lat,
              lon: coords.lon,
            });
          } else {
            switchCountry(code);
          }
          close();
          showToast(t('countryDetectedToast', { country: `${c.flag} ${loc(c.name)}` }));
        };

        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              const code = guessCountryFromCoords(pos.coords.latitude, pos.coords.longitude);
              applyDetected(code, { lat: pos.coords.latitude, lon: pos.coords.longitude });
            },
            () => applyDetected(detectCountryFromBrowser()),
            { timeout: 3500 }
          );
        } else {
          applyDetected(detectCountryFromBrowser());
        }
      });
    },
  });
}

export function openLanguageModal() {
  const state = getState();
  const country = COUNTRIES[state.countryCode] || COUNTRIES.CA;

  const listHtml = Object.values(LANGUAGES)
    .map((l) => {
      const isSelected = l.code === state.lang;
      const isCountryDefault = l.code === country.defaultLang;
      const isCountryOfficial = (country.languages || []).includes(l.code);
      return `
        <button type="button" class="feed-item ${isSelected ? 'is-selected' : ''}" data-pick-lang="${l.code}">
          <div class="row-between">
            <div>
              <strong>${escapeHtml(l.nativeName)}</strong>
              <span class="muted" style="font-size:0.82rem;">(${escapeHtml(l.label)} • ${l.code})</span>
            </div>
            <div class="row-wrap">
              ${
                isCountryDefault
                  ? `<span class="badge badge--success">${escapeHtml(t('languageCountryDefault'))}</span>`
                  : isCountryOfficial
                    ? `<span class="badge badge--neutral">${country.code}</span>`
                    : ''
              }
              ${isSelected ? '<span class="badge badge--info">✓</span>' : ''}
            </div>
          </div>
        </button>
      `;
    })
    .join('');

  openModal({
    title: t('languageModalTitle'),
    bodyHtml: `
      <div class="stack-md">
        <p class="muted" style="margin:0;font-size:0.9rem;">${escapeHtml(t('languageModalDesc'))}</p>
        <div class="stack-sm">${listHtml}</div>
      </div>
    `,
    onMount(root, close) {
      root.querySelectorAll('[data-pick-lang]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const code = btn.getAttribute('data-pick-lang');
          const langObj = LANGUAGES[code] || LANGUAGES['en-CA'];
          setState({ lang: code });
          close();
          showToast(t('languageChangedToast', { lang: langObj.nativeName }));
        });
      });
    },
  });
}

function render() {
  const state = getState();
  const country = COUNTRIES[state.countryCode] || COUNTRIES.CA;
  const activeLang = LANGUAGES[state.lang] || LANGUAGES['en-CA'];

  if (lastRenderedLang && lastRenderedLang !== state.lang) {
    stopSpeaking();
  }
  lastRenderedLang = state.lang;

  document.documentElement.lang = state.lang;
  document.title = t('pageTitle');

  // Theme
  document.body.classList.toggle('theme-polar', Boolean(state.polarTheme));
  if (themeBtn) {
    themeBtn.innerHTML = state.polarTheme
      ? `☀️ <span class="hide-sm">${escapeHtml(t('dayMode'))}</span>`
      : `🌙 <span class="hide-sm">${escapeHtml(t('polarMode'))}</span>`;
  }

  // Country & Language buttons
  if (countryBtn) {
    const labelCode = state.customLocation?.city
      ? `${state.customLocation.city} (${state.customLocation.isoCode || country.code})`
      : country.code;
    countryBtn.title = t('countryBtnTooltip');
    countryBtn.innerHTML = `🌍 ${escapeHtml(t('countryBtnPrefix'))}: <strong class="mono">${escapeHtml(labelCode)}</strong>`;
  }
  if (langBtn) {
    langBtn.title = t('languageBtnTooltip');
    langBtn.innerHTML = `🗣️ ${escapeHtml(t('languageBtnPrefix'))}: <strong class="mono">${escapeHtml(activeLang.code)}</strong>`;
  }
  if (alertBannerClose) {
    alertBannerClose.setAttribute('aria-label', t('dismissAlertAria'));
  }

  // Header texts
  if (brandSubtitle) brandSubtitle.textContent = t('brandSubtitle');
  if (sosBtn) sosBtn.textContent = t('sosBtn');

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });

  // Banner
  if (alertBanner && alertBannerText && alertBannerBadge) {
    const bannerMsg = state.customBannerText || t('defaultBanner');
    alertBanner.classList.toggle('is-hidden', !state.bannerVisible);
    alertBannerBadge.textContent = t('alertBadge');
    alertBannerText.textContent = bannerMsg;
    if (alertBannerListen) {
      alertBannerListen.setAttribute('data-speak-text', `${t('alertBadge')}. ${bannerMsg}`);
      alertBannerListen.setAttribute('data-label-play', t('listenBtn'));
      alertBannerListen.setAttribute('data-label-stop', t('stopListenBtn'));
      if (!alertBannerListen.classList.contains('is-speaking')) {
        alertBannerListen.textContent = `🔊 ${t('listenBtn')}`;
      }
    }
  }

  // Weather Pill
  if (weatherPill) {
    const wc = computeWindChill(state.weather.tempC, state.weather.windKmh);
    const liveDot = state.weather.isLive ? '🟢 ' : '❄️ ';
    weatherPill.innerHTML = `
      <span>${liveDot}${escapeHtml(formatTemp(state.weather.tempC, state.countryCode))}</span>
      <span class="weather-pill__sub">${escapeHtml(t('feelsLike'))} ${escapeHtml(formatTemp(wc, state.countryCode))}</span>
    `;
  }

  // Navigation active state
  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.getAttribute('data-tab') === state.activeTab);
  });

  // Active View
  if (!mainContent) return;
  if (state.activeTab === 'map') renderMapView(mainContent);
  else if (state.activeTab === 'prep') renderPrepView(mainContent);
  else if (state.activeTab === 'community') renderCommunityView(mainContent);
  else if (state.activeTab === 'responders') renderRespondersView(mainContent);

  renderAssistantWidget();
}

// Navigation & Header bindings
document.querySelectorAll('[data-tab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    setState({ activeTab: btn.getAttribute('data-tab') });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

document.getElementById('alert-banner-close')?.addEventListener('click', () => {
  setState({ bannerVisible: false });
});

themeBtn?.addEventListener('click', () => {
  setState((prev) => ({ polarTheme: !prev.polarTheme }));
});

langBtn?.addEventListener('click', openLanguageModal);
countryBtn?.addEventListener('click', openCountryModal);

weatherPill?.addEventListener('click', () => {
  setState({ activeTab: 'prep' });
});

sosBtn?.addEventListener('click', openSosModal);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

initLocalizedFormValidation();
initSpeechDelegation({
  getLang: () => getState().lang,
  onUnavailable: () => showToast(t('toastSpeechUnsupported')),
});

subscribe(render);
render();
hydrateFromServerIfAvailable();
syncActiveWeather();

if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    // Ignore registration error in restricted environments
  });
}

window.addEventListener('offline', () => {
  render();
});
window.addEventListener('online', () => {
  render();
  hydrateFromServerIfAvailable();
  syncActiveWeather();
});

setInterval(() => {
  if (navigator.onLine !== false) {
    hydrateFromServerIfAvailable();
  }
}, 20000);
