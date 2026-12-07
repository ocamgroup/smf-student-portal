import { LitElement, html } from 'lit';
import { store } from '../state/store.js';
import { historyService } from '../api/historyService.js';
import { t, formatDate, formatNumber } from '../i18n/index.js';

export class SmfHistoryV2Page extends LitElement {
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

  _getPeriodOverallStatus(period) {
    const statuses = [
      period.grade?.status || 'pending',
      period.costs?.status || 'pending',
      period.checkIn?.status || 'pending',
      period.payment?.status || 'pending',
    ];
    if (statuses.every((s) => s === 'completed')) {
      return 'completed';
    }
    if (statuses.some((s) => s === 'in_review' || s === 'completed')) {
      return 'in_review';
    }
    return 'pending';
  }

  _renderStatusTag(status) {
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

  _getNodeClass(status) {
    if (status === 'completed') return 'is-completed';
    if (status === 'in_review') return 'is-in-review';
    return 'is-pending';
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
        aria-labelledby="smf-checkin-modal-title"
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
                <h2 id="smf-checkin-modal-title" class="h6 fw-bold mb-0">${t('historyV2.checkInModalTitle')}</h2>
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

  _renderStageCard({ icon, title, status, rows, highlightLast = false }) {
    const isPending = status === 'pending';
    const boxClass =
      status === 'completed'
        ? 'is-done'
        : status === 'in_review'
        ? 'is-in-review'
        : 'is-pending';

    return html`
      <div class="col-12 col-sm-6 col-xl-3">
        <div class="smf-stage-box ${boxClass}">
          <div class="smf-stage-box-header">
            <span class="small fw-bold text-dark d-inline-flex align-items-center gap-2">
              <i class="${icon} text-primary"></i>
              <span>${title}</span>
            </span>
            ${this._renderStatusTag(status)}
          </div>

          ${!isPending
            ? html`
                <div class="smf-stage-kv-list">
                  ${rows.map(
                    (row, idx) => html`
                      <div
                        class="smf-stage-kv-row ${row.alignCenter ? 'align-items-center' : ''} ${highlightLast &&
                        idx === rows.length - 1
                          ? 'pt-1 mt-1 border-top'
                          : ''}"
                      >
                        <span class="smf-stage-kv-label">${row.label}</span>
                        <span
                          class="smf-stage-kv-value ${row.mono ? 'font-mono-num' : 'tabular-nums'} ${row.accent
                            ? 'text-primary'
                            : ''}"
                        >
                          ${row.value}
                        </span>
                      </div>
                    `
                  )}
                </div>
              `
            : html`<div class="smf-stage-empty-body" aria-hidden="true"></div>`}
        </div>
      </div>
    `;
  }

  render() {
    const filtered = this._getFilteredPeriods();
    const totalPeriods = this.periods.length || 8;

    return html`
      <div class="d-flex flex-column gap-4">
        <!-- Header & Filters Card -->
        <section class="smf-card p-3 p-sm-4">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
            <div>
              <h1 class="h4 fw-bold mb-1 d-flex align-items-center gap-2">
                <i class="fa-solid fa-timeline text-primary"></i>
                <span>${t('historyV2.pageTitle')}</span>
              </h1>
              <p class="text-muted small mb-0">${t('historyV2.pageSubtitle')}</p>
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

        <!-- Timeline View -->
        ${!this.loaded
          ? html`
              <div class="smf-card p-5 text-center text-muted">
                <i class="fa-solid fa-spinner fa-spin text-primary fs-4 mb-2 d-block"></i>
                <span class="small">${t('common.loading')}</span>
              </div>
            `
          : filtered.length === 0
          ? html`
              <div class="smf-card p-5 text-center text-muted">
                <i class="fa-regular fa-folder-open fs-2 mb-2 d-block text-primary opacity-75"></i>
                <p class="mb-0">${t('history.emptyResults')}</p>
              </div>
            `
          : html`
              <div class="smf-timeline">
                ${filtered.map((p) => {
                  const g = p.grade || { status: 'pending' };
                  const c = p.costs || { status: 'pending' };
                  const ci = p.checkIn || { status: 'pending' };
                  const pay = p.payment || { status: 'pending' };

                  const gDone = g.status !== 'pending';
                  const cDone = c.status !== 'pending';
                  const ciDone = ci.status !== 'pending';
                  const payDone = pay.status !== 'pending';

                  const overallStatus = this._getPeriodOverallStatus(p);

                  return html`
                    <div class="smf-timeline-item">
                      <!-- Timeline Node Rail -->
                      <div class="smf-timeline-rail" aria-hidden="true">
                        <span class="smf-timeline-node ${this._getNodeClass(overallStatus)} tabular-nums">
                          ${p.periodCode}
                        </span>
                      </div>

                      <!-- Central Period Box -->
                      <article
                        class="smf-card smf-timeline-card smf-timeline-period-card ${overallStatus === 'pending'
                          ? 'is-pending'
                          : ''} p-3 p-sm-4 d-flex flex-column gap-3"
                      >
                        <!-- Period Header Info + Overall Period Status -->
                        <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 pb-3 border-bottom">
                          <div class="row g-3 flex-grow-1">
                            <div class="col-6 col-sm-4 col-lg-2">
                              <span class="smf-meta-label text-uppercase">${t('historyV2.periodName')}</span>
                              <span class="smf-meta-value text-primary fw-bold">${p.periodCode}</span>
                            </div>
                            <div class="col-6 col-sm-4 col-lg-2">
                              <span class="smf-meta-label text-uppercase">${t('history.fields.periodNum')}</span>
                              <span class="smf-meta-value tabular-nums">${p.periodNumber}/${totalPeriods}</span>
                            </div>
                            <div class="col-6 col-sm-4 col-lg-2">
                              <span class="smf-meta-label text-uppercase">${t('history.fields.periodType')}</span>
                              <span class="smf-meta-value">${p.periodType}</span>
                            </div>
                            <div class="col-6 col-sm-6 col-lg-3">
                              <span class="smf-meta-label text-uppercase">${t('historyV2.dates')}</span>
                              <span class="smf-meta-value tabular-nums">
                                ${formatDate(p.startDate)} - ${formatDate(p.endDate)}
                              </span>
                            </div>
                            <div class="col-6 col-sm-6 col-lg-3">
                              <span class="smf-meta-label text-uppercase">${t('history.fields.paymentType')}</span>
                              <span class="smf-meta-value">${p.paymentType}</span>
                            </div>
                          </div>
                          <div class="flex-shrink-0">
                            ${this._renderStatusTag(overallStatus)}
                          </div>
                        </div>

                        <!-- 4 Stage Boxes: Grade, Costs, Check-In, Payment -->
                        <div class="row g-3">
                          ${this._renderStageCard({
                            icon: 'fa-solid fa-graduation-cap',
                            title: t('historyV2.stageGrade'),
                            status: g.status || 'pending',
                            rows: gDone
                              ? [
                                  { label: t('history.fields.date'), value: formatDate(g.dateSent) },
                                  {
                                    label: t('history.fields.avgGrades'),
                                    value: formatNumber(g.avgGrades),
                                    mono: true,
                                  },
                                  {
                                    label: t('history.fields.stGrade'),
                                    value: formatNumber(g.stGrade),
                                    mono: true,
                                  },
                                  {
                                    label: t('history.fields.percentMmp'),
                                    value: formatNumber(g.percentMmp, { decimals: 2, suffix: '%' }),
                                    mono: true,
                                    accent: true,
                                  },
                                ]
                              : [],
                          })}

                          ${this._renderStageCard({
                            icon: 'fa-solid fa-file-invoice-dollar',
                            title: t('historyV2.stageCosts'),
                            status: c.status || 'pending',
                            highlightLast: true,
                            rows: cDone
                              ? [
                                  { label: t('history.fields.date'), value: formatDate(c.dateSent) },
                                  {
                                    label: t('history.fields.cost'),
                                    value: formatNumber(c.schoolCostTotal, { prefix: '$' }),
                                    mono: true,
                                  },
                                  {
                                    label: t('history.fields.others'),
                                    value: formatNumber(c.otherCostsTotal, { prefix: '$' }),
                                    mono: true,
                                  },
                                  {
                                    label: t('history.fields.total'),
                                    value: formatNumber(c.totalUsd, { prefix: '$' }),
                                    mono: true,
                                    accent: true,
                                  },
                                ]
                              : [],
                          })}

                          ${this._renderStageCard({
                            icon: 'fa-solid fa-clipboard-check',
                            title: t('historyV2.stageCheckIn'),
                            status: ci.status || 'pending',
                            rows: ciDone
                              ? [
                                  { label: t('history.fields.date'), value: formatDate(ci.date) },
                                  { label: t('history.fields.uploadDate'), value: formatDate(ci.uploadDate) },
                                  {
                                    label: t('history.fields.medium'),
                                    value: ci.medium ? this._formatCheckInMedium(ci.medium) : t('common.na'),
                                  },
                                  ...(ci.status === 'completed'
                                    ? [
                                        {
                                          label: t('historyV2.checkInComments'),
                                          alignCenter: true,
                                          value: html`
                                            <button
                                              type="button"
                                              class="btn btn-sm btn-label-primary py-1 px-2 d-inline-flex align-items-center gap-1"
                                              style="font-size: 0.72rem;"
                                              @click=${() => this._openCheckInModal(p)}
                                            >
                                              <i class="fa-regular fa-comment-dots"></i>
                                              <span>${t('historyV2.viewComments')}</span>
                                            </button>
                                          `,
                                        },
                                      ]
                                    : []),
                                ]
                              : [],
                          })}

                          ${this._renderStageCard({
                            icon: 'fa-solid fa-wallet',
                            title: t('historyV2.stagePayment'),
                            status: pay.status || 'pending',
                            highlightLast: true,
                            rows: payDone
                              ? [
                                  { label: t('history.fields.date'), value: formatDate(pay.date) },
                                  { label: t('history.fields.uploadDate'), value: formatDate(pay.uploadDate) },
                                  { label: t('history.fields.scheduled'), value: formatDate(pay.scheduled) },
                                  {
                                    label: t('history.fields.payoutUsd'),
                                    value: formatNumber(pay.payoutUsd, { prefix: '$' }),
                                    mono: true,
                                    accent: true,
                                  },
                                ]
                              : [],
                          })}
                        </div>

                        <!-- Period Financial & MMP Summary Bar -->
                        <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 pt-2 border-top small">
                          <div class="d-flex flex-wrap align-items-center gap-4">
                            <div>
                              <span class="text-muted">${t('historyV2.mmpPerPeriod')}:</span>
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

                          <div class="d-flex flex-wrap align-items-center gap-4">
                            <div>
                              <span class="text-muted">${t('history.fields.total')}:</span>
                              <span class="font-mono-num fw-semibold text-dark ms-1">
                                ${cDone ? formatNumber(c.totalUsd, { prefix: '$' }) : t('common.na')}
                              </span>
                            </div>
                            <div>
                              <span class="text-muted">${t('history.fields.payoutUsd')}:</span>
                              <span class="font-mono-num fw-bold text-primary ms-1">
                                ${payDone ? formatNumber(pay.payoutUsd, { prefix: '$' }) : t('common.na')}
                              </span>
                            </div>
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

customElements.define('smf-history-v2-page', SmfHistoryV2Page);
