import { LitElement, html } from 'lit';
import { router } from '../router/router.js';
import { store } from '../state/store.js';
import { t, formatDate, formatNumber } from '../i18n/index.js';

/**
 * Reusable card component for displaying a Grade or Cost scholarship period.
 * Enforces the key rule: ONLY the first pending period renders the active Continue button.
 */
export class SmfPeriodCard extends LitElement {
  static properties = {
    period: { type: Object },
    mode: { type: String }, // 'grades' | 'costs'
    language: { type: String, state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.language = store.getState().language;
    this._unsub = null;
  }

  connectedCallback() {
    super.connectedCallback();
    this._unsub = store.subscribe((state) => {
      this.language = state.language;
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._unsub) {
      this._unsub();
      this._unsub = null;
    }
  }

  _renderStatusTag(status, isFirstPending) {
    if (status === 'completed') {
      return html`
        <span class="smf-status-tag smf-status-completed">
          <i class="fa-solid fa-circle-check"></i>
          ${t('status.completed')}
        </span>
      `;
    }
    if (status === 'in_review') {
      return html`
        <span class="smf-status-tag smf-status-in-review">
          <i class="fa-solid fa-clock"></i>
          ${t('status.inReview')}
        </span>
      `;
    }
    if (isFirstPending) {
      return html`
        <span class="smf-status-tag smf-status-next">
          <i class="fa-solid fa-arrow-right"></i>
          ${t('status.nextPending')}
        </span>
      `;
    }
    return html`
      <span class="smf-status-tag smf-status-upcoming">
        <i class="fa-solid fa-lock"></i>
        ${t('status.upcoming')}
      </span>
    `;
  }

  render() {
    const p = this.period;
    if (!p) return html``;

    const isGrades = this.mode === 'grades';
    const domain = isGrades ? p.grade : p.costs;
    const status = domain?.status || 'pending';
    const isPending = status === 'pending';
    const canSubmit = isPending && Boolean(p.isFirstPending);

    return html`
      <article
        class="smf-card h-100 d-flex flex-column ${canSubmit ? 'smf-card-interactive smf-card-next-pending' : ''}"
      >
        <div class="p-3 p-sm-4 d-flex flex-column flex-grow-1">
          <!-- Card Header -->
          <div class="d-flex align-items-start justify-content-between gap-2 mb-3">
            <div>
              <div class="text-muted small fw-semibold tabular-nums">
                #${p.periodNumber} · ${formatDate(p.startDate)}
              </div>
              <h3 class="h5 mb-0 fw-bold text-dark mt-1">${p.periodCode}</h3>
            </div>
            ${this._renderStatusTag(status, p.isFirstPending)}
          </div>

          <!-- Core Period Metadata -->
          <div class="smf-meta-grid py-3 border-top border-bottom mb-3">
            <div>
              <span class="smf-meta-label">${t(`${this.mode}.fields.periodType`)}</span>
              <span class="smf-meta-value">${p.periodType}</span>
            </div>
            <div>
              <span class="smf-meta-label">${t(`${this.mode}.fields.paymentType`)}</span>
              <span class="smf-meta-value">${p.paymentType}</span>
            </div>
            <div>
              <span class="smf-meta-label">${t(`${this.mode}.fields.date`)}</span>
              <span class="smf-meta-value tabular-nums">${formatDate(p.startDate)}</span>
            </div>
            <div>
              <span class="smf-meta-label">${t('grades.fields.mmp')}</span>
              <span class="smf-meta-value tabular-nums">${formatNumber(p.mmpPerPeriod, { prefix: '$' })}</span>
            </div>
          </div>

          <!-- Submitted Details (Completed / In Review) -->
          ${!isPending && isGrades
            ? html`
                <div class="smf-meta-grid mb-3">
                  <div>
                    <span class="smf-meta-label">${t('grades.fields.avgGrades')}</span>
                    <span class="smf-meta-value font-mono-num">${formatNumber(domain.avgGrades)}</span>
                  </div>
                  <div>
                    <span class="smf-meta-label">${t('grades.fields.stGrade')}</span>
                    <span class="smf-meta-value font-mono-num">${formatNumber(domain.stGrade)}</span>
                  </div>
                  <div>
                    <span class="smf-meta-label">${t('grades.fields.percentMmp')}</span>
                    <span class="smf-meta-value font-mono-num text-primary">
                      ${formatNumber(domain.percentMmp, { minDecimals: 0, maxDecimals: 2, suffix: '%' })}
                    </span>
                  </div>
                  <div>
                    <span class="smf-meta-label">${t('grades.fields.scholarshipAmount')}</span>
                    <span class="smf-meta-value font-mono-num">
                      ${formatNumber(domain.scholarshipAmount, { prefix: '$' })}
                    </span>
                  </div>
                </div>
                <div class="mt-auto pt-2 border-top small text-muted d-flex flex-column gap-1">
                  <div class="d-flex justify-content-between">
                    <span>${t('grades.fields.dateSent')}:</span>
                    <span class="fw-semibold text-dark tabular-nums">${formatDate(domain.dateSent)}</span>
                  </div>
                  ${domain.supportFile?.name
                    ? html`
                        <div class="text-truncate" title="${domain.supportFile.name}">
                          <i class="fa-regular fa-file-lines text-primary me-1"></i>
                          ${domain.supportFile.name}
                        </div>
                      `
                    : ''}
                </div>
              `
            : ''}

          ${!isPending && !isGrades
            ? html`
                <div class="smf-meta-grid mb-3">
                  <div>
                    <span class="smf-meta-label">${t('costs.fields.schoolCost')}</span>
                    <span class="smf-meta-value font-mono-num">
                      ${formatNumber(domain.schoolCostTotal, { prefix: '$' })}
                    </span>
                  </div>
                  <div>
                    <span class="smf-meta-label">${t('costs.fields.otherCosts')}</span>
                    <span class="smf-meta-value font-mono-num">
                      ${formatNumber(domain.otherCostsTotal, { prefix: '$' })}
                    </span>
                  </div>
                  <div>
                    <span class="smf-meta-label">${t('costs.fields.totalCosts')}</span>
                    <span class="smf-meta-value font-mono-num text-primary">
                      ${formatNumber(domain.totalUsd, { prefix: '$' })}
                    </span>
                  </div>
                  <div>
                    <span class="smf-meta-label">${t('costs.fields.dateSent')}</span>
                    <span class="smf-meta-value tabular-nums">${formatDate(domain.dateSent)}</span>
                  </div>
                </div>
                <div class="mt-auto pt-2 border-top small text-muted">
                  ${domain.comment
                    ? html`<p class="mb-0 text-truncate" title="${domain.comment}">${domain.comment}</p>`
                    : ''}
                </div>
              `
            : ''}

          <!-- Upcoming Pending Actions -->
          ${isPending
            ? html`
                <div class="mt-auto pt-1">
                  ${canSubmit
                    ? html`
                        <button
                          type="button"
                          class="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
                          @click=${() => router.navigate(`/${this.mode}/${encodeURIComponent(p.id)}/submit`)}
                        >
                          <span>${t(`${this.mode}.submitAction`)}</span>
                          <i class="fa-solid fa-arrow-right"></i>
                        </button>
                      `
                    : html`
                        <div class="text-muted small d-flex align-items-center gap-2 py-2">
                          <i class="fa-solid fa-hourglass-half opacity-75"></i>
                          <span>${t(`${this.mode}.awaitingPrior`)}</span>
                        </div>
                      `}
                </div>
              `
            : ''}
        </div>
      </article>
    `;
  }
}

customElements.define('smf-period-card', SmfPeriodCard);
