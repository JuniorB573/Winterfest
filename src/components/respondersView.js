import { COUNTRIES } from '../countries.js';
import { MARKER_TYPES } from '../data.js';
import { listenButtonHtml } from '../speech.js';
import {
  authenticateResponder,
  dispatchResponderAction,
  getState,
  loc,
  lockResponderHq,
  setState,
  t,
} from '../store.js';
import { escapeHtml, severityBadge, showToast, statusBadge, trustBadge } from '../ui.js';

function priorityScore(marker) {
  const sevWeight = marker.severity === 'critical' ? 100 : marker.severity === 'moderate' ? 50 : 10;
  const statusWeight =
    marker.status === 'resolved' ? -500 : marker.status === 'flagged' ? 40 : marker.status === 'open' ? 20 : 0;
  return sevWeight + statusWeight + (marker.confirmations || 0);
}

export function renderRespondersView(container) {
  const state = getState();
  const country = COUNTRIES[state.countryCode] || COUNTRIES.CA;

  const incidents = state.markers
    .filter((m) => m.type !== 'shelter' && m.type !== 'responder')
    .sort((a, b) => priorityScore(b) - priorityScore(a));

  const activeIncidents = incidents.filter((m) => m.status !== 'resolved' && m.status !== 'flagged');
  const criticalCount = activeIncidents.filter((m) => m.severity === 'critical').length;
  const shelters = state.markers.filter((m) => m.type === 'shelter');
  const freeBeds = shelters.reduce(
    (sum, s) => sum + Math.max(0, (s.capacityMax || 0) - (s.capacityUsed || 0)),
    0
  );
  const deployedUnits = state.units.filter((u) => u.statusKey !== 'statusAvailable').length;

  const kpisHtml = `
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
  `;

  if (!state.responderUnlocked) {
    container.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title">${escapeHtml(t('hqTitle'))}</h1>
          <p class="section-desc">${escapeHtml(t('hqDesc'))} <span class="badge badge--info">${country.flag} ${escapeHtml(loc(country.name))}</span></p>
        </div>
      </div>

      ${kpisHtml}

      <section class="card stack-md" style="max-width:520px;margin:0 auto;">
        <h2 style="margin:0;font-size:1.18rem;">${escapeHtml(t('responderLockedTitle'))}</h2>
        <p class="muted" style="margin:0;font-size:0.9rem;">${escapeHtml(t('responderLockedDesc'))}</p>
        <form id="responder-unlock-form" class="stack-sm" novalidate>
          <div class="form-group" style="margin:0;">
            <label for="responder-pin-input">${escapeHtml(t('responderPinLabel'))}</label>
            <div class="pin-input-wrap">
              <input id="responder-pin-input" class="form-control mono" type="password" inputmode="numeric" placeholder="${escapeHtml(t('responderPinPlaceholder'))}" required />
              <button id="btn-toggle-pin-eye" class="pin-eye-btn" type="button" aria-label="${escapeHtml(t('responderTogglePinAria'))}" title="${escapeHtml(t('responderTogglePinAria'))}">👁️</button>
            </div>
          </div>
          <div class="row-between" style="flex-wrap:wrap;">
            <span class="muted" style="font-size:0.82rem;">${escapeHtml(t('responderAuthNote'))}</span>
            <button class="btn btn--primary" type="submit">${escapeHtml(t('responderUnlockBtn'))}</button>
          </div>
        </form>
      </section>
    `;

    const pinInput = container.querySelector('#responder-pin-input');
    const eyeBtn = container.querySelector('#btn-toggle-pin-eye');
    eyeBtn?.addEventListener('click', () => {
      if (!pinInput) return;
      const showing = pinInput.type === 'text';
      pinInput.type = showing ? 'password' : 'text';
      eyeBtn.textContent = showing ? '👁️' : '🙈';
    });

    container.querySelector('#responder-unlock-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const pin = pinInput?.value.trim() || '';
      const submitBtn = container.querySelector('#responder-unlock-form button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      const result = await authenticateResponder(pin);
      if (submitBtn) submitBtn.disabled = false;
      if (!result.ok) {
        if (result.reason === 'not_configured') {
          showToast(t('responderServerNotConfigured'));
        } else if (result.reason === 'offline') {
          showToast(t('responderAuthOffline'));
        } else {
          showToast(t('responderWrongPin'));
        }
      }
    });
    return;
  }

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
              ${trustBadge(inc)}
              <span class="mono muted" style="font-size:0.78rem;">👍 ${inc.confirmations || 0} • 🚩 ${inc.flags || 0}</span>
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
            ${listenButtonHtml({
              id: `resp-inc-${inc.id}`,
              text: `${loc(meta.label)}. ${loc(inc.title)}. ${loc(inc.zone)}. ${loc(inc.description)}`,
              playLabel: t('listenBtn'),
              stopLabel: t('stopListenBtn'),
              compact: true,
            })}
            <button class="btn btn--ghost btn--sm" data-view-on-map="${escapeHtml(inc.id)}" type="button">${escapeHtml(t('btnMap'))}</button>
            ${
              !inc.verifiedByResponder
                ? `<button class="btn btn--primary btn--sm" data-verify-inc="${escapeHtml(inc.id)}" type="button">${escapeHtml(t('btnVerifyOfficial'))}</button>`
                : ''
            }
            ${
              inc.status !== 'resolved'
                ? `<button class="btn btn--success btn--sm" data-resolve-inc="${escapeHtml(inc.id)}" type="button">${escapeHtml(t('btnResolve'))}</button>`
                : `<button class="btn btn--ghost btn--sm" data-reopen-inc="${escapeHtml(inc.id)}" type="button">${escapeHtml(t('btnReopen'))}</button>`
            }
            <button class="btn btn--danger btn--sm" data-reject-inc="${escapeHtml(inc.id)}" type="button">${escapeHtml(t('btnRejectFake'))}</button>
          </div>
        </div>
      `;
    })
    .join('');

  const unitsHtml = state.units.length
    ? state.units
        .map(
          (u) => `
      <div class="card" style="padding:12px;">
        <div class="row-between">
          <strong>🚒 ${escapeHtml(u.name)}</strong>
          <div class="row-wrap">
            <select class="form-control" data-unit-status="${escapeHtml(u.id)}" style="padding:4px 8px;font-size:0.78rem;width:auto;">
              <option value="statusAvailable" ${u.statusKey === 'statusAvailable' ? 'selected' : ''}>${escapeHtml(t('statusAvailable'))}</option>
              <option value="statusInIntervention" ${u.statusKey === 'statusInIntervention' ? 'selected' : ''}>${escapeHtml(t('statusInIntervention'))}</option>
              <option value="statusDeployed" ${u.statusKey === 'statusDeployed' ? 'selected' : ''}>${escapeHtml(t('statusDeployed'))}</option>
            </select>
            <button class="btn btn--ghost btn--sm" data-remove-unit="${escapeHtml(u.id)}" type="button" aria-label="${escapeHtml(t('removeLabel'))}">🗑️</button>
          </div>
        </div>
        <div class="muted" style="font-size:0.82rem;margin-top:4px;">${escapeHtml(loc(u.type))} • ${escapeHtml(loc(u.zone))}</div>
      </div>
    `
        )
        .join('')
    : `<div class="card muted" style="font-size:0.88rem;">${escapeHtml(t('noUnitsYet'))}</div>`;

  const currentBanner = state.customBannerText || '';

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1 class="section-title">${escapeHtml(t('hqTitle'))}</h1>
        <p class="section-desc">${escapeHtml(t('hqDesc'))} <span class="badge badge--info">${country.flag} ${escapeHtml(loc(country.name))}</span></p>
      </div>
      <div class="row-wrap">
        <button id="btn-lock-hq" class="btn btn--ghost btn--sm" type="button">${escapeHtml(t('responderLockBtn'))}</button>
      </div>
    </div>

    ${kpisHtml}

    <div class="grid-2" style="margin-bottom:16px;align-items:start;">
      <section class="card stack-sm">
        <h2 style="margin:0;font-size:1.08rem;">${escapeHtml(t('broadcastTitle'))}</h2>
        <p class="muted" style="margin:0;font-size:0.84rem;">${escapeHtml(t('broadcastDesc'))}</p>
        <form id="broadcast-form" class="stack-sm" novalidate>
          <input id="broadcast-input" class="form-control" type="text" value="${escapeHtml(currentBanner)}" placeholder="${escapeHtml(t('broadcastPlaceholder'))}" required />
          <div class="row-between">
            <span class="muted" style="font-size:0.8rem;">${escapeHtml(t('broadcastState'))} ${escapeHtml(state.bannerVisible ? t('broadcastVisible') : t('broadcastHidden'))}</span>
            <div class="row-wrap">
              ${
                state.bannerVisible
                  ? `<button id="btn-clear-broadcast" class="btn btn--ghost btn--sm" type="button">${escapeHtml(t('broadcastClearBtn'))}</button>`
                  : ''
              }
              <button class="btn btn--danger btn--sm" type="submit">${escapeHtml(t('broadcastBtn'))}</button>
            </div>
          </div>
        </form>
      </section>

      <section class="stack-sm">
        <h2 style="margin:0;font-size:1.08rem;">${escapeHtml(t('fleetTitle'))}</h2>
        <div class="grid-2">${unitsHtml}</div>
        <form id="add-unit-form" class="card stack-sm" style="padding:12px;" novalidate>
          <div class="grid-2">
            <input id="unit-name-input" class="form-control" type="text" placeholder="${escapeHtml(t('unitNamePlaceholder'))}" required />
            <input id="unit-role-input" class="form-control" type="text" placeholder="${escapeHtml(t('unitRolePlaceholder'))}" required />
          </div>
          <div class="row-between">
            <input id="unit-zone-input" class="form-control" type="text" placeholder="${escapeHtml(t('unitSectorPlaceholder'))}" required />
            <button class="btn btn--primary btn--sm nowrap" type="submit">${escapeHtml(t('unitAddBtn'))}</button>
          </div>
        </form>
      </section>
    </div>

    <section class="card stack-md">
      <div class="row-between">
        <h2 style="margin:0;font-size:1.12rem;">${escapeHtml(t('dispatchQueueTitle'))}</h2>
        <span class="badge badge--info">${escapeHtml(t('trackedReports', { n: incidents.length }))}</span>
      </div>
      <div class="dispatch-list">${rowsHtml || `<div class="muted">${escapeHtml(t('noIncidentsQueue'))}</div>`}</div>
    </section>
  `;

  const runAction = async (payload, optimisticUpdater, successMsg = '') => {
    const res = await dispatchResponderAction(payload, optimisticUpdater);
    if (!res.ok && res.reason === 'unauthorized') {
      showToast(t('responderSessionExpired'));
      return;
    }
    if (successMsg) showToast(successMsg);
  };

  container.querySelector('#btn-lock-hq')?.addEventListener('click', () => {
    lockResponderHq();
  });

  container.querySelector('#broadcast-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = container.querySelector('#broadcast-input').value.trim();
    if (!text) return;
    runAction(
      { type: 'broadcast', text },
      { customBannerText: text, bannerVisible: true },
      t('toastBroadcastSent')
    );
  });

  container.querySelector('#btn-clear-broadcast')?.addEventListener('click', () => {
    runAction(
      { type: 'clear_broadcast' },
      { customBannerText: null, bannerVisible: false }
    );
  });

  container.querySelector('#add-unit-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = container.querySelector('#unit-name-input').value.trim();
    const type = container.querySelector('#unit-role-input').value.trim();
    const zone = container.querySelector('#unit-zone-input').value.trim();
    if (!name || !type || !zone) return;
    const unit = {
      id: 'u-' + Date.now(),
      name,
      type,
      zone,
      statusKey: 'statusAvailable',
    };
    runAction(
      { type: 'add_unit', unit },
      (prev) => ({ units: [...prev.units, unit] }),
      t('toastUnitAdded')
    );
  });

  container.querySelectorAll('[data-unit-status]').forEach((select) => {
    select.addEventListener('change', () => {
      const id = select.getAttribute('data-unit-status');
      const statusKey = select.value;
      runAction(
        { type: 'update_unit_status', unitId: id, statusKey },
        (prev) => ({
          units: prev.units.map((u) => (u.id === id ? { ...u, statusKey } : u)),
        })
      );
    });
  });

  container.querySelectorAll('[data-remove-unit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-remove-unit');
      runAction(
        { type: 'remove_unit', unitId: id },
        (prev) => ({ units: prev.units.filter((u) => u.id !== id) }),
        t('toastUnitRemoved')
      );
    });
  });

  container.querySelectorAll('[data-assign-unit]').forEach((select) => {
    select.addEventListener('change', () => {
      const id = select.getAttribute('data-assign-unit');
      const unit = select.value || null;
      runAction(
        { type: 'assign_unit', markerId: id, unit },
        (prev) => ({
          markers: prev.markers.map((m) =>
            m.id === id
              ? {
                  ...m,
                  assignedUnit: unit,
                  status: unit && m.status === 'open' ? 'in_progress' : m.status,
                  updatedAt: { en: 'Just now', fr: "À l'instant", de: 'Gerade eben', nl: 'Zojuist', it: 'Adesso' },
                }
              : m
          ),
        }),
        unit ? t('toastUnitAssigned', { unit }) : t('toastUnitCleared')
      );
    });
  });

  container.querySelectorAll('[data-verify-inc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-verify-inc');
      runAction(
        { type: 'verify_marker', markerId: id },
        (prev) => ({
          markers: prev.markers.map((m) =>
            m.id === id
              ? {
                  ...m,
                  verifiedByResponder: true,
                  status: m.status === 'flagged' ? 'open' : m.status,
                  updatedAt: { en: 'Just now', fr: "À l'instant", de: 'Gerade eben', nl: 'Zojuist', it: 'Adesso' },
                }
              : m
          ),
        }),
        t('toastVerifiedOfficial')
      );
    });
  });

  container.querySelectorAll('[data-reject-inc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-reject-inc');
      runAction(
        { type: 'reject_marker', markerId: id },
        (prev) => ({ markers: prev.markers.filter((m) => m.id !== id) }),
        t('toastRejectedFake')
      );
    });
  });

  container.querySelectorAll('[data-resolve-inc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-resolve-inc');
      runAction(
        { type: 'resolve_marker', markerId: id },
        (prev) => ({
          markers: prev.markers.map((m) =>
            m.id === id ? { ...m, status: 'resolved', updatedAt: { en: 'Resolved', fr: 'Résolu', de: 'Gelöst', nl: 'Opgelost', it: 'Risolto' } } : m
          ),
        }),
        t('toastResolved')
      );
    });
  });

  container.querySelectorAll('[data-reopen-inc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-reopen-inc');
      runAction(
        { type: 'reopen_marker', markerId: id },
        (prev) => ({
          markers: prev.markers.map((m) =>
            m.id === id ? { ...m, status: 'open', updatedAt: { en: 'Reopened', fr: 'Rouvert', de: 'Wieder geöffnet', nl: 'Heropend', it: 'Riaperto' } } : m
          ),
        }),
        t('toastReopened')
      );
    });
  });

  container.querySelectorAll('[data-view-on-map]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-view-on-map');
      setState({ activeTab: 'map', selectedMarkerId: id, mapFilter: 'all' });
    });
  });
}
