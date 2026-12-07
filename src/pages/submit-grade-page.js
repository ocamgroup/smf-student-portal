import { LitElement, html } from 'lit';
import { store } from '../state/store.js';
import { gradesService } from '../api/gradesService.js';
import { computeMmpFromAvgGrade } from '../api/mockData.js';
import { router } from '../router/router.js';
import { t, formatDate, formatNumber } from '../i18n/index.js';

export class SmfSubmitGradePage extends LitElement {
  static properties = {
    periodId: { type: String },
    period: { type: Object, state: true },
    student: { type: Object, state: true },
    ranges: { type: Array, state: true },
    loaded: { type: Boolean, state: true },
    avgGrades: { type: String, state: true },
    supportFile: { type: Object, state: true },
    detail: { type: String, state: true },
    errors: { type: Object, state: true },
    submitting: { type: Boolean, state: true },
    language: { type: String, state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.periodId = '';
    this.period = null;
    this.student = null;
    this.ranges = [];
    this.loaded = false;
    this.avgGrades = '';
    this.supportFile = null;
    this.detail = '';
    this.errors = {};
    this.submitting = false;
    this.language = store.getState().language;
    this._unsub = null;
  }

  connectedCallback() {
    super.connectedCallback();
    this._unsub = store.subscribe((state) => {
      this.language = state.language;
    });
    this._loadPeriod();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._unsub) this._unsub();
  }

  updated(changed) {
    if (changed.has('periodId') && this.periodId) {
      this._loadPeriod();
    }
  }

  async _loadPeriod() {
    if (!this.periodId) return;
    this.loaded = false;
    try {
      const data = await gradesService.getPeriodById(this.periodId);
      this.period = data.period;
      this.student = data.student;
      this.ranges = data.ranges || [];
    } catch {
      this.period = null;
    } finally {
      this.loaded = true;
    }
  }

  async _handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedExts = /\.(pdf|jpg|jpeg|png|webp)$/i;
    if (!allowedExts.test(file.name)) {
      this.errors = { ...this.errors, supportFile: t('grades.form.validation.invalidFileType') };
      e.target.value = '';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      this.errors = { ...this.errors, supportFile: t('grades.form.validation.fileTooLarge') };
      e.target.value = '';
      return;
    }

    const meta = await store.processFileWithLoader(file);
    this.supportFile = meta;
    this.errors = { ...this.errors, supportFile: undefined };
  }

  _validate() {
    const errs = {};
    const num = Number(this.avgGrades);
    if (this.avgGrades === '' || Number.isNaN(num) || num < 0 || num > 4) {
      errs.avgGrades = t('grades.form.validation.avgGradesRequired');
    }
    if (!this.supportFile) {
      errs.supportFile = t('grades.form.validation.supportRequired');
    }
    if (!this.detail || this.detail.trim().length < 5) {
      errs.detail = t('grades.form.validation.detailMinLength');
    }
    this.errors = errs;
    return Object.keys(errs).length === 0;
  }

  async _handleSubmit(e) {
    e.preventDefault();
    if (!this._validate()) return;

    this.submitting = true;
    try {
      await gradesService.submitPeriod(this.period.id, {
        avgGrades: Number(this.avgGrades),
        supportFile: this.supportFile,
        detail: this.detail.trim(),
      });

      store.addToast({
        type: 'success',
        title: t('grades.form.submitSuccessTitle'),
        message: t('grades.form.submitSuccessMessage', { period: this.period.periodCode }),
      });
      router.navigate('/grades');
    } finally {
      this.submitting = false;
    }
  }

  render() {
    if (!this.loaded) {
      return html`
        <div class="smf-card p-5 text-center text-muted">
          <i class="fa-solid fa-spinner fa-spin fs-4 text-primary mb-2 d-block"></i>
          <span>${t('common.loading')}</span>
        </div>
      `;
    }

    if (!this.period || !this.period.isFirstPending) {
      return html`
        <div class="smf-card p-4 p-sm-5 text-center">
          <i class="fa-solid fa-lock text-primary fs-2 mb-3 d-block"></i>
          <h1 class="h5 fw-bold mb-2">${t('grades.form.title')}</h1>
          <p class="text-muted mb-4">${t('grades.form.notEligibleError')}</p>
          <button type="button" class="btn btn-primary" @click=${() => router.navigate('/grades')}>
            <i class="fa-solid fa-arrow-left me-2"></i>
            ${t('grades.form.backToGrades')}
          </button>
        </div>
      `;
    }

    const calc = this.avgGrades !== '' ? computeMmpFromAvgGrade(this.avgGrades) : {
      stGrade: 0,
      percentMmp: 0,
      mmp: this.period.mmpPerPeriod,
      scholarshipAmount: 0,
      tierId: null,
    };

    return html`
      <form @submit=${this._handleSubmit} novalidate class="d-flex flex-column gap-4">
        <!-- Header -->
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div>
            <h1 class="h4 fw-bold mb-1 d-flex align-items-center gap-2">
              <i class="fa-regular fa-star text-primary"></i>
              <span>${t('grades.form.title')} · ${this.period.periodCode}</span>
            </h1>
            <p class="text-muted small mb-0">${t('grades.form.subtitle')}</p>
          </div>
          <button
            type="button"
            class="btn btn-label-secondary btn-sm"
            @click=${() => router.navigate('/grades')}
          >
            <i class="fa-solid fa-arrow-left me-1"></i>
            ${t('common.back')}
          </button>
        </div>

        <!-- Card 1: Scholarship Info. -->
        <section class="smf-card p-3 p-sm-4">
          <h2 class="h6 fw-bold border-bottom pb-2 mb-3">${t('grades.form.scholarshipInfo')}</h2>
          <div class="row g-3">
            <div class="col-12 col-md-6">
              <label class="form-label">${t('grades.form.student')}</label>
              <input type="text" class="form-control" readonly .value=${this.student?.name || ''} />
            </div>
            <div class="col-12 col-md-6">
              <label class="form-label">${t('grades.form.institution')}</label>
              <input type="text" class="form-control" readonly .value=${this.student?.institution || ''} />
            </div>
            <div class="col-12 col-md-4">
              <label class="form-label">${t('grades.form.period')}</label>
              <input type="text" class="form-control" readonly .value=${this.period.periodCode} />
            </div>
            <div class="col-12 col-md-4">
              <label class="form-label">${t('grades.form.startEndDate')}</label>
              <div class="input-group">
                <input type="text" class="form-control tabular-nums" readonly .value=${formatDate(this.period.startDate)} />
                <input type="text" class="form-control tabular-nums" readonly .value=${formatDate(this.period.endDate)} />
              </div>
            </div>
            <div class="col-6 col-md-2">
              <label class="form-label">${t('grades.form.paymentType')}</label>
              <input type="text" class="form-control" readonly .value=${this.period.paymentType} />
            </div>
            <div class="col-6 col-md-2">
              <label class="form-label">${t('grades.form.mmpYear')}</label>
              <input
                type="text"
                class="form-control text-end font-mono-num"
                readonly
                .value=${formatNumber(this.period.mmpPerYear)}
              />
            </div>
          </div>
        </section>

        <!-- Card 2: %MMP Ranges (Responsive Cards Grid - NO HTML Table) -->
        <section class="smf-card p-3 p-sm-4">
          <h2 class="h6 fw-bold border-bottom pb-2 mb-3">${t('grades.form.mmpRangesTitle')}</h2>
          <div class="row g-3">
            ${this.ranges.map((range) => {
              const matched = calc.tierId === range.id;
              return html`
                <div class="col-12 col-sm-6 col-lg-3">
                  <div class="smf-range-card h-100 ${matched ? 'is-matched' : ''}">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                      <span class="small fw-semibold text-muted">${t('grades.form.percentMmp')}</span>
                      <span class="fw-bold font-mono-num ${matched ? 'text-primary' : 'text-dark'}">
                        ${formatNumber(range.percentMmp, { minDecimals: 0, maxDecimals: 2, suffix: '%' })}
                      </span>
                    </div>
                    <div class="d-flex justify-content-between small mb-1">
                      <span class="text-muted">${t('grades.form.gradeRange')}:</span>
                      <span class="font-mono-num fw-medium text-dark">
                        ${formatNumber(range.minGrade)} – ${formatNumber(range.maxGrade)}
                      </span>
                    </div>
                    <div class="d-flex justify-content-between small">
                      <span class="text-muted">${t('grades.form.stGradeRange')}:</span>
                      <span class="font-mono-num fw-medium text-dark">
                        ${formatNumber(range.minSt, { minDecimals: 0, maxDecimals: 2 })} –
                        ${formatNumber(range.maxSt, { minDecimals: 0, maxDecimals: 2 })}
                      </span>
                    </div>
                  </div>
                </div>
              `;
            })}
          </div>
        </section>

        <!-- Card 3: Performance Form -->
        <section class="smf-card p-3 p-sm-4">
          <h2 class="h6 fw-bold border-bottom pb-2 mb-3">${t('grades.form.performanceTitle')}</h2>
          <div class="row g-3">
            <div class="col-12 col-md-4">
              <label class="form-label">${t('grades.form.dateGradesSent')}</label>
              <input
                type="text"
                class="form-control tabular-nums"
                readonly
                .value=${formatDate(new Date())}
              />
            </div>

            <div class="col-12 col-md-4">
              <label for="avg-grades-input" class="form-label">
                ${t('grades.form.avgGrades')} <span class="text-danger">*</span>
              </label>
              <input
                id="avg-grades-input"
                type="number"
                step="0.01"
                min="0"
                max="4"
                class="form-control font-mono-num ${this.errors.avgGrades ? 'is-invalid' : ''}"
                placeholder="${formatNumber(0)} – ${formatNumber(4)}"
                .value=${this.avgGrades}
                @input=${(e) => {
                  this.avgGrades = e.target.value;
                  if (this.errors.avgGrades) {
                    this.errors = { ...this.errors, avgGrades: undefined };
                  }
                }}
                required
              />
              ${this.errors.avgGrades
                ? html`<div class="invalid-feedback">${this.errors.avgGrades}</div>`
                : ''}
            </div>

            <div class="col-12 col-md-4">
              <label class="form-label">${t('grades.form.stGrade')}</label>
              <input
                type="text"
                class="form-control text-end font-mono-num"
                readonly
                .value=${formatNumber(calc.stGrade)}
              />
            </div>

            <div class="col-6 col-md-4">
              <label class="form-label">${t('grades.form.percentMmp')}</label>
              <input
                type="text"
                class="form-control text-end font-mono-num fw-semibold ${calc.percentMmp > 0 ? 'text-primary' : ''}"
                readonly
                .value=${formatNumber(calc.percentMmp, { minDecimals: 0, maxDecimals: 2, suffix: '%' })}
              />
            </div>

            <div class="col-6 col-md-4">
              <label class="form-label">${t('grades.form.mmp')}</label>
              <input
                type="text"
                class="form-control text-end font-mono-num"
                readonly
                .value=${formatNumber(this.period.mmpPerPeriod)}
              />
            </div>

            <div class="col-12 col-md-4">
              <label class="form-label">${t('grades.form.scholarshipAmount')}</label>
              <input
                type="text"
                class="form-control text-end font-mono-num fw-bold text-dark"
                readonly
                .value=${formatNumber(calc.scholarshipAmount)}
              />
            </div>

            <!-- Grades Support File Upload -->
            <div class="col-12">
              <label class="form-label">
                ${t('grades.form.gradesSupport')} <span class="text-danger">*</span>
              </label>
              <div
                class="smf-file-drop ${this.errors.supportFile
                  ? 'has-error'
                  : this.supportFile
                  ? 'has-file'
                  : ''}"
              >
                <div class="d-flex align-items-center gap-2 min-w-0">
                  <i class="fa-regular fa-file-pdf text-primary"></i>
                  <span class="small text-truncate ${this.supportFile ? 'text-dark fw-medium' : 'text-muted'}">
                    ${this.supportFile
                      ? `${this.supportFile.name} (${Math.max(1, Math.round(this.supportFile.size / 1024))} KB)`
                      : t('grades.form.gradesSupportPlaceholder')}
                  </span>
                </div>
                <div class="d-flex align-items-center gap-2 flex-shrink-0">
                  ${this.supportFile
                    ? html`
                        <button
                          type="button"
                          class="btn btn-sm btn-link text-danger text-decoration-none p-0"
                          @click=${() => (this.supportFile = null)}
                        >
                          ${t('common.removeFile')}
                        </button>
                      `
                    : ''}
                  <label class="btn btn-sm btn-outline-primary mb-0 cursor-pointer">
                    <i class="fa-solid fa-upload me-1"></i>
                    ${this.supportFile ? t('common.changeFile') : t('common.upload')}
                    <input
                      type="file"
                      class="d-none"
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      @change=${this._handleFileChange}
                    />
                  </label>
                </div>
              </div>
              ${this.errors.supportFile
                ? html`<div class="text-danger small mt-1">${this.errors.supportFile}</div>`
                : ''}
            </div>

            <!-- Detail Textarea -->
            <div class="col-12">
              <label for="grade-detail" class="form-label">
                ${t('grades.form.detail')} <span class="text-danger">*</span>
              </label>
              <textarea
                id="grade-detail"
                rows="3"
                class="form-control ${this.errors.detail ? 'is-invalid' : ''}"
                placeholder="${t('grades.form.detailPlaceholder')}"
                .value=${this.detail}
                @input=${(e) => {
                  this.detail = e.target.value;
                  if (this.errors.detail) {
                    this.errors = { ...this.errors, detail: undefined };
                  }
                }}
                required
              ></textarea>
              ${this.errors.detail
                ? html`<div class="invalid-feedback">${this.errors.detail}</div>`
                : ''}
            </div>
          </div>
        </section>

        <!-- Form Actions -->
        <div class="d-flex justify-content-end gap-2">
          <button
            type="button"
            class="btn btn-label-secondary px-4"
            @click=${() => router.navigate('/grades')}
            ?disabled=${this.submitting}
          >
            ${t('common.cancel')}
          </button>
          <button type="submit" class="btn btn-primary px-4" ?disabled=${this.submitting}>
            ${this.submitting ? html`<i class="fa-solid fa-spinner fa-spin me-2"></i>` : ''}
            ${t('common.submit')}
          </button>
        </div>
      </form>
    `;
  }
}

customElements.define('smf-submit-grade-page', SmfSubmitGradePage);
