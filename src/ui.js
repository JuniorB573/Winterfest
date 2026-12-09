import { t } from './store.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function showToast(message) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  root.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3200);
}

export function openModal({ title, bodyHtml, onMount }) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.innerHTML = `
    <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-card__head">
        <h2 id="modal-title" class="modal-card__title">${escapeHtml(title)}</h2>
        <button id="modal-close-btn" class="btn btn--ghost btn--sm" type="button" aria-label="Close">✕</button>
      </div>
      <div id="modal-body">${bodyHtml}</div>
    </div>
  `;
  root.classList.add('is-open');
  root.setAttribute('aria-hidden', 'false');

  const close = () => closeModal();
  root.querySelector('#modal-close-btn')?.addEventListener('click', close);
  root.onclick = (e) => {
    if (e.target === root) close();
  };

  if (onMount) onMount(root, close);
}

export function closeModal() {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.classList.remove('is-open');
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '';
}

export function severityBadge(severity) {
  if (severity === 'critical') return `<span class="badge badge--danger">${escapeHtml(t('sevCritical'))}</span>`;
  if (severity === 'moderate') return `<span class="badge badge--warning">${escapeHtml(t('sevModerate'))}</span>`;
  return `<span class="badge badge--info">${escapeHtml(t('sevInfo'))}</span>`;
}

export function statusBadge(status) {
  if (status === 'resolved') return `<span class="badge badge--success">${escapeHtml(t('statusResolved'))}</span>`;
  if (status === 'in_progress') return `<span class="badge badge--warning">${escapeHtml(t('statusInProgress'))}</span>`;
  if (status === 'flagged') return `<span class="badge badge--danger">🚩</span>`;
  return `<span class="badge badge--neutral">${escapeHtml(t('statusOpen'))}</span>`;
}

export function trustBadge(marker) {
  if (marker.verifiedByResponder) {
    return `<span class="badge badge--info">${escapeHtml(t('trustVerified'))}</span>`;
  }
  if ((marker.confirmations || 0) >= 3) {
    return `<span class="badge badge--success">${escapeHtml(t('trustCommunity'))}</span>`;
  }
  return `<span class="badge badge--neutral">${escapeHtml(t('trustUnverified'))}</span>`;
}
