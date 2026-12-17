import { COUNTRIES, formatTemp, guessCountryFromCoords } from '../countries.js';
import { listenButtonHtml } from '../speech.js';
import { getState, loc, setState, switchCountry, t } from '../store.js';
import { escapeHtml, openModal, showToast } from '../ui.js';

export function openSosModal() {
  const state = getState();
  const med = state.medicalProfile;
  const country = COUNTRIES[state.countryCode] || COUNTRIES.CA;

  const countryOptions = Object.values(COUNTRIES)
    .map(
      (c) =>
        `<option value="${c.code}" ${c.code === country.code ? 'selected' : ''}>${c.flag} ${escapeHtml(
          loc(c.name)
        )} (${c.code})</option>`
    )
    .join('');

  const numbersHtml = country.numbers
    .map((n) => {
      const scheme = n.sms ? `sms:${n.number}` : `tel:${n.number}`;
      const cls = n.primary ? 'btn btn--danger btn--sm' : 'btn btn--ghost btn--sm';
      const style = n.primary
        ? 'text-decoration:none;'
        : 'text-decoration:none;background:var(--bg-elevated);';
      return `<a href="${scheme}" class="${cls}" style="${style}">${n.icon} ${escapeHtml(
        loc(n.label)
      )}</a>`;
    })
    .join('');

  openModal({
    title: t('sosTitle'),
    bodyHtml: `
      <div class="stack-md">
        <div class="card" style="background:var(--danger-soft);border-color:transparent;">
          <div class="row-between" style="margin-bottom:8px;flex-wrap:wrap;">
            <strong>${escapeHtml(t('sosNumbersTitle'))}</strong>
            <div class="row-wrap" style="gap:6px;">
              ${listenButtonHtml({
                id: 'sos-modal-listen',
                text: country.numbers.map((n) => loc(n.label)).join('. '),
                playLabel: t('listenBtn'),
                stopLabel: t('stopListenBtn'),
              })}
              <select id="sos-country-select" class="form-control" style="width:auto;padding:4px 8px;font-size:0.82rem;">
                ${countryOptions}
              </select>
            </div>
          </div>
          <div class="grid-2">${numbersHtml}</div>
        </div>

        <div class="card stack-sm">
          <div class="row-between">
            <strong>${escapeHtml(t('sosLocateTitle'))}</strong>
            <button id="btn-locate-me" class="btn btn--primary btn--sm" type="button">${escapeHtml(
              t('sosLocateBtn')
            )}</button>
          </div>
          <textarea id="sos-message-box" class="form-control mono" rows="3" readonly></textarea>
          <div class="row-between" style="flex-wrap:wrap;">
            <button id="btn-copy-sos" class="btn btn--ghost btn--sm" type="button">${escapeHtml(
              t('sosCopyBtn')
            )}</button>
            ${listenButtonHtml({
              id: 'sos-msg-listen',
              text: '',
              playLabel: t('listenBtn'),
              stopLabel: t('stopListenBtn'),
            })}
          </div>
        </div>

        <form id="medical-id-form" class="card stack-sm" novalidate>
          <strong>${escapeHtml(t('medFormTitle'))}</strong>
          <div class="grid-2">
            <div class="form-group" style="margin:0;">
              <label for="med-name">${escapeHtml(t('medNameLabel'))}</label>
              <input id="med-name" class="form-control" type="text" value="${escapeHtml(
                med.fullName
              )}" placeholder="${escapeHtml(t('medNamePlaceholder'))}" />
            </div>
            <div class="form-group" style="margin:0;">
              <label for="med-blood">${escapeHtml(t('medBloodLabel'))}</label>
              <select id="med-blood" class="form-control">
                ${['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-']
                  .map(
                    (b) => `<option value="${b}" ${med.bloodType === b ? 'selected' : ''}>${b}</option>`
                  )
                  .join('')}
              </select>
            </div>
          </div>
          <div class="form-group" style="margin:0;">
            <label for="med-allergies">${escapeHtml(t('medAllergiesLabel'))}</label>
            <input id="med-allergies" class="form-control" type="text" value="${escapeHtml(
              med.allergies
            )}" placeholder="${escapeHtml(t('medAllergiesPlaceholder'))}" />
          </div>
          <div class="form-group" style="margin:0;">
            <label for="med-contact">${escapeHtml(t('medContactLabel'))}</label>
            <input id="med-contact" class="form-control" type="text" value="${escapeHtml(
              med.emergencyContact
            )}" placeholder="${escapeHtml(t('medContactPlaceholder'))}" />
          </div>
          <button class="btn btn--primary btn--sm" type="submit">${escapeHtml(
            t('medSaveBtn')
          )}</button>
        </form>
      </div>
    `,
    onMount(root) {
      const msgBox = root.querySelector('#sos-message-box');
      const buildSosText = (coordsLabel) => {
        const s = getState();
        const c = COUNTRIES[s.countryCode] || COUNTRIES.CA;
        const m = s.medicalProfile;
        const identity = m.fullName
          ? t('sosIdentityPrefix', { name: m.fullName, blood: m.bloodType })
          : '';
        return t('sosMsgTemplate', {
          coords: `[${c.code}] ${coordsLabel}`,
          identity,
          temp: formatTemp(s.weather.tempC, s.countryCode),
        });
      };

      const defaultSector = state.customLocation
        ? `${state.customLocation.city} (${state.customLocation.lat.toFixed(4)}, ${state.customLocation.lon.toFixed(4)})`
        : t('sosNoGpsYet');
      const syncMsgSpeech = () => {
        root.querySelector('[data-speak-id="sos-msg-listen"]')?.setAttribute('data-speak-text', msgBox.value);
      };
      msgBox.value = buildSosText(defaultSector);
      syncMsgSpeech();

      root.querySelector('#sos-country-select')?.addEventListener('change', (e) => {
        const nextCode = e.target.value;
        const nextCountry = COUNTRIES[nextCode] || COUNTRIES.CA;
        switchCountry(nextCode);
        showToast(
          t('countryChangedToast', { country: `${nextCountry.flag} ${loc(nextCountry.name)}` })
        );
        openSosModal();
      });

      root.querySelector('#btn-locate-me')?.addEventListener('click', () => {
        if (!navigator.geolocation) {
          showToast(t('toastGpsUnavailable'));
          return;
        }
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const lat = pos.coords.latitude;
            const lon = pos.coords.longitude;
            const detectedCode = guessCountryFromCoords(lat, lon);
            if (detectedCode !== getState().countryCode) {
              switchCountry(detectedCode);
              const detectedCountry = COUNTRIES[detectedCode] || COUNTRIES.CA;
              showToast(
                t('countryDetectedToast', {
                  country: `${detectedCountry.flag} ${loc(detectedCountry.name)}`,
                })
              );
              openSosModal();
              return;
            }
            msgBox.value = buildSosText(`GPS ${lat.toFixed(5)}, ${lon.toFixed(5)}`);
            syncMsgSpeech();
            showToast(t('toastGpsUpdated'));
          },
          () => {
            showToast(t('toastGpsDenied'));
          },
          { timeout: 5000 }
        );
      });

      root.querySelector('#btn-copy-sos')?.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(msgBox.value);
          showToast(t('toastSosCopied'));
        } catch {
          msgBox.select();
          showToast(t('toastSosSelect'));
        }
      });

      root.querySelector('#medical-id-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        setState({
          medicalProfile: {
            fullName: root.querySelector('#med-name').value.trim(),
            bloodType: root.querySelector('#med-blood').value,
            allergies: root.querySelector('#med-allergies').value.trim(),
            conditions: '',
            emergencyContact: root.querySelector('#med-contact').value.trim(),
          },
        });
        msgBox.value = buildSosText(defaultSector);
        syncMsgSpeech();
        showToast(t('toastMedSaved'));
      });
    },
  });
}
