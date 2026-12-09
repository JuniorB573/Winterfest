import { listenButtonHtml } from '../speech.js';
import { getState, loc, setState, t } from '../store.js';
import { escapeHtml, openModal, showToast } from '../ui.js';

let aidFilter = 'all';

function openNewAidModal() {
  openModal({
    title: t('aidModalTitle'),
    bodyHtml: `
      <form id="aid-form">
        <div class="grid-2">
          <div class="form-group">
            <label for="aid-kind">${escapeHtml(t('aidTypeLabel'))}</label>
            <select id="aid-kind" class="form-control">
              <option value="request">${escapeHtml(t('aidTypeReqOpt'))}</option>
              <option value="offer">${escapeHtml(t('aidTypeOffOpt'))}</option>
            </select>
          </div>
          <div class="form-group">
            <label for="aid-urgent">${escapeHtml(t('aidUrgencyLabel'))}</label>
            <select id="aid-urgent" class="form-control">
              <option value="true">${escapeHtml(t('aidUrgentOpt'))}</option>
              <option value="false" selected>${escapeHtml(t('aidStandardOpt'))}</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label for="aid-title">${escapeHtml(t('aidTitleLabel'))}</label>
          <input id="aid-title" class="form-control" type="text" required placeholder="${escapeHtml(t('aidTitlePlaceholder'))}" />
        </div>
        <div class="form-group">
          <label for="aid-zone">${escapeHtml(t('aidZoneLabel'))}</label>
          <input id="aid-zone" class="form-control" type="text" required placeholder="${escapeHtml(t('aidZonePlaceholder'))}" />
        </div>
        <div class="form-group">
          <label for="aid-author">${escapeHtml(t('aidAuthorLabel'))}</label>
          <input id="aid-author" class="form-control" type="text" required placeholder="${escapeHtml(t('aidAuthorPlaceholder'))}" />
        </div>
        <div class="form-group">
          <label for="aid-details">${escapeHtml(t('aidDetailsLabel'))}</label>
          <textarea id="aid-details" class="form-control" rows="3" required placeholder="${escapeHtml(t('aidDetailsPlaceholder'))}"></textarea>
        </div>
        <div class="row-between">
          <button type="button" id="aid-cancel" class="btn btn--ghost">${escapeHtml(t('cancel'))}</button>
          <button type="submit" class="btn btn--primary">${escapeHtml(t('aidPublishBtn'))}</button>
        </div>
      </form>
    `,
    onMount(root, close) {
      root.querySelector('#aid-cancel')?.addEventListener('click', close);
      root.querySelector('#aid-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const post = {
          id: 'a-' + Date.now(),
          kind: root.querySelector('#aid-kind').value,
          urgent: root.querySelector('#aid-urgent').value === 'true',
          title: root.querySelector('#aid-title').value.trim(),
          zone: root.querySelector('#aid-zone').value.trim(),
          author: root.querySelector('#aid-author').value.trim(),
          details: root.querySelector('#aid-details').value.trim(),
          status: 'open',
          helper: null,
          time: { en: 'Just now', fr: "À l'instant" },
        };
        setState((prev) => ({ mutualAid: [post, ...prev.mutualAid] }));
        close();
        showToast(t('toastAidPublished'));
      });
    },
  });
}

function openVolunteerModal(post) {
  openModal({
    title: t('volModalTitle'),
    bodyHtml: `
      <form id="volunteer-form" class="stack-md">
        <div class="card" style="background:var(--bg);">
          <strong>${escapeHtml(loc(post.title))}</strong>
          <div class="muted" style="font-size:0.84rem;margin-top:3px;">${escapeHtml(loc(post.zone))} • ${escapeHtml(t('aidBy'))} ${escapeHtml(post.author)}</div>
        </div>
        <div class="form-group" style="margin:0;">
          <label for="vol-name">${escapeHtml(t('volNameLabel'))}</label>
          <input id="vol-name" class="form-control" type="text" required placeholder="${escapeHtml(t('volNamePlaceholder'))}" />
        </div>
        <div class="row-between">
          <button type="button" id="vol-cancel" class="btn btn--ghost">${escapeHtml(t('cancel'))}</button>
          <button type="submit" class="btn btn--success">${escapeHtml(t('volConfirmBtn'))}</button>
        </div>
      </form>
    `,
    onMount(root, close) {
      root.querySelector('#vol-cancel')?.addEventListener('click', close);
      root.querySelector('#volunteer-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = root.querySelector('#vol-name').value.trim();
        setState((prev) => ({
          mutualAid: prev.mutualAid.map((p) =>
            p.id === post.id ? { ...p, status: 'matched', helper: name } : p
          ),
        }));
        close();
        showToast(t('toastVolConfirmed'));
      });
    },
  });
}

export function renderCommunityView(container) {
  const state = getState();
  const filtered = state.mutualAid.filter((p) => {
    if (aidFilter === 'request') return p.kind === 'request';
    if (aidFilter === 'offer') return p.kind === 'offer';
    if (aidFilter === 'urgent') return p.urgent && p.status === 'open';
    return true;
  });

  const cardsHtml = filtered
    .map((post) => {
      const kindBadge =
        post.kind === 'request'
          ? `<span class="badge badge--purple">${escapeHtml(t('aidKindRequest'))}</span>`
          : `<span class="badge badge--success">${escapeHtml(t('aidKindOffer'))}</span>`;
      const urgentBadge = post.urgent
        ? `<span class="badge badge--danger">${escapeHtml(t('aidUrgentBadge'))}</span>`
        : '';
      const matchedBadge =
        post.status === 'matched'
          ? `<span class="badge badge--info">${escapeHtml(t('aidMatchedBadge', { helper: post.helper }))}</span>`
          : '';
      const postSpeechText = [
        post.kind === 'request' ? t('aidKindRequest') : t('aidKindOffer'),
        post.urgent ? t('aidUrgentBadge') : '',
        loc(post.title),
        loc(post.zone),
        `${t('aidBy')} ${post.author}`,
        loc(post.details),
        post.status === 'matched' ? t('aidMatchedBadge', { helper: post.helper }) : '',
      ]
        .filter(Boolean)
        .join('. ');

      return `
        <article class="card stack-sm">
          <div class="row-between">
            <div class="row-wrap">${kindBadge}${urgentBadge}</div>
            <span class="muted" style="font-size:0.78rem;">${escapeHtml(loc(post.time))}</span>
          </div>
          <h3 style="margin:2px 0 0;font-size:1.05rem;">${escapeHtml(loc(post.title))}</h3>
          <div class="muted" style="font-size:0.84rem;">📍 ${escapeHtml(loc(post.zone))} • ${escapeHtml(t('aidBy'))} <strong>${escapeHtml(post.author)}</strong></div>
          <p style="margin:4px 0;font-size:0.9rem;">${escapeHtml(loc(post.details))}</p>
          <div class="row-between" style="margin-top:auto;padding-top:6px;">
            <div>${matchedBadge}</div>
            <div class="row-wrap">
              ${listenButtonHtml({
                id: `aid-post-${post.id}`,
                text: postSpeechText,
                playLabel: t('listenBtn'),
                stopLabel: t('stopListenBtn'),
                compact: true,
              })}
              ${
                post.status === 'open'
                  ? `<button class="btn btn--primary btn--sm" data-aid-respond="${escapeHtml(post.id)}" type="button">
                       ${escapeHtml(post.kind === 'request' ? t('aidBtnHelp') : t('aidBtnContact'))}
                     </button>`
                  : ''
              }
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1 class="section-title">${escapeHtml(t('aidTitle'))}</h1>
        <p class="section-desc">${escapeHtml(t('aidDesc'))}</p>
      </div>
      <button id="btn-new-aid" class="btn btn--primary" type="button">${escapeHtml(t('btnNewAid'))}</button>
    </div>

    <div class="filter-chips" style="margin-bottom:16px;">
      <button class="chip ${aidFilter === 'all' ? 'is-active' : ''}" data-aid-filter="all" type="button">${escapeHtml(t('aidFilterAll', { n: state.mutualAid.length }))}</button>
      <button class="chip ${aidFilter === 'urgent' ? 'is-active' : ''}" data-aid-filter="urgent" type="button">${escapeHtml(t('aidFilterUrgent'))}</button>
      <button class="chip ${aidFilter === 'request' ? 'is-active' : ''}" data-aid-filter="request" type="button">${escapeHtml(t('aidFilterRequest'))}</button>
      <button class="chip ${aidFilter === 'offer' ? 'is-active' : ''}" data-aid-filter="offer" type="button">${escapeHtml(t('aidFilterOffer'))}</button>
    </div>

    <div class="grid-2">
      ${cardsHtml || `<div class="card muted">${escapeHtml(t('aidEmpty'))}</div>`}
    </div>
  `;

  container.querySelector('#btn-new-aid')?.addEventListener('click', openNewAidModal);

  container.querySelectorAll('[data-aid-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      aidFilter = btn.getAttribute('data-aid-filter');
      renderCommunityView(container);
    });
  });

  container.querySelectorAll('[data-aid-respond]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const post = state.mutualAid.find((p) => p.id === btn.getAttribute('data-aid-respond'));
      if (post) openVolunteerModal(post);
    });
  });
}
