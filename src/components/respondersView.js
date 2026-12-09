import { askGemini } from '../aiAssistant.js';
import { COUNTRIES, LANGUAGES } from '../countries.js';
import { MARKER_TYPES } from '../data.js';
import { getState, loc, resetDemoData, setState, t } from '../store.js';
import { escapeHtml, openModal, severityBadge, showToast, statusBadge } from '../ui.js';

function priorityScore(marker) {
  const sevWeight = marker.severity === 'critical' ? 100 : marker.severity === 'moderate' ? 50 : 10;
  const statusWeight = marker.status === 'resolved' ? -500 : marker.status === 'open' ? 20 : 0;
  return sevWeight + statusWeight + (marker.confirmations || 0);
}

export function renderRespondersView(container) {
  const state = getState();
  const country = COUNTRIES[state.countryCode] || COUNTRIES.CA;

  const incidents = state.markers
    .filter((m) => m.type !== 'shelter' && m.type !== 'responder')
    .sort((a, b) => priorityScore(b) - priorityScore(a));

  const activeIncidents = incidents.filter((m) => m.status !== 'resolved');
  const criticalCount = activeIncidents.filter((m) => m.severity === 'critical').length;
  const shelters = state.markers.filter((m) => m.type === 'shelter');
  const freeBeds = shelters.reduce(
    (sum, s) => sum + Math.max(0, (s.capacityMax || 0) - (s.capacityUsed || 0)),
    0
  );
  const deployedUnits = state.units.filter((u) => u.statusKey !== 'statusAvailable').length;

  const rowsHtml = incidents
    .map((inc) => {
      const meta = MARKER_TYPES[inc.type] || MARKER_TYPES.ice;
      return `
        <div class="dispatch-row">
          <div>
            <div class="row-wrap" style="margin-bottom:4px;">
              <span class="badge ${meta.badgeClass}">${meta.icon} ${escapeHtml(loc(meta.label))}</span>
              ${severityBadge(inc.severity)}
              ${statusBadge(inc.status)}
              <span class="mono muted" style="font-size:0.78rem;">👍 ${inc.confirmations}</span>
            </div>
            <strong style="display:block;">${escapeHtml(loc(inc.title))}</strong>
            <div class="muted" style="font-size:0.82rem;">${escapeHtml(loc(inc.zone))} • ${escapeHtml(loc(inc.description))}</div>
          </div>

          <div>
            <label class="muted" style="font-size:0.76rem;display:block;margin-bottom:3px;">${escapeHtml(t('assignedUnitField'))}</label>
            <select class="form-control" data-assign-unit="${escapeHtml(inc.id)}" style="padding:6px 8px;font-size:0.84rem;">
              <option value="">${escapeHtml(t('unassignedOpt'))}</option>
              ${state.units
                .map(
                  (u) =>
                    `<option value="${escapeHtml(u.name)}" ${
                      inc.assignedUnit === u.name ? 'selected' : ''
                    }>${escapeHtml(u.name)}</option>`
                )
                .join('')}
            </select>
          </div>

          <div class="muted" style="font-size:0.82rem;">
            <div>${escapeHtml(t('lastUpdate'))} <strong>${escapeHtml(loc(inc.updatedAt))}</strong></div>
            <div>${escapeHtml(t('coordsLabel'))} <span class="mono">${inc.x}, ${inc.y}</span></div>
          </div>

          <div class="row-wrap">
            <button class="btn btn--ghost btn--sm" data-view-on-map="${escapeHtml(inc.id)}" type="button">${escapeHtml(t('btnMap'))}</button>
            ${
              inc.status !== 'resolved'
                ? `<button class="btn btn--success btn--sm" data-resolve-inc="${escapeHtml(inc.id)}" type="button">${escapeHtml(t('btnResolve'))}</button>`
                : `<button class="btn btn--ghost btn--sm" data-reopen-inc="${escapeHtml(inc.id)}" type="button">${escapeHtml(t('btnReopen'))}</button>`
            }
          </div>
        </div>
      `;
    })
    .join('');

  const unitsHtml = state.units
    .map(
      (u) => `
      <div class="card" style="padding:12px;">
        <div class="row-between">
          <strong>🚒 ${escapeHtml(u.name)}</strong>
          <span class="badge ${u.statusKey === 'statusAvailable' ? 'badge--success' : 'badge--info'}">${escapeHtml(t(u.statusKey))}</span>
        </div>
        <div class="muted" style="font-size:0.82rem;margin-top:4px;">${escapeHtml(loc(u.type))} • ${escapeHtml(loc(u.zone))}</div>
      </div>
    `
    )
    .join('');

  const currentBanner = state.customBannerText || t('defaultBanner');

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1 class="section-title">${escapeHtml(t('hqTitle'))}</h1>
        <p class="section-desc">${escapeHtml(t('hqDesc'))} <span class="badge badge--info">${country.flag} ${escapeHtml(loc(country.name))}</span></p>
      </div>
      <div class="row-wrap">
        <button id="btn-ai-briefing" class="btn btn--primary btn--sm" type="button">${escapeHtml(t('aiBriefBtn'))}</button>
        <button id="btn-reset-demo" class="btn btn--ghost btn--sm" type="button">${escapeHtml(t('resetDemoBtn'))}</button>
      </div>
    </div>

    <div class="grid-4" style="margin-bottom:16px;">
      <div class="card kpi-card">
        <span class="kpi-card__label">${escapeHtml(t('kpiActive'))}</span>
        <span class="kpi-card__value">${activeIncidents.length}</span>
      </div>
      <div class="card kpi-card">
        <span class="kpi-card__label">${escapeHtml(t('kpiCritical'))}</span>
        <span class="kpi-card__value" style="color:var(--danger);">${criticalCount}</span>
      </div>
      <div class="card kpi-card">
        <span class="kpi-card__label">${escapeHtml(t('kpiBeds'))}</span>
        <span class="kpi-card__value" style="color:var(--success);">${freeBeds}</span>
      </div>
      <div class="card kpi-card">
        <span class="kpi-card__label">${escapeHtml(t('kpiUnits'))}</span>
        <span class="kpi-card__value" style="color:var(--primary);">${deployedUnits}/${state.units.length}</span>
      </div>
    </div>

    <div class="grid-2" style="margin-bottom:16px;align-items:start;">
      <section class="card stack-sm">
        <h2 style="margin:0;font-size:1.08rem;">${escapeHtml(t('broadcastTitle'))}</h2>
        <p class="muted" style="margin:0;font-size:0.84rem;">${escapeHtml(t('broadcastDesc'))}</p>
        <form id="broadcast-form" class="stack-sm">
          <input id="broadcast-input" class="form-control" type="text" value="${escapeHtml(currentBanner)}" required />
          <div class="row-between">
            <span class="muted" style="font-size:0.8rem;">${escapeHtml(t('broadcastState'))} ${escapeHtml(state.bannerVisible ? t('broadcastVisible') : t('broadcastHidden'))}</span>
            <button class="btn btn--danger btn--sm" type="submit">${escapeHtml(t('broadcastBtn'))}</button>
          </div>
        </form>
      </section>

      <section class="stack-sm">
        <h2 style="margin:0;font-size:1.08rem;">${escapeHtml(t('fleetTitle'))}</h2>
        <div class="grid-2">${unitsHtml}</div>
      </section>
    </div>

    <section class="card stack-md">
      <div class="row-between">
        <h2 style="margin:0;font-size:1.12rem;">${escapeHtml(t('dispatchQueueTitle'))}</h2>
        <span class="badge badge--info">${escapeHtml(t('trackedReports', { n: incidents.length }))}</span>
      </div>
      <div class="dispatch-list">${rowsHtml}</div>
    </section>
  `;

  container.querySelector('#broadcast-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = container.querySelector('#broadcast-input').value.trim();
    if (!text) return;
    setState({ customBannerText: text, bannerVisible: true });
    showToast(t('toastBroadcastSent'));
  });

  container.querySelectorAll('[data-assign-unit]').forEach((select) => {
    select.addEventListener('change', () => {
      const id = select.getAttribute('data-assign-unit');
      const unit = select.value || null;
      setState((prev) => ({
        markers: prev.markers.map((m) =>
          m.id === id
            ? {
                ...m,
                assignedUnit: unit,
                status: unit && m.status === 'open' ? 'in_progress' : m.status,
                updatedAt: { en: 'Just now', fr: "À l'instant" },
              }
            : m
        ),
      }));
      showToast(unit ? t('toastUnitAssigned', { unit }) : t('toastUnitCleared'));
    });
  });

  container.querySelectorAll('[data-resolve-inc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-resolve-inc');
      setState((prev) => ({
        markers: prev.markers.map((m) =>
          m.id === id ? { ...m, status: 'resolved', updatedAt: { en: 'Resolved', fr: 'Résolu' } } : m
        ),
      }));
      showToast(t('toastResolved'));
    });
  });

  container.querySelectorAll('[data-reopen-inc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-reopen-inc');
      setState((prev) => ({
        markers: prev.markers.map((m) =>
          m.id === id ? { ...m, status: 'open', updatedAt: { en: 'Reopened', fr: 'Rouvert' } } : m
        ),
      }));
      showToast(t('toastReopened'));
    });
  });

  container.querySelectorAll('[data-view-on-map]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-view-on-map');
      setState({ activeTab: 'map', selectedMarkerId: id, mapFilter: 'all' });
    });
  });

  container.querySelector('#btn-reset-demo')?.addEventListener('click', () => {
    resetDemoData();
    showToast(t('toastDemoReset'));
  });

  container.querySelector('#btn-ai-briefing')?.addEventListener('click', async () => {
    const s = getState();
    if (!s.geminiApiKey) {
      showToast(t('aiNeedKeyToast'));
      return;
    }
    const langObj = LANGUAGES[s.lang] || LANGUAGES['en-CA'];
    const summaryList = activeIncidents
      .map((inc) => `- [${inc.severity}] ${loc(inc.title)} (${loc(inc.zone)})`)
      .join('\n');

    openModal({
      title: t('aiBriefBtn'),
      bodyHtml: `<div id="ai-brief-body" style="white-space:pre-wrap;font-size:0.9rem;">${escapeHtml(t('aiThinking'))}</div>`,
      async onMount(root) {
        const box = root.querySelector('#ai-brief-body');
        try {
          const reply = await askGemini({
            apiKey: s.geminiApiKey,
            prompt: `Create a concise emergency dispatch briefing prioritizing these active winter incidents:\n${summaryList}`,
            context: {
              langName: langObj.label,
              countryName: loc(country.name),
              countryCode: country.code,
              city: s.customLocation?.city || country.mapProfile?.city || 'Local',
              tempC: s.weather.tempC,
              windKmh: s.weather.windKmh,
              incidentSummary: activeIncidents.length,
            },
          });
          box.textContent = reply;
        } catch (err) {
          box.textContent = `Error: ${err.message}`;
        }
      },
    });
  });
}
