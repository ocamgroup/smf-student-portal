import { LitElement, html } from 'lit';
import { store } from '../state/store.js';
import { gradesService } from '../api/gradesService.js';
import { t } from '../i18n/index.js';

export class SmfGradesPage extends LitElement {
  static properties = {
    periods: { type: Array, state: true },
    student: { type: Object, state: true },
    loaded: { type: Boolean, state: true },
    language: { type: String, state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.periods = [];
    this.student = null;
    this.loaded = false;
    this.language = store.getState().language;
    this._unsub = null;
    this._onDemoReset = () => this._fetchPeriods();
  }

  connectedCallback() {
    super.connectedCallback();
    this._unsub = store.subscribe((state) => {
      this.language = state.language;
    });
    window.addEventListener('smf:demo-reset', this._onDemoReset);
    this._fetchPeriods();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._unsub) this._unsub();
    window.removeEventListener('smf:demo-reset', this._onDemoReset);
  }

  async _fetchPeriods() {
    try {
      const data = await gradesService.getPeriods();
      this.periods = data.periods || [];
      this.student = data.student || null;
      this.loaded = true;
    } catch {
      this.loaded = true;
    }
  }

  render() {
    const upcoming = this.periods.filter((p) => p.grade?.status === 'pending');
    const completed = this.periods.filter((p) => p.grade?.status !== 'pending');
    const firstPending = upcoming.find((p) => p.isFirstPending);

    return html`
      <div class="d-flex flex-column gap-4">
        <!-- Page Header Card -->
        <section class="smf-card p-3 p-sm-4">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div>
              <h1 class="h4 fw-bold mb-1 d-flex align-items-center gap-2">
                <i class="fa-regular fa-star text-primary"></i>
                <span>${t('grades.pageTitle')}</span>
              </h1>
              <p class="text-muted mb-0 small">${t('grades.pageSubtitle')}</p>
            </div>
            ${this.student
              ? html`
                  <div class="text-sm-end small">
                    <div class="fw-semibold text-dark">${this.student.name}</div>
                    <div class="text-muted">${this.student.institution}</div>
                  </div>
                `
              : ''}
          </div>

          <!-- Summary KPI Cards -->
          <div class="row g-3 mt-2">
            <div class="col-6 col-lg-3">
              <div class="p-3 rounded-3 border bg-light bg-opacity-50 h-100">
                <div class="text-muted small fw-semibold">${t('grades.kpiTotal')}</div>
                <div class="h4 fw-bold mb-0 mt-1 tabular-nums">${this.periods.length}</div>
              </div>
            </div>
            <div class="col-6 col-lg-3">
              <div class="p-3 rounded-3 border bg-light bg-opacity-50 h-100">
                <div class="text-muted small fw-semibold">${t('grades.kpiCompleted')}</div>
                <div class="h4 fw-bold mb-0 mt-1 text-success tabular-nums">${completed.length}</div>
              </div>
            </div>
            <div class="col-6 col-lg-3">
              <div class="p-3 rounded-3 border bg-light bg-opacity-50 h-100">
                <div class="text-muted small fw-semibold">${t('grades.kpiNextDue')}</div>
                <div class="h4 fw-bold mb-0 mt-1 text-primary tabular-nums">
                  ${firstPending ? firstPending.periodCode : t('common.na')}
                </div>
              </div>
            </div>
            <div class="col-6 col-lg-3">
              <div class="p-3 rounded-3 border bg-light bg-opacity-50 h-100">
                <div class="text-muted small fw-semibold">${t('grades.kpiMaxMmp')}</div>
                <div class="h4 fw-bold mb-0 mt-1 font-mono-num">
                  $${Number(this.student?.mmpPerPeriod || 25000).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Upcoming Periods Section (Cards Grid) -->
        <section>
          <div class="d-flex flex-wrap align-items-baseline justify-content-between gap-2 mb-3">
            <div>
              <h2 class="h5 fw-bold mb-0">${t('grades.upcomingSection')}</h2>
              <p class="text-muted small mb-0">${t('grades.upcomingHint')}</p>
            </div>
            <span class="text-muted small fw-semibold tabular-nums">${upcoming.length}</span>
          </div>

          ${this.loaded && upcoming.length === 0
            ? html`
                <div class="smf-card p-4 text-center text-muted">
                  <i class="fa-solid fa-circle-check text-success fs-3 mb-2 d-block"></i>
                  <p class="mb-0">${t('grades.emptyUpcoming')}</p>
                </div>
              `
            : html`
                <div class="row g-3 g-lg-4">
                  ${upcoming.map(
                    (period) => html`
                      <div class="col-12 col-md-6 col-xl-4">
                        <smf-period-card .period=${period} mode="grades"></smf-period-card>
                      </div>
                    `
                  )}
                </div>
              `}
        </section>

        <!-- Completed / Submitted Periods Section (Cards Grid) -->
        <section>
          <div class="d-flex flex-wrap align-items-baseline justify-content-between gap-2 mb-3">
            <div>
              <h2 class="h5 fw-bold mb-0">${t('grades.completedSection')}</h2>
              <p class="text-muted small mb-0">${t('grades.completedHint')}</p>
            </div>
            <span class="text-muted small fw-semibold tabular-nums">${completed.length}</span>
          </div>

          ${this.loaded && completed.length === 0
            ? html`
                <div class="smf-card p-4 text-center text-muted">
                  <p class="mb-0">${t('grades.emptyCompleted')}</p>
                </div>
              `
            : html`
                <div class="row g-3 g-lg-4">
                  ${completed.map(
                    (period) => html`
                      <div class="col-12 col-md-6 col-xl-4">
                        <smf-period-card .period=${period} mode="grades"></smf-period-card>
                      </div>
                    `
                  )}
                </div>
              `}
        </section>
      </div>
    `;
  }
}

customElements.define('smf-grades-page', SmfGradesPage);
