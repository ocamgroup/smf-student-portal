import { LitElement, html } from 'lit';
import { store } from '../state/store.js';
import { historyService } from '../api/historyService.js';
import { t, formatDate, formatNumber } from '../i18n/index.js';

export class SmfHistoryPage extends LitElement {
  static properties = {
    periods: { type: Array, state: true },
    student: { type: Object, state: true },
    loaded: { type: Boolean, state: true },
    filterMode: { type: String, state: true }, // 'all' | 'completed' | 'upcoming'
    searchQuery: { type: String, state: true },
    language: { type: String, state: true },
    modalPeriod: { type: Object, state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.periods = [];
    this.student = null;
    this.loaded = false;
    this.filterMode = 'all';
    this.searchQuery = '';
    this.language = store.getState().language;
    this.modalPeriod = null;
    this._unsub = null;
    this._onDemoReset = () => this._fetchHistory();
    this._onKeyDown = (e) => {
      if (e.key === 'Escape' && this.modalPeriod) {
        this._closeCheckInModal();
      }
    };
  }

  connectedCallback() {
    super.connectedCallback();
    this._unsub = store.subscribe((state) => {
      this.language = state.language;
    });
    window.addEventListener('smf:demo-reset', this._onDemoReset);
    window.addEventListener('keydown', this._onKeyDown);
    this._fetchHistory();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._unsub) this._unsub();
    window.removeEventListener('smf:demo-reset', this._onDemoReset);
    window.removeEventListener('keydown', this._onKeyDown);
  }

  async _fetchHistory() {
    try {
      const data = await historyService.getAll();
      this.periods = data.periods || [];
      this.student = data.student || null;
      this.loaded = true;
    } catch {
      this.loaded = true;
    }
  }

  _formatCheckInMedium(medium) {
    if (!medium) return t('common.na');
    const known = {
      videoCall: t('history.mediums.videoCall'),
      email: t('history.mediums.email'),
      inPerson: t('history.mediums.inPerson'),
      phone: t('history.mediums.phone'),
    };
    return known[medium] || medium;
  }

  _renderDomainStatus(status) {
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
    return html`
      <span class="smf-status-tag smf-status-upcoming">
        <i class="fa-regular fa-hourglass"></i>
        ${t('status.pending')}
      </span>
    `;
  }

  _getFilteredPeriods() {
    const q = this.searchQuery.trim().toLowerCase();
    return this.periods.filter((p) => {
      const hasCompleted =
        p.grade?.status !== 'pending' ||
        p.costs?.status !== 'pending' ||
        p.checkIn?.status !== 'pending' ||
        p.payment?.status !== 'pending';
      const hasUpcoming =
        p.grade?.status === 'pending' ||
        p.costs?.status === 'pending' ||
        p.checkIn?.status === 'pending' ||
        p.payment?.status === 'pending';

      if (this.filterMode === 'completed' && !hasCompleted) return false;
      if (this.filterMode === 'upcoming' && !hasUpcoming) return false;

      if (q) {
        const hay = `${p.periodCode} ${p.startDate} ${p.endDate} ${formatDate(p.startDate)} ${formatDate(p.endDate)} ${p.periodNumber}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  _openCheckInModal(period) {
    this.modalPeriod = period;
  }

  _closeCheckInModal() {
    this.modalPeriod = null;
  }

  _renderCheckInModal() {
    const p = this.modalPeriod;
    if (!p) return '';
    const ci = p.checkIn || {};
    const docName = ci.document?.name || (typeof ci.document === 'string' ? ci.document : '');
    const interviewer = ci.interviewer || this.student?.representative || t('common.na');
    const dateTime = ci.date ? `${formatDate(ci.date)}${ci.time ? ` · ${ci.time}` : ''}` : t('common.na');
    const method = ci.medium ? this._formatCheckInMedium(ci.medium) : t('common.na');

    return html`
      <div
        class="smf-modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="smf-history-checkin-modal-title"
        @click=${(e) => {
          if (e.target === e.currentTarget) this._closeCheckInModal();
        }}
      >
        <div class="smf-modal-dialog">
          <div class="d-flex align-items-center justify-content-between gap-2 px-4 py-3 border-bottom bg-light bg-opacity-50">
            <div class="d-flex align-items-center gap-2 min-width-0">
              <span class="smf-app-section-icon">
                <i class="fa-solid fa-clipboard-check"></i>
              </span>
              <div>
                <h2 id="smf-history-checkin-modal-title" class="h6 fw-bold mb-0">
                  ${t('historyV2.checkInModalTitle')}
                </h2>
                <div class="text-muted small tabular-nums">
                  ${p.periodCode} · ${formatDate(p.startDate)} – ${formatDate(p.endDate)}
                </div>
              </div>
            </div>
            <button
              type="button"
              class="btn btn-sm btn-label-secondary px-2 py-1"
              aria-label="${t('historyV2.closeModal')}"
              @click=${this._closeCheckInModal}
            >
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>

          <div class="smf-modal-body p-4 d-flex flex-column gap-3">
            <div class="row g-3">
              <div class="col-12 col-sm-6">
                <label class="form-label">${t('historyV2.checkInInterviewer')}</label>
                <div class="smf-readonly-field">${interviewer}</div>
              </div>
              <div class="col-12 col-sm-6">
                <label class="form-label">${t('historyV2.checkInDateTime')}</label>
                <div class="smf-readonly-field tabular-nums">${dateTime}</div>
              </div>
              <div class="col-12 col-sm-6">
                <label class="form-label">${t('historyV2.checkInMethod')}</label>
                <div class="smf-readonly-field">${method}</div>
              </div>
              <div class="col-12 col-sm-6">
                <label class="form-label">${t('historyV2.checkInDocument')}</label>
                <div class="smf-readonly-field gap-2">
                  ${docName
                    ? html`
                        <i class="fa-regular fa-file-pdf text-primary flex-shrink-0"></i>
                        <span class="text-truncate" title="${docName}">${docName}</span>
                      `
                    : html`<span class="text-muted">${t('common.na')}</span>`}
                </div>
              </div>
              <div class="col-12">
                <label class="form-label">${t('historyV2.checkInCommentsLabel')}</label>
                <div class="smf-readonly-field smf-readonly-textarea">
                  ${ci.comments || t('historyV2.noComments')}
                </div>
              </div>
            </div>
          </div>

          <div class="d-flex justify-content-end px-4 py-3 border-top bg-light bg-opacity-50">
            <button type="button" class="btn btn-sm btn-label-secondary" @click=${this._closeCheckInModal}>
              ${t('historyV2.closeModal')}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  render() {
    const filtered = this._getFilteredPeriods();

    return html`
      <div class="d-flex flex-column gap-4">
        <!-- Header & Filters Card -->
        <section class="smf-card p-3 p-sm-4">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
            <div>
              <h1 class="h4 fw-bold mb-1 d-flex align-items-center gap-2">
                <i class="fa-regular fa-calendar-days text-primary"></i>
                <span>${t('history.pageTitle')}</span>
              </h1>
              <p class="text-muted small mb-0">${t('history.pageSubtitle')}</p>
            </div>
            <span class="text-muted small fw-semibold">
              <i class="fa-regular fa-eye me-1 text-primary"></i>
              ${t('history.readOnlyNote')}
            </span>
          </div>

          <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 pt-2 border-top">
            <div class="btn-group" role="group">
              <button
                type="button"
                class="btn btn-sm ${this.filterMode === 'all' ? 'btn-primary' : 'btn-outline-secondary'}"
                @click=${() => (this.filterMode = 'all')}
              >
                ${t('history.filterAll')}
              </button>
              <button
                type="button"
                class="btn btn-sm ${this.filterMode === 'completed' ? 'btn-primary' : 'btn-outline-secondary'}"
                @click=${() => (this.filterMode = 'completed')}
              >
                ${t('history.filterCompleted')}
              </button>
              <button
                type="button"
                class="btn btn-sm ${this.filterMode === 'upcoming' ? 'btn-primary' : 'btn-outline-secondary'}"
                @click=${() => (this.filterMode = 'upcoming')}
              >
                ${t('history.filterUpcoming')}
              </button>
            </div>

            <div class="position-relative" style="min-width: 240px; flex: 0 1 300px;">
              <i
                class="fa-solid fa-magnifying-glass text-muted position-absolute top-50 translate-middle-y"
                style="left: 12px; font-size: 0.82rem;"
              ></i>
              <input
                type="search"
                class="form-control form-control-sm"
                style="padding-left: 2.1rem; min-height: 36px;"
                placeholder="${t('history.searchPlaceholder')}"
                .value=${this.searchQuery}
                @input=${(e) => (this.searchQuery = e.target.value)}
              />
            </div>
          </div>
        </section>

        <!-- Read-only History Cards Grid (No HTML Tables) -->
        ${this.loaded && filtered.length === 0
          ? html`
              <div class="smf-card p-5 text-center text-muted">
                <i class="fa-regular fa-folder-open fs-2 mb-2 d-block text-primary opacity-75"></i>
                <p class="mb-0">${t('history.emptyResults')}</p>
              </div>
            `
          : html`
              <div class="row g-3 g-lg-4">
                ${filtered.map((p) => {
                  const g = p.grade || { status: 'pending' };
                  const c = p.costs || { status: 'pending' };
                  const ci = p.checkIn || { status: 'pending' };
                  const pay = p.payment || { status: 'pending' };
                  const gDone = g.status !== 'pending';
                  const cDone = c.status !== 'pending';
                  const ciDone = ci.status !== 'pending';
                  const payDone = pay.status !== 'pending';

                  return html`
                    <div class="col-12 col-lg-6">
                      <article class="smf-card h-100 p-3 p-sm-4 d-flex flex-column gap-3">
                        <!-- Period Top Info -->
                        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 pb-2 border-bottom">
                          <div>
                            <div class="text-muted small fw-semibold tabular-nums">
                              ${t('history.fields.periodNum')} ${p.periodNumber} · ${formatDate(p.startDate)} – ${formatDate(p.endDate)}
                            </div>
                            <h2 class="h5 fw-bold text-dark mb-0 mt-1">
                              ${p.periodCode}
                              <span class="text-muted fw-normal small ms-1">
                                · ${p.periodType} · ${p.paymentType}
                              </span>
                            </h2>
                          </div>
                        </div>

                        <!-- Grades Summary Section -->
                        <div class="p-3 rounded-3" style="background-color: #f8f9fb; border: 1px solid #ebedf3;">
                          <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
                            <span class="small fw-bold text-dark">
                              <i class="fa-regular fa-star text-primary me-2"></i>
                              ${t('history.sections.grades')}
                            </span>
                            ${this._renderDomainStatus(g.status)}
                          </div>
                          <div class="row g-2 small">
                            <div class="col-6 col-sm-3">
                              <span class="smf-meta-label">${t('history.fields.date')}</span>
                              <span class="smf-meta-value tabular-nums">
                                ${gDone ? formatDate(g.dateSent) : t('common.na')}
                              </span>
                            </div>
                            <div class="col-6 col-sm-3">
                              <span class="smf-meta-label">${t('history.fields.avgGrades')}</span>
                              <span class="smf-meta-value font-mono-num">
                                ${gDone ? formatNumber(g.avgGrades) : t('common.na')}
                              </span>
                            </div>
                            <div class="col-6 col-sm-3">
                              <span class="smf-meta-label">${t('history.fields.stGrade')}</span>
                              <span class="smf-meta-value font-mono-num">
                                ${gDone ? formatNumber(g.stGrade) : t('common.na')}
                              </span>
                            </div>
                            <div class="col-6 col-sm-3">
                              <span class="smf-meta-label">${t('history.fields.percentMmp')}</span>
                              <span class="smf-meta-value font-mono-num text-primary">
                                ${gDone
                                  ? formatNumber(g.percentMmp, { minDecimals: 0, maxDecimals: 2, suffix: '%' })
                                  : t('common.na')}
                              </span>
                            </div>
                          </div>
                        </div>

                        <!-- Education Costs Summary Section -->
                        <div class="p-3 rounded-3" style="background-color: #f8f9fb; border: 1px solid #ebedf3;">
                          <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
                            <span class="small fw-bold text-dark">
                              <i class="fa-solid fa-dollar-sign text-primary me-2"></i>
                              ${t('history.sections.educationCosts')}
                            </span>
                            ${this._renderDomainStatus(c.status)}
                          </div>
                          <div class="row g-2 small">
                            <div class="col-6 col-sm-3">
                              <span class="smf-meta-label">${t('history.fields.date')}</span>
                              <span class="smf-meta-value tabular-nums">
                                ${cDone ? formatDate(c.dateSent) : t('common.na')}
                              </span>
                            </div>
                            <div class="col-6 col-sm-3">
                              <span class="smf-meta-label">${t('history.fields.cost')}</span>
                              <span class="smf-meta-value font-mono-num">
                                ${cDone ? formatNumber(c.schoolCostTotal, { prefix: '$' }) : t('common.na')}
                              </span>
                            </div>
                            <div class="col-6 col-sm-3">
                              <span class="smf-meta-label">${t('history.fields.others')}</span>
                              <span class="smf-meta-value font-mono-num">
                                ${cDone ? formatNumber(c.otherCostsTotal, { prefix: '$' }) : t('common.na')}
                              </span>
                            </div>
                            <div class="col-6 col-sm-3">
                              <span class="smf-meta-label">${t('history.fields.total')}</span>
                              <span class="smf-meta-value font-mono-num text-primary">
                                ${cDone ? formatNumber(c.totalUsd, { prefix: '$' }) : t('common.na')}
                              </span>
                            </div>
                          </div>
                        </div>

                        <!-- Check-In Summary Section -->
                        <div class="p-3 rounded-3" style="background-color: #f8f9fb; border: 1px solid #ebedf3;">
                          <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
                            <span class="small fw-bold text-dark">
                              <i class="fa-solid fa-clipboard-check text-primary me-2"></i>
                              ${t('history.sections.checkIn')}
                            </span>
                            ${this._renderDomainStatus(ci.status)}
                          </div>
                          <div class="row g-2 small">
                            <div class="${ci.status === 'completed' ? 'col-6 col-sm-3' : 'col-6 col-sm-4'}">
                              <span class="smf-meta-label">${t('history.fields.date')}</span>
                              <span class="smf-meta-value tabular-nums">
                                ${ciDone && ci.date ? formatDate(ci.date) : t('common.na')}
                              </span>
                            </div>
                            <div class="${ci.status === 'completed' ? 'col-6 col-sm-3' : 'col-6 col-sm-4'}">
                              <span class="smf-meta-label">${t('history.fields.uploadDate')}</span>
                              <span class="smf-meta-value tabular-nums">
                                ${ciDone && ci.uploadDate ? formatDate(ci.uploadDate) : t('common.na')}
                              </span>
                            </div>
                            <div class="${ci.status === 'completed' ? 'col-6 col-sm-3' : 'col-12 col-sm-4'}">
                              <span class="smf-meta-label">${t('history.fields.medium')}</span>
                              <span class="smf-meta-value">
                                ${ciDone && ci.medium ? this._formatCheckInMedium(ci.medium) : t('common.na')}
                              </span>
                            </div>
                            ${ci.status === 'completed'
                              ? html`
                                  <div class="col-6 col-sm-3">
                                    <span class="smf-meta-label">${t('historyV2.checkInComments')}</span>
                                    <button
                                      type="button"
                                      class="btn btn-sm btn-label-primary py-1 px-2 d-inline-flex align-items-center gap-1 mt-1"
                                      style="font-size: 0.72rem;"
                                      @click=${() => this._openCheckInModal(p)}
                                    >
                                      <i class="fa-regular fa-comment-dots"></i>
                                      <span>${t('historyV2.viewComments')}</span>
                                    </button>
                                  </div>
                                `
                              : ''}
                          </div>
                        </div>

                        <!-- Payment Summary Section -->
                        <div class="p-3 rounded-3" style="background-color: #f8f9fb; border: 1px solid #ebedf3;">
                          <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
                            <span class="small fw-bold text-dark">
                              <i class="fa-solid fa-money-check-dollar text-primary me-2"></i>
                              ${t('history.sections.payment')}
                            </span>
                            ${this._renderDomainStatus(pay.status)}
                          </div>
                          <div class="row g-2 small">
                            <div class="col-6 col-sm-3">
                              <span class="smf-meta-label">${t('history.fields.date')}</span>
                              <span class="smf-meta-value tabular-nums">
                                ${payDone && pay.date ? formatDate(pay.date) : t('common.na')}
                              </span>
                            </div>
                            <div class="col-6 col-sm-3">
                              <span class="smf-meta-label">${t('history.fields.uploadDate')}</span>
                              <span class="smf-meta-value tabular-nums">
                                ${payDone && pay.uploadDate ? formatDate(pay.uploadDate) : t('common.na')}
                              </span>
                            </div>
                            <div class="col-6 col-sm-3">
                              <span class="smf-meta-label">${t('history.fields.scheduled')}</span>
                              <span class="smf-meta-value tabular-nums">
                                ${pay.scheduled ? formatDate(pay.scheduled) : t('common.na')}
                              </span>
                            </div>
                            <div class="col-6 col-sm-3">
                              <span class="smf-meta-label">${t('history.fields.payoutUsd')}</span>
                              <span class="smf-meta-value font-mono-num text-primary">
                                ${payDone ? formatNumber(pay.payoutUsd, { prefix: '$' }) : t('common.na')}
                              </span>
                            </div>
                          </div>
                        </div>

                        <!-- MMP & Disbursement Summary -->
                        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 pt-1 small">
                          <div>
                            <span class="text-muted">${t('history.fields.mmp')}:</span>
                            <span class="font-mono-num fw-semibold text-dark ms-1">
                              ${formatNumber(p.mmpPerPeriod, { prefix: '$' })}
                            </span>
                          </div>
                          <div>
                            <span class="text-muted">${t('history.fields.scholarshipAmount')}:</span>
                            <span class="font-mono-num fw-bold text-dark ms-1">
                              ${gDone ? formatNumber(g.scholarshipAmount, { prefix: '$' }) : t('common.na')}
                            </span>
                          </div>
                        </div>
                      </article>
                    </div>
                  `;
                })}
              </div>
            `}
      </div>

      ${this._renderCheckInModal()}
    `;
  }
}

customElements.define('smf-history-page', SmfHistoryPage);
