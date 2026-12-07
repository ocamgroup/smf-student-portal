import { LitElement, html } from 'lit';
import { store } from '../state/store.js';
import { gradesService } from '../api/gradesService.js';
import { costsService } from '../api/costsService.js';
import { historyService } from '../api/historyService.js';
import { profileService } from '../api/profileService.js';
import { router } from '../router/router.js';
import { t, formatDate, formatNumber } from '../i18n/index.js';

export class SmfHomePage extends LitElement {
  static properties = {
    gradePeriods: { type: Array, state: true },
    costPeriods: { type: Array, state: true },
    historyPeriods: { type: Array, state: true },
    student: { type: Object, state: true },
    profile: { type: Object, state: true },
    loaded: { type: Boolean, state: true },
    language: { type: String, state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.gradePeriods = [];
    this.costPeriods = [];
    this.historyPeriods = [];
    this.student = null;
    this.profile = null;
    this.loaded = false;
    this.language = store.getState().language;
    this._unsub = null;
    this._onDemoReset = () => this._fetchOverview();
  }

  connectedCallback() {
    super.connectedCallback();
    this._unsub = store.subscribe((state) => {
      this.language = state.language;
    });
    window.addEventListener('smf:demo-reset', this._onDemoReset);
    this._fetchOverview();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._unsub) this._unsub();
    window.removeEventListener('smf:demo-reset', this._onDemoReset);
  }

  async _fetchOverview() {
    try {
      const [gradesData, costsData, historyData, profileData] = await Promise.all([
        gradesService.getPeriods(),
        costsService.getPeriods(),
        historyService.getAll(),
        profileService.getProfile(),
      ]);
      this.gradePeriods = gradesData.periods || [];
      this.costPeriods = costsData.periods || [];
      this.historyPeriods = historyData.periods || [];
      this.student = gradesData.student || costsData.student || historyData.student || null;
      this.profile = profileData.profile || null;
      this.loaded = true;
    } catch {
      this.loaded = true;
    }
  }

  render() {
    const totalPeriods = this.gradePeriods.length || this.costPeriods.length;

    const gradesCompletedCount = this.gradePeriods.filter(
      (p) => p.grade?.status && p.grade.status !== 'pending'
    ).length;
    const firstPendingGrade = this.gradePeriods.find(
      (p) => p.grade?.status === 'pending' && p.isFirstPending
    );

    const costsCompletedCount = this.costPeriods.filter(
      (p) => p.costs?.status && p.costs.status !== 'pending'
    ).length;
    const firstPendingCost = this.costPeriods.find(
      (p) => p.costs?.status === 'pending' && p.isFirstPending
    );

    const totalCostsReported = this.costPeriods.reduce(
      (sum, p) => sum + (p.costs?.status !== 'pending' ? Number(p.costs?.totalUsd || 0) : 0),
      0
    );

    const submittedGrades = [...this.gradePeriods]
      .sort((a, b) => a.periodNumber - b.periodNumber)
      .filter((p) => p.grade?.status && p.grade.status !== 'pending' && p.grade.avgGrades !== undefined);
    const latestGradePeriod = submittedGrades[submittedGrades.length - 1] || null;

    const submittedCosts = [...this.costPeriods]
      .sort((a, b) => a.periodNumber - b.periodNumber)
      .filter((p) => p.costs?.status && p.costs.status !== 'pending');
    const latestCostPeriod = submittedCosts[submittedCosts.length - 1] || null;

    const sortedHistory = [...(this.historyPeriods.length ? this.historyPeriods : this.gradePeriods)].sort(
      (a, b) => a.periodNumber - b.periodNumber
    );
    const checkInsCompletedCount = sortedHistory.filter(
      (p) => p.checkIn?.status && p.checkIn.status !== 'pending'
    ).length;
    const firstPendingCheckIn = sortedHistory.find((p) => (p.checkIn?.status || 'pending') === 'pending') || null;

    const paymentsCompletedCount = sortedHistory.filter(
      (p) => p.payment?.status && p.payment.status !== 'pending'
    ).length;
    const firstPendingPayment = sortedHistory.find((p) => (p.payment?.status || 'pending') === 'pending') || null;

    const totalScholarshipPaid = sortedHistory.reduce(
      (sum, p) => sum + (p.payment?.status && p.payment.status !== 'pending' ? Number(p.payment?.payoutUsd || 0) : 0),
      0
    );
    const totalProgramMmp =
      sortedHistory.reduce((sum, p) => sum + Number(p.mmpPerPeriod || 0), 0) ||
      totalPeriods * Number(this.student?.mmpPerPeriod || 25000);

    const completedPayments = sortedHistory.filter(
      (p) => p.payment?.status && p.payment.status !== 'pending'
    );
    const latestPaymentPeriod = completedPayments[completedPayments.length - 1] || null;

    const student = this.student || store.getState().user;
    const header = this.profile?.header || {};
    const campaign = header.campaign || student?.campaign || 'SMF USA U';
    const representative = header.representative || student?.representative || t('common.na');
    const schoolName = header.school || student?.institution || t('common.na');
    const program = student?.program || this.profile?.academicPlan?.degreeMajor || t('common.na');
    const country = header.country || student?.country || t('common.na');
    const level = header.level || student?.level || t('common.na');

    return html`
      <div class="d-flex flex-column gap-4">
        <!-- Welcome & Main Stats Overview Card -->
        <section class="smf-card p-3 p-sm-4">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div>
              <h1 class="h4 fw-bold mb-1 d-flex align-items-center gap-2">
                <i class="fa-solid fa-house text-primary"></i>
                <span>${t('home.pageTitle', { name: student?.name || 'Anya Berry' })}</span>
              </h1>
              <p class="text-muted mb-0 small">${t('home.pageSubtitle')}</p>
            </div>
            ${student
              ? html`
                  <div class="text-sm-end small">
                    <div class="fw-semibold text-dark">${student.institution}</div>
                    <div class="text-muted">
                      ${student.program || ''} · ${student.periodType || 'Semestral'} · ${student.paymentType || 'Prepaid'}
                    </div>
                  </div>
                `
              : ''}
          </div>

          <!-- Main Stats Strip -->
          <div class="row g-3 mt-2">
            <div class="col-6 col-md-4 col-lg-4 col-xl-3">
              <div class="p-3 rounded-3 border bg-light bg-opacity-50 h-100">
                <div class="text-muted small fw-semibold">${t('home.stats.totalPeriods')}</div>
                <div class="h4 fw-bold mb-0 mt-1 tabular-nums">${totalPeriods}</div>
                <div class="text-muted mt-1" style="font-size: 0.75rem;">
                  ${t('home.stats.semestralPlan')}
                </div>
              </div>
            </div>

            <div class="col-6 col-md-4 col-lg-4 col-xl-3">
              <div class="p-3 rounded-3 border bg-light bg-opacity-50 h-100">
                <div class="text-muted small fw-semibold">${t('home.stats.gradesProgress')}</div>
                <div class="h4 fw-bold mb-0 mt-1 text-primary tabular-nums">
                  ${gradesCompletedCount} / ${totalPeriods}
                </div>
                <div class="text-muted mt-1" style="font-size: 0.75rem;">
                  ${firstPendingGrade
                    ? `${t('home.stats.next')}: ${firstPendingGrade.periodCode}`
                    : t('home.stats.allSubmitted')}
                </div>
              </div>
            </div>

            <div class="col-6 col-md-4 col-lg-4 col-xl-3">
              <div class="p-3 rounded-3 border bg-light bg-opacity-50 h-100">
                <div class="text-muted small fw-semibold">${t('home.stats.costsProgress')}</div>
                <div class="h4 fw-bold mb-0 mt-1 text-primary tabular-nums">
                  ${costsCompletedCount} / ${totalPeriods}
                </div>
                <div class="text-muted mt-1" style="font-size: 0.75rem;">
                  ${firstPendingCost
                    ? `${t('home.stats.next')}: ${firstPendingCost.periodCode}`
                    : t('home.stats.allSubmitted')}
                </div>
              </div>
            </div>

            <div class="col-6 col-md-6 col-lg-3 col-xl-3">
              <div class="p-3 rounded-3 border bg-light bg-opacity-50 h-100">
                <div class="text-muted small fw-semibold">${t('home.stats.checkInsProgress')}</div>
                <div class="h4 fw-bold mb-0 mt-1 text-primary tabular-nums">
                  ${checkInsCompletedCount} / ${totalPeriods}
                </div>
                <div class="text-muted mt-1" style="font-size: 0.75rem;">
                  ${firstPendingCheckIn
                    ? `${t('home.stats.next')}: ${firstPendingCheckIn.periodCode}`
                    : t('home.stats.allProcessed')}
                </div>
              </div>
            </div>

            <div class="col-6 col-md-6 col-lg-3 col-xl-4">
              <div class="p-3 rounded-3 border bg-light bg-opacity-50 h-100">
                <div class="text-muted small fw-semibold">${t('home.stats.paymentsProgress')}</div>
                <div class="h4 fw-bold mb-0 mt-1 text-primary tabular-nums">
                  ${paymentsCompletedCount} / ${totalPeriods}
                </div>
                <div class="text-muted mt-1" style="font-size: 0.75rem;">
                  ${firstPendingPayment
                    ? `${t('home.stats.next')}: ${firstPendingPayment.periodCode}`
                    : t('home.stats.allProcessed')}
                </div>
              </div>
            </div>

            <div class="col-6 col-md-6 col-lg-3 col-xl-4">
              <div class="p-3 rounded-3 border bg-light bg-opacity-50 h-100">
                <div class="text-muted small fw-semibold">${t('home.stats.reportedCosts')}</div>
                <div class="h4 fw-bold mb-0 mt-1 font-mono-num">
                  ${formatNumber(totalCostsReported, { prefix: '$' })}
                </div>
                <div class="text-muted mt-1 font-mono-num" style="font-size: 0.75rem;">
                  ${t('grades.kpiMaxMmp')}: ${formatNumber(student?.mmpPerPeriod || 25000, { prefix: '$' })}
                </div>
              </div>
            </div>

            <div class="col-12 col-md-6 col-lg-3 col-xl-4">
              <div class="p-3 rounded-3 border bg-light bg-opacity-50 h-100">
                <div class="text-muted small fw-semibold">${t('home.stats.scholarshipPaid')}</div>
                <div class="h4 fw-bold mb-0 mt-1 text-success font-mono-num">
                  ${formatNumber(totalScholarshipPaid, { prefix: '$' })}
                </div>
                <div class="text-muted mt-1 font-mono-num" style="font-size: 0.75rem;">
                  ${t('home.stats.totalMmp')}: ${formatNumber(totalProgramMmp, { prefix: '$' })}
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Single Row with 2 Card Slots: First Upcoming Grade & First Upcoming Cost -->
        <section>
          <div class="row g-3 g-lg-4 align-items-stretch">
            <!-- Slot 1: First Upcoming Grade Period -->
            <div class="col-12 col-lg-6 d-flex flex-column">
              <div class="d-flex align-items-center justify-content-between gap-2 mb-3">
                <h2 class="h6 fw-bold mb-0 d-flex align-items-center gap-2">
                  <i class="fa-regular fa-star text-primary"></i>
                  <span>${t('home.nextGradeTitle')}</span>
                </h2>
                <a
                  href="/grades"
                  class="small fw-semibold text-decoration-none"
                  @click=${(e) => {
                    e.preventDefault();
                    router.navigate('/grades');
                  }}
                >
                  ${t('home.viewAllGrades')}
                  <i class="fa-solid fa-chevron-right ms-1" style="font-size: 0.7rem;"></i>
                </a>
              </div>

              ${!this.loaded
                ? html`
                    <div class="smf-card p-5 text-center text-muted flex-grow-1 d-flex flex-column justify-content-center">
                      <i class="fa-solid fa-spinner fa-spin text-primary fs-4 mb-2"></i>
                      <span class="small">${t('common.loading')}</span>
                    </div>
                  `
                : firstPendingGrade
                ? html`
                    <smf-period-card
                      class="d-block flex-grow-1"
                      .period=${firstPendingGrade}
                      mode="grades"
                    ></smf-period-card>
                  `
                : html`
                    <div
                      class="smf-card p-4 p-sm-5 text-center flex-grow-1 d-flex flex-column align-items-center justify-content-center"
                    >
                      <span
                        class="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                        style="width: 52px; height: 52px; background-color: #e8fadf; color: #2f855a;"
                      >
                        <i class="fa-solid fa-circle-check fs-4"></i>
                      </span>
                      <h3 class="h6 fw-bold text-dark mb-1">${t('home.noPendingGradesTitle')}</h3>
                      <p class="text-muted small mb-3">${t('home.noPendingGradesBody')}</p>
                      <button
                        type="button"
                        class="btn btn-sm btn-label-primary"
                        @click=${() => router.navigate('/grades')}
                      >
                        ${t('home.viewAllGrades')}
                      </button>
                    </div>
                  `}
            </div>

            <!-- Slot 2: First Upcoming Cost Period -->
            <div class="col-12 col-lg-6 d-flex flex-column">
              <div class="d-flex align-items-center justify-content-between gap-2 mb-3">
                <h2 class="h6 fw-bold mb-0 d-flex align-items-center gap-2">
                  <i class="fa-solid fa-dollar-sign text-primary"></i>
                  <span>${t('home.nextCostTitle')}</span>
                </h2>
                <a
                  href="/costs"
                  class="small fw-semibold text-decoration-none"
                  @click=${(e) => {
                    e.preventDefault();
                    router.navigate('/costs');
                  }}
                >
                  ${t('home.viewAllCosts')}
                  <i class="fa-solid fa-chevron-right ms-1" style="font-size: 0.7rem;"></i>
                </a>
              </div>

              ${!this.loaded
                ? html`
                    <div class="smf-card p-5 text-center text-muted flex-grow-1 d-flex flex-column justify-content-center">
                      <i class="fa-solid fa-spinner fa-spin text-primary fs-4 mb-2"></i>
                      <span class="small">${t('common.loading')}</span>
                    </div>
                  `
                : firstPendingCost
                ? html`
                    <smf-period-card
                      class="d-block flex-grow-1"
                      .period=${firstPendingCost}
                      mode="costs"
                    ></smf-period-card>
                  `
                : html`
                    <div
                      class="smf-card p-4 p-sm-5 text-center flex-grow-1 d-flex flex-column align-items-center justify-content-center"
                    >
                      <span
                        class="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                        style="width: 52px; height: 52px; background-color: #e8fadf; color: #2f855a;"
                      >
                        <i class="fa-solid fa-circle-check fs-4"></i>
                      </span>
                      <h3 class="h6 fw-bold text-dark mb-1">${t('home.noPendingCostsTitle')}</h3>
                      <p class="text-muted small mb-3">${t('home.noPendingCostsBody')}</p>
                      <button
                        type="button"
                        class="btn btn-sm btn-label-primary"
                        @click=${() => router.navigate('/costs')}
                      >
                        ${t('home.viewAllCosts')}
                      </button>
                    </div>
                  `}
            </div>
          </div>
        </section>

        <!-- Single Row with 2 Card Slots: First Pending Check-In & First Pending Payment -->
        <section>
          <div class="row g-3 g-lg-4 align-items-stretch">
            <!-- Slot 3: First Pending Check-In -->
            <div class="col-12 col-lg-6 d-flex flex-column">
              <div class="d-flex align-items-center justify-content-between gap-2 mb-3">
                <h2 class="h6 fw-bold mb-0 d-flex align-items-center gap-2">
                  <i class="fa-solid fa-clipboard-check text-primary"></i>
                  <span>${t('home.nextCheckInTitle')}</span>
                </h2>
                <a
                  href="/history-v2"
                  class="small fw-semibold text-decoration-none"
                  @click=${(e) => {
                    e.preventDefault();
                    router.navigate('/history-v2');
                  }}
                >
                  ${t('home.viewHistory')}
                  <i class="fa-solid fa-chevron-right ms-1" style="font-size: 0.7rem;"></i>
                </a>
              </div>

              ${!this.loaded
                ? html`
                    <div class="smf-card p-5 text-center text-muted flex-grow-1 d-flex flex-column justify-content-center">
                      <i class="fa-solid fa-spinner fa-spin text-primary fs-4 mb-2"></i>
                      <span class="small">${t('common.loading')}</span>
                    </div>
                  `
                : firstPendingCheckIn
                ? html`
                    <article class="smf-card h-100 d-flex flex-column flex-grow-1">
                      <div class="p-3 p-sm-4 d-flex flex-column flex-grow-1">
                        <div class="d-flex align-items-start justify-content-between gap-2 mb-3">
                          <div>
                            <div class="text-muted small fw-semibold tabular-nums">
                              #${firstPendingCheckIn.periodNumber} · ${formatDate(firstPendingCheckIn.startDate)} – ${formatDate(firstPendingCheckIn.endDate)}
                            </div>
                            <h3 class="h5 mb-0 fw-bold text-dark mt-1">${firstPendingCheckIn.periodCode}</h3>
                          </div>
                          <span class="smf-status-tag smf-status-next">
                            <i class="fa-regular fa-clock"></i>
                            ${t('status.nextPending')}
                          </span>
                        </div>

                        <div class="smf-meta-grid py-3 border-top border-bottom mb-3">
                          <div>
                            <span class="smf-meta-label">${t('home.pendingFields.date')}</span>
                            <span class="smf-meta-value tabular-nums">
                              ${formatDate(firstPendingCheckIn.checkIn?.date || firstPendingCheckIn.endDate)}
                            </span>
                          </div>
                          <div>
                            <span class="smf-meta-label">${t('home.pendingFields.daysPending')}</span>
                            <span class="smf-meta-value font-mono-num">
                              ${formatNumber(firstPendingCheckIn.checkIn?.daysPending ?? 0, { decimals: 0 })}
                            </span>
                          </div>
                          <div>
                            <span class="smf-meta-label">${t('home.pendingFields.representative')}</span>
                            <span class="smf-meta-value">${representative}</span>
                          </div>
                          <div>
                            <span class="smf-meta-label">${t('home.pendingFields.campaign')}</span>
                            <span class="smf-meta-value">${campaign}</span>
                          </div>
                          <div>
                            <span class="smf-meta-label">${t('home.pendingFields.schoolName')}</span>
                            <span class="smf-meta-value">${schoolName}</span>
                          </div>
                          <div>
                            <span class="smf-meta-label">${t('home.pendingFields.program')}</span>
                            <span class="smf-meta-value">${program}</span>
                          </div>
                        </div>

                        <div class="mt-auto pt-1 text-muted small d-flex align-items-center gap-2">
                          <i class="fa-regular fa-clock opacity-75"></i>
                          <span>${t('home.staffManagedNote')}</span>
                        </div>
                      </div>
                    </article>
                  `
                : html`
                    <div
                      class="smf-card p-4 p-sm-5 text-center flex-grow-1 d-flex flex-column align-items-center justify-content-center"
                    >
                      <span
                        class="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                        style="width: 52px; height: 52px; background-color: #e8fadf; color: #2f855a;"
                      >
                        <i class="fa-solid fa-circle-check fs-4"></i>
                      </span>
                      <h3 class="h6 fw-bold text-dark mb-1">${t('home.noPendingCheckInTitle')}</h3>
                      <p class="text-muted small mb-3">${t('home.noPendingCheckInBody')}</p>
                      <button
                        type="button"
                        class="btn btn-sm btn-label-primary"
                        @click=${() => router.navigate('/history-v2')}
                      >
                        ${t('home.viewHistory')}
                      </button>
                    </div>
                  `}
            </div>

            <!-- Slot 4: First Pending Scholarship Payment -->
            <div class="col-12 col-lg-6 d-flex flex-column">
              <div class="d-flex align-items-center justify-content-between gap-2 mb-3">
                <h2 class="h6 fw-bold mb-0 d-flex align-items-center gap-2">
                  <i class="fa-solid fa-money-check-dollar text-primary"></i>
                  <span>${t('home.nextPaymentTitle')}</span>
                </h2>
                <a
                  href="/history-v2"
                  class="small fw-semibold text-decoration-none"
                  @click=${(e) => {
                    e.preventDefault();
                    router.navigate('/history-v2');
                  }}
                >
                  ${t('home.viewHistory')}
                  <i class="fa-solid fa-chevron-right ms-1" style="font-size: 0.7rem;"></i>
                </a>
              </div>

              ${!this.loaded
                ? html`
                    <div class="smf-card p-5 text-center text-muted flex-grow-1 d-flex flex-column justify-content-center">
                      <i class="fa-solid fa-spinner fa-spin text-primary fs-4 mb-2"></i>
                      <span class="small">${t('common.loading')}</span>
                    </div>
                  `
                : firstPendingPayment
                ? html`
                    <article class="smf-card h-100 d-flex flex-column flex-grow-1">
                      <div class="p-3 p-sm-4 d-flex flex-column flex-grow-1">
                        <div class="d-flex align-items-start justify-content-between gap-2 mb-3">
                          <div>
                            <div class="text-muted small fw-semibold tabular-nums">
                              #${firstPendingPayment.periodNumber}/${totalPeriods} · ${formatDate(firstPendingPayment.startDate)}
                            </div>
                            <h3 class="h5 mb-0 fw-bold text-dark mt-1">${firstPendingPayment.periodCode}</h3>
                          </div>
                          <span class="smf-status-tag smf-status-next">
                            <i class="fa-regular fa-clock"></i>
                            ${t('status.nextPending')}
                          </span>
                        </div>

                        <div class="smf-meta-grid py-3 border-top border-bottom mb-3">
                          <div>
                            <span class="smf-meta-label">${t('home.pendingFields.termEnd')}</span>
                            <span class="smf-meta-value tabular-nums">${formatDate(firstPendingPayment.endDate)}</span>
                          </div>
                          <div>
                            <span class="smf-meta-label">${t('home.pendingFields.days')}</span>
                            <span class="smf-meta-value font-mono-num">
                              ${formatNumber(firstPendingPayment.payment?.daysPending ?? 0, { decimals: 0 })}
                            </span>
                          </div>
                          <div>
                            <span class="smf-meta-label">${t('home.pendingFields.campaign')}</span>
                            <span class="smf-meta-value">${campaign}</span>
                          </div>
                          <div>
                            <span class="smf-meta-label">${t('home.pendingFields.rep')}</span>
                            <span class="smf-meta-value">${representative}</span>
                          </div>
                          <div>
                            <span class="smf-meta-label">${t('home.pendingFields.country')}</span>
                            <span class="smf-meta-value">${country}</span>
                          </div>
                          <div>
                            <span class="smf-meta-label">${t('home.pendingFields.level')}</span>
                            <span class="smf-meta-value">${level}</span>
                          </div>
                          <div>
                            <span class="smf-meta-label">${t('home.pendingFields.periodType')}</span>
                            <span class="smf-meta-value">${firstPendingPayment.periodType}</span>
                          </div>
                          <div>
                            <span class="smf-meta-label">${t('home.pendingFields.paymentType')}</span>
                            <span class="smf-meta-value">${firstPendingPayment.paymentType}</span>
                          </div>
                          <div>
                            <span class="smf-meta-label">${t('home.pendingFields.scholarshipAmountPeriod')}</span>
                            <span class="smf-meta-value font-mono-num text-primary">
                              ${formatNumber(
                                firstPendingPayment.grade?.status !== 'pending' &&
                                  firstPendingPayment.grade?.scholarshipAmount !== undefined
                                  ? firstPendingPayment.grade.scholarshipAmount
                                  : firstPendingPayment.payment?.scholarshipAmount ?? 0,
                                { prefix: '$' }
                              )}
                            </span>
                          </div>
                          <div>
                            <span class="smf-meta-label">${t('home.pendingFields.mmpPeriod')}</span>
                            <span class="smf-meta-value font-mono-num">
                              ${formatNumber(firstPendingPayment.mmpPerPeriod, { prefix: '$' })}
                            </span>
                          </div>
                        </div>

                        <div class="mt-auto pt-1 text-muted small d-flex align-items-center gap-2">
                          <i class="fa-regular fa-clock opacity-75"></i>
                          <span>${t('home.staffManagedNote')}</span>
                        </div>
                      </div>
                    </article>
                  `
                : html`
                    <div
                      class="smf-card p-4 p-sm-5 text-center flex-grow-1 d-flex flex-column align-items-center justify-content-center"
                    >
                      <span
                        class="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                        style="width: 52px; height: 52px; background-color: #e8fadf; color: #2f855a;"
                      >
                        <i class="fa-solid fa-circle-check fs-4"></i>
                      </span>
                      <h3 class="h6 fw-bold text-dark mb-1">${t('home.noPendingPaymentTitle')}</h3>
                      <p class="text-muted small mb-3">${t('home.noPendingPaymentBody')}</p>
                      <button
                        type="button"
                        class="btn btn-sm btn-label-primary"
                        @click=${() => router.navigate('/history-v2')}
                      >
                        ${t('home.viewHistory')}
                      </button>
                    </div>
                  `}
            </div>
          </div>
        </section>

        <!-- Grades Evolution Line Chart Row -->
        <section class="smf-card p-3 p-sm-4">
          <div class="d-flex flex-wrap align-items-start justify-content-between gap-2 pb-3 mb-2 border-bottom">
            <div>
              <h2 class="h6 fw-bold mb-1 d-flex align-items-center gap-2">
                <i class="fa-solid fa-chart-line text-primary"></i>
                <span>${t('home.charts.gradesTitle')}</span>
              </h2>
              <p class="text-muted small mb-0">${t('home.charts.gradesSubtitle')}</p>
            </div>
            <div class="text-sm-end small">
              <div class="text-muted">${t('home.charts.latestGrade')}</div>
              <div class="fw-bold text-dark font-mono-num">
                ${latestGradePeriod
                  ? `${formatNumber(latestGradePeriod.grade.avgGrades)} / ${formatNumber(
                      latestGradePeriod.grade.stGrade
                    )} · ${latestGradePeriod.periodCode}`
                  : t('common.na')}
              </div>
            </div>
          </div>

          ${!this.loaded
            ? html`
                <div class="smf-chart-host d-flex flex-column align-items-center justify-content-center text-muted">
                  <i class="fa-solid fa-spinner fa-spin text-primary fs-4 mb-2"></i>
                  <span class="small">${t('common.loading')}</span>
                </div>
              `
            : html`
                <smf-evolution-chart
                  variant="grades"
                  .periods=${this.gradePeriods}
                  .student=${student}
                  .language=${this.language}
                ></smf-evolution-chart>
              `}
        </section>

        <!-- Costs Evolution Line Chart Row -->
        <section class="smf-card p-3 p-sm-4">
          <div class="d-flex flex-wrap align-items-start justify-content-between gap-2 pb-3 mb-2 border-bottom">
            <div>
              <h2 class="h6 fw-bold mb-1 d-flex align-items-center gap-2">
                <i class="fa-solid fa-chart-line text-primary"></i>
                <span>${t('home.charts.costsTitle')}</span>
              </h2>
              <p class="text-muted small mb-0">${t('home.charts.costsSubtitle')}</p>
            </div>
            <div class="text-sm-end small">
              <div class="text-muted">${t('home.charts.latestTotal')}</div>
              <div class="fw-bold text-dark font-mono-num">
                ${latestCostPeriod
                  ? `${formatNumber(latestCostPeriod.costs.totalUsd, { prefix: '$' })} · ${latestCostPeriod.periodCode}`
                  : t('common.na')}
              </div>
            </div>
          </div>

          ${!this.loaded
            ? html`
                <div class="smf-chart-host d-flex flex-column align-items-center justify-content-center text-muted">
                  <i class="fa-solid fa-spinner fa-spin text-primary fs-4 mb-2"></i>
                  <span class="small">${t('common.loading')}</span>
                </div>
              `
            : html`
                <smf-evolution-chart
                  variant="costs"
                  .periods=${this.costPeriods}
                  .student=${student}
                  .language=${this.language}
                ></smf-evolution-chart>
              `}
        </section>

        <!-- Scholarship Payments Evolution Line Chart Row -->
        <section class="smf-card p-3 p-sm-4">
          <div class="d-flex flex-wrap align-items-start justify-content-between gap-2 pb-3 mb-2 border-bottom">
            <div>
              <h2 class="h6 fw-bold mb-1 d-flex align-items-center gap-2">
                <i class="fa-solid fa-chart-line text-primary"></i>
                <span>${t('home.charts.paymentsTitle')}</span>
              </h2>
              <p class="text-muted small mb-0">${t('home.charts.paymentsSubtitle')}</p>
            </div>
            <div class="text-sm-end small">
              <div class="text-muted">${t('home.charts.latestPayment')}</div>
              <div class="fw-bold text-dark font-mono-num">
                ${latestPaymentPeriod
                  ? `${formatNumber(latestPaymentPeriod.payment.payoutUsd, { prefix: '$' })} · ${latestPaymentPeriod.periodCode}`
                  : t('common.na')}
              </div>
            </div>
          </div>

          ${!this.loaded
            ? html`
                <div class="smf-chart-host d-flex flex-column align-items-center justify-content-center text-muted">
                  <i class="fa-solid fa-spinner fa-spin text-primary fs-4 mb-2"></i>
                  <span class="small">${t('common.loading')}</span>
                </div>
              `
            : html`
                <smf-evolution-chart
                  variant="payments"
                  .periods=${sortedHistory}
                  .student=${student}
                  .language=${this.language}
                ></smf-evolution-chart>
              `}
        </section>
      </div>
    `;
  }
}

customElements.define('smf-home-page', SmfHomePage);
