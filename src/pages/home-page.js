import { LitElement, html } from 'lit';
import { store } from '../state/store.js';
import { gradesService } from '../api/gradesService.js';
import { costsService } from '../api/costsService.js';
import { router } from '../router/router.js';
import { t } from '../i18n/index.js';

export class SmfHomePage extends LitElement {
  static properties = {
    gradePeriods: { type: Array, state: true },
    costPeriods: { type: Array, state: true },
    student: { type: Object, state: true },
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
    this.student = null;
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
      const [gradesData, costsData] = await Promise.all([
        gradesService.getPeriods(),
        costsService.getPeriods(),
      ]);
      this.gradePeriods = gradesData.periods || [];
      this.costPeriods = costsData.periods || [];
      this.student = gradesData.student || costsData.student || null;
      this.loaded = true;
    } catch {
      this.loaded = true;
    }
  }

  _formatUsd(val) {
    const num = Number(val) || 0;
    return `$${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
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

    const student = this.student || store.getState().user;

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
            <div class="col-6 col-lg-3">
              <div class="p-3 rounded-3 border bg-light bg-opacity-50 h-100">
                <div class="text-muted small fw-semibold">${t('home.stats.totalPeriods')}</div>
                <div class="h4 fw-bold mb-0 mt-1 tabular-nums">${totalPeriods}</div>
                <div class="text-muted mt-1" style="font-size: 0.75rem;">
                  ${t('home.stats.semestralPlan')}
                </div>
              </div>
            </div>

            <div class="col-6 col-lg-3">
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

            <div class="col-6 col-lg-3">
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

            <div class="col-6 col-lg-3">
              <div class="p-3 rounded-3 border bg-light bg-opacity-50 h-100">
                <div class="text-muted small fw-semibold">${t('home.stats.reportedCosts')}</div>
                <div class="h4 fw-bold mb-0 mt-1 font-mono-num">
                  ${this._formatUsd(totalCostsReported)}
                </div>
                <div class="text-muted mt-1 font-mono-num" style="font-size: 0.75rem;">
                  ${t('grades.kpiMaxMmp')}: ${this._formatUsd(student?.mmpPerPeriod || 25000)}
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
                  ? `${Number(latestGradePeriod.grade.avgGrades).toFixed(2)} / ${Number(
                      latestGradePeriod.grade.stGrade
                    ).toFixed(2)} · ${latestGradePeriod.periodCode}`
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
                  ? `${this._formatUsd(latestCostPeriod.costs.totalUsd)} · ${latestCostPeriod.periodCode}`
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
      </div>
    `;
  }
}

customElements.define('smf-home-page', SmfHomePage);
