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
  const closeLabel = t('closeLabel');
  root.innerHTML = `
    <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-card__head">
        <h2 id="modal-title" class="modal-card__title">${escapeHtml(title)}</h2>
        <button id="modal-close-btn" class="btn btn--ghost btn--sm" type="button" aria-label="${escapeHtml(closeLabel)}">✕</button>
      </div>
      <div id="modal-body">${bodyHtml}</div>
    </div>
  `;
  root.querySelectorAll('form').forEach((f) => {
    f.noValidate = true;
  });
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

function getFieldValidationMessage(field) {
  const v = field.validity;
  if (v.valueMissing) return t('validationRequired');
  if (v.typeMismatch && field.type === 'url') return t('validationInvalidUrl');
  if (v.rangeUnderflow) return t('validationMin', { min: field.min });
  if (v.rangeOverflow) return t('validationMax', { max: field.max });
  return t('validationInvalid');
}

function clearFieldError(field) {
  field.classList.remove('is-invalid');
  const group = field.closest('.form-group, .pin-input-wrap') || field.parentElement;
  group?.parentElement?.querySelectorAll('.field-error').forEach((el) => el.remove());
  group?.querySelectorAll('.field-error').forEach((el) => el.remove());
}

export function initLocalizedFormValidation() {
  if (typeof document === 'undefined') return;

  const markNoValidate = (root) => {
    if (root?.tagName === 'FORM') root.noValidate = true;
    root?.querySelectorAll?.('form').forEach((f) => {
      f.noValidate = true;
    });
  };
  markNoValidate(document);

  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver((mutations) => {
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          if (node.nodeType === 1) markNoValidate(node);
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
  }

  document.addEventListener(
    'input',
    (e) => {
      if (e.target?.classList?.contains('is-invalid')) {
        clearFieldError(e.target);
      }
    },
    true
  );
  document.addEventListener(
    'change',
    (e) => {
      if (e.target?.classList?.contains('is-invalid')) {
        clearFieldError(e.target);
      }
    },
    true
  );

  document.addEventListener(
    'submit',
    (e) => {
      const form = e.target;
      if (!(form instanceof HTMLFormElement)) return;
      form.noValidate = true;
      form.querySelectorAll('.field-error').forEach((el) => el.remove());
      form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));

      if (form.checkValidity()) return;

      e.preventDefault();
      e.stopImmediatePropagation();

      const firstInvalid = form.querySelector(':invalid');
      if (!firstInvalid) return;

      const msg = getFieldValidationMessage(firstInvalid);
      firstInvalid.classList.add('is-invalid');

      const anchor = firstInvalid.closest('.pin-input-wrap') || firstInvalid;
      const errEl = document.createElement('div');
      errEl.className = 'field-error';
      errEl.setAttribute('role', 'alert');
      errEl.textContent = msg;

      if (!form.classList.contains('assistant-form') && !form.classList.contains('map-search__form')) {
        anchor.insertAdjacentElement('afterend', errEl);
      }

      firstInvalid.focus();
      showToast(msg);
    },
    true
  );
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
