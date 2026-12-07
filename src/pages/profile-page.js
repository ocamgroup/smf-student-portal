import { LitElement, html } from 'lit';
import { store } from '../state/store.js';
import { profileService } from '../api/profileService.js';
import { t, formatDate, formatNumber } from '../i18n/index.js';

const SECTION_DEFS = [
  { key: 'studentInfo', icon: 'fa-solid fa-user', titleKey: 'profile.sections.studentInfo' },
  { key: 'familyInfo', icon: 'fa-solid fa-users', titleKey: 'profile.sections.familyInfo' },
  { key: 'currentAcademicInfo', icon: 'fa-solid fa-landmark', titleKey: 'profile.sections.currentAcademicInfo' },
  { key: 'financialInfo', icon: 'fa-solid fa-dollar-sign', titleKey: 'profile.sections.financialInfo' },
  { key: 'extracurricular', icon: 'fa-solid fa-star', titleKey: 'profile.sections.extracurricular' },
  { key: 'personalPaymentInfo', icon: 'fa-regular fa-credit-card', titleKey: 'profile.sections.personalPaymentInfo' },
  { key: 'futureSchoolInfo', icon: 'fa-solid fa-graduation-cap', titleKey: 'profile.sections.futureSchoolInfo' },
  { key: 'academicPlan', icon: 'fa-solid fa-book-open', titleKey: 'profile.sections.academicPlan' },
  { key: 'gradesInfo', icon: 'fa-solid fa-chart-column', titleKey: 'profile.sections.gradesInfo' },
  { key: 'educationCosts', icon: 'fa-solid fa-money-bill-wave', titleKey: 'profile.sections.educationCosts' },
  { key: 'otherCosts', icon: 'fa-solid fa-receipt', titleKey: 'profile.sections.otherCosts' },
  { key: 'schoolPaymentInfo', icon: 'fa-solid fa-building-columns', titleKey: 'profile.sections.schoolPaymentInfo' },
  { key: 'essay', icon: 'fa-regular fa-file-lines', titleKey: 'profile.sections.essay' },
];

export class SmfProfilePage extends LitElement {
  static properties = {
    profile: { type: Object, state: true },
    student: { type: Object, state: true },
    loaded: { type: Boolean, state: true },
    expandedSections: { type: Object, state: true },
    activeSectionKey: { type: String, state: true },
    language: { type: String, state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.profile = null;
    this.student = null;
    this.loaded = false;
    this.expandedSections = {
      studentInfo: true,
    };
    this.activeSectionKey = 'studentInfo';
    this.language = store.getState().language;
    this._unsub = null;
    this._onDemoReset = () => this._loadProfile();
  }

  connectedCallback() {
    super.connectedCallback();
    this._unsub = store.subscribe((state) => {
      this.language = state.language;
    });
    window.addEventListener('smf:demo-reset', this._onDemoReset);
    this._loadProfile();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._unsub) this._unsub();
    window.removeEventListener('smf:demo-reset', this._onDemoReset);
  }

  async _loadProfile() {
    try {
      const data = await profileService.getProfile();
      this.profile = data.profile || null;
      this.student = data.student || null;
      this.loaded = true;
    } catch {
      this.loaded = true;
    }
  }

  _toggleSection(key) {
    const nextOpen = !this.expandedSections[key];
    this.expandedSections = {
      ...this.expandedSections,
      [key]: nextOpen,
    };
    if (nextOpen) {
      this.activeSectionKey = key;
    }
  }

  _focusSection(key) {
    this.expandedSections = { [key]: true };
    this.activeSectionKey = key;
    this.updateComplete.then(() => {
      const target = this.querySelector(`#smf-sec-${key}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  _setAllSections(open) {
    const next = {};
    for (const sec of SECTION_DEFS) {
      next[sec.key] = open;
    }
    this.expandedSections = next;
  }

  _val(value) {
    if (value === null || value === undefined || value === '') {
      return t('common.na');
    }
    return value;
  }

  _formatPhone(code, phone) {
    if (!phone) return t('common.na');
    return code ? `${code} ${phone}` : phone;
  }

  _renderReadonlyField(label, value, colClass = 'col-12 col-md-6', mono = false, multiline = false) {
    return html`
      <div class="${colClass}">
        <label class="form-label">${label}</label>
        <div class="smf-readonly-field ${mono ? 'font-mono-num' : ''} ${multiline ? 'smf-readonly-textarea' : ''}">
          ${this._val(value)}
        </div>
      </div>
    `;
  }

  _renderFileField(label, fileName, colClass = 'col-12 col-md-6') {
    return html`
      <div class="${colClass}">
        <label class="form-label">${label}</label>
        <div class="smf-readonly-field justify-content-between gap-2">
          ${fileName
            ? html`
                <span class="d-inline-flex align-items-center gap-2 text-truncate">
                  <i class="fa-regular fa-file-pdf text-primary flex-shrink-0"></i>
                  <span class="text-truncate">${fileName}</span>
                </span>
                <i class="fa-solid fa-paperclip text-muted flex-shrink-0"></i>
              `
            : html`<span class="text-muted">${t('common.na')}</span>`}
        </div>
      </div>
    `;
  }

  _renderBooleanBadge(label, checked) {
    return html`
      <div class="d-inline-flex align-items-center gap-2 px-3 py-2 rounded-3 border bg-white small fw-semibold">
        <i class="fa-solid ${checked ? 'fa-square-check text-primary' : 'fa-regular fa-square text-muted'}"></i>
        <span class="text-dark">${label}</span>
      </div>
    `;
  }

  /* --- Keep First Card ("Student Profile & Application") Unchanged --- */
  _renderHeaderSummary() {
    const h = this.profile?.header || {};
    return html`
      <section class="smf-card p-3 p-sm-4">
        <div class="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
          <div>
            <h1 class="h4 fw-bold mb-1 d-flex align-items-center gap-2">
              <i class="fa-regular fa-id-card text-primary"></i>
              <span>${t('profile.pageTitle')}</span>
            </h1>
            <p class="text-muted small mb-0">${t('profile.pageSubtitle')}</p>
          </div>
          <span class="smf-status-tag smf-status-next">
            <i class="fa-solid fa-graduation-cap"></i>
            ${h.school || this.student?.institution}
          </span>
        </div>

        <div class="row g-3 pt-3 border-top">
          ${this._renderReadonlyField(t('profile.header.campaign'), h.campaign, 'col-6 col-md-4 col-xl-2')}
          ${this._renderReadonlyField(t('profile.header.level'), h.level, 'col-6 col-md-4 col-xl-2')}
          ${this._renderReadonlyField(t('profile.header.country'), h.country, 'col-6 col-md-4 col-xl-2')}
          ${this._renderReadonlyField(t('profile.header.date'), formatDate(h.date), 'col-6 col-md-4 col-xl-2', true)}
          ${this._renderReadonlyField(t('profile.header.school'), h.school, 'col-12 col-md-8 col-xl-4')}
          ${this._renderReadonlyField(t('profile.header.student'), h.student, 'col-12 col-md-6')}
          ${this._renderReadonlyField(t('profile.header.representative'), h.representative, 'col-12 col-md-6')}
        </div>
      </section>
    `;
  }

  /* --- 13 Read-Only Application Section Renderers --- */
  _renderStudentInfoBody() {
    const s = this.profile?.studentInfo || {};
    return html`
      <div class="row g-3">
        ${this._renderReadonlyField(t('profile.fields.firstName'), s.firstName)}
        ${this._renderReadonlyField(t('profile.fields.lastName'), s.lastName)}
        ${this._renderReadonlyField(t('profile.fields.birthdate'), formatDate(s.birthdate), 'col-12 col-md-6', true)}
        ${this._renderReadonlyField(t('profile.fields.gender'), s.gender)}
        ${this._renderReadonlyField(t('profile.fields.address1'), s.address1)}
        ${this._renderReadonlyField(t('profile.fields.address2'), s.address2)}
        ${this._renderReadonlyField(t('profile.fields.country'), s.country)}
        ${this._renderReadonlyField(t('profile.fields.state'), s.state)}
        ${this._renderReadonlyField(t('profile.fields.city'), s.city)}
        ${this._renderReadonlyField(t('profile.fields.zip'), s.zip, 'col-12 col-md-6', true)}
        ${this._renderReadonlyField(t('profile.fields.email'), s.email)}
        ${this._renderReadonlyField(t('profile.fields.phone'), this._formatPhone(s.phoneCode, s.phone), 'col-12 col-md-6', true)}
      </div>
    `;
  }

  _renderFamilyInfoBody() {
    const list = this.profile?.familyInfo || [];
    if (list.length === 0) {
      return html`<p class="text-muted small mb-0">${t('profile.noData')}</p>`;
    }

    return html`
      <div class="d-flex flex-column gap-3">
        ${list.map(
          (m, idx) => html`
            <div class="p-3 rounded-3 border" style="background-color: #fafbfd;">
              <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 pb-2 mb-3 border-bottom">
                <span class="fw-bold text-dark small">
                  <i class="fa-solid fa-user-group text-primary me-2"></i>
                  ${t('profile.fields.familyMember', { index: idx + 1 })}
                </span>
                <div class="d-flex flex-wrap gap-2">
                  ${this._renderBooleanBadge(t('profile.fields.parentOrGuardian'), Boolean(m.isParentOrGuardian))}
                  ${this._renderBooleanBadge(t('profile.fields.studentCheck'), Boolean(m.isStudent))}
                </div>
              </div>
              <div class="row g-3">
                ${this._renderReadonlyField(t('profile.fields.relationship'), m.relationship)}
                ${this._renderReadonlyField(t('profile.fields.occupation'), m.occupation)}
                ${this._renderReadonlyField(t('profile.fields.firstName'), m.firstName)}
                ${this._renderReadonlyField(t('profile.fields.lastName'), m.lastName)}
                ${this._renderReadonlyField(t('profile.fields.birthdate'), formatDate(m.birthdate), 'col-12 col-md-6', true)}
                ${this._renderReadonlyField(t('profile.fields.gender'), m.gender)}
                ${this._renderReadonlyField(t('profile.fields.address1'), m.address1)}
                ${this._renderReadonlyField(t('profile.fields.address2'), m.address2)}
                ${this._renderReadonlyField(t('profile.fields.country'), m.country)}
                ${this._renderReadonlyField(t('profile.fields.state'), m.state)}
                ${this._renderReadonlyField(t('profile.fields.city'), m.city)}
                ${this._renderReadonlyField(t('profile.fields.zip'), m.zip, 'col-12 col-md-6', true)}
                ${this._renderReadonlyField(t('profile.fields.email'), m.email)}
                ${this._renderReadonlyField(
                  t('profile.fields.phone'),
                  this._formatPhone(m.phoneCode, m.phone),
                  'col-12 col-md-6',
                  true
                )}
              </div>
            </div>
          `
        )}
      </div>
    `;
  }

  _renderCurrentAcademicInfoBody() {
    const c = this.profile?.currentAcademicInfo || {};
    const rankingStr =
      c.rankingPosition || c.rankingOf
        ? `${t('profile.fields.position')} ${formatNumber(c.rankingPosition, { decimals: 0 })} ${t('profile.fields.ofLabel')} ${formatNumber(c.rankingOf, { decimals: 0 })}`
        : t('common.na');
    const approvalStr = `${t('profile.fields.min')} ${formatNumber(c.approvalMin)} · ${t('profile.fields.max')} ${formatNumber(c.approvalMax)}`;

    return html`
      <div class="row g-3">
        ${this._renderReadonlyField(t('profile.fields.institutionName'), c.name, 'col-12')}
        ${this._renderReadonlyField(t('profile.fields.website'), c.website)}
        ${this._renderReadonlyField(t('profile.fields.email'), c.email)}
        ${this._renderReadonlyField(t('profile.fields.contact'), c.contact)}
        ${this._renderReadonlyField(t('profile.fields.phone'), this._formatPhone(c.phoneCode, c.phone), 'col-12 col-md-6', true)}
        ${this._renderReadonlyField(t('profile.fields.address1'), c.address1)}
        ${this._renderReadonlyField(t('profile.fields.address2'), c.address2)}
        ${this._renderReadonlyField(t('profile.fields.country'), c.country)}
        ${this._renderReadonlyField(t('profile.fields.state'), c.state)}
        ${this._renderReadonlyField(t('profile.fields.city'), c.city)}
        ${this._renderReadonlyField(t('profile.fields.zip'), c.zip, 'col-12 col-md-6', true)}
        ${this._renderReadonlyField(t('profile.fields.completedAcademicLevel'), c.completedAcademicLevel, 'col-12 col-md-4')}
        ${this._renderReadonlyField(t('profile.fields.gpa'), formatNumber(c.gpa), 'col-6 col-md-4', true)}
        ${this._renderReadonlyField(t('profile.fields.cumGpa'), formatNumber(c.cumGpa), 'col-6 col-md-4', true)}
        ${this._renderReadonlyField(t('profile.fields.classRanking'), rankingStr, 'col-12 col-md-6', true)}
        ${this._renderReadonlyField(t('profile.fields.approvalGradeRange'), approvalStr, 'col-12 col-md-6', true)}
        ${this._renderFileField(t('profile.fields.attachGradeRecords'), c.gradeRecordsFile, 'col-12 col-md-6')}
        ${this._renderReadonlyField(t('profile.fields.levelCompletionDate'), formatDate(c.levelCompletionDate), 'col-12 col-md-6', true)}
      </div>
    `;
  }

  _renderFinancialInfoBody() {
    const f = this.profile?.financialInfo || {};
    return html`
      <div class="row g-3">
        ${this._renderReadonlyField(
          t('profile.fields.annualHouseholdIncome'),
          formatNumber(f.annualHouseholdIncome, { prefix: '$' }),
          'col-12 col-md-6',
          true
        )}
        ${this._renderFileField(t('profile.fields.attachSupportDocs'), f.supportDocumentFile, 'col-12 col-md-6')}
        ${this._renderReadonlyField(
          t('profile.fields.dependentsCount'),
          formatNumber(f.dependentsCount, { decimals: 0 }),
          'col-12 col-md-6',
          true
        )}
        ${this._renderReadonlyField(t('profile.fields.parentsOccupation'), f.parentsOccupation, 'col-12 col-md-6')}
        ${this._renderReadonlyField(t('profile.fields.comments'), f.comments, 'col-12', false, true)}
      </div>
    `;
  }

  _renderExtracurricularBody() {
    const list = this.profile?.extracurricularActivities || [];
    if (list.length === 0) {
      return html`<p class="text-muted small mb-0">${t('profile.noData')}</p>`;
    }

    return html`
      <div class="d-flex flex-column gap-3">
        ${list.map(
          (a, idx) => html`
            <div class="p-3 rounded-3 border" style="background-color: #fafbfd;">
              <div class="fw-bold text-dark small pb-2 mb-3 border-bottom">
                <i class="fa-regular fa-star text-primary me-2"></i>
                ${t('profile.fields.activityItem', { index: idx + 1 })}
              </div>
              <div class="row g-3">
                ${this._renderReadonlyField(t('profile.fields.activityName'), a.activityName, 'col-12 col-md-6')}
                ${this._renderReadonlyField(t('profile.fields.location'), a.location, 'col-12 col-md-6')}
                ${this._renderReadonlyField(t('profile.fields.dateFrom'), formatDate(a.dateFrom), 'col-6', true)}
                ${this._renderReadonlyField(t('profile.fields.dateTo'), formatDate(a.dateTo), 'col-6', true)}
                ${this._renderReadonlyField(t('profile.fields.contactName'), a.contactName, 'col-12 col-md-4')}
                ${this._renderReadonlyField(t('profile.fields.phone'), this._formatPhone(a.phoneCode, a.phone), 'col-12 col-md-4', true)}
                ${this._renderReadonlyField(t('profile.fields.email'), a.email, 'col-12 col-md-4')}
                ${this._renderReadonlyField(t('profile.fields.description'), a.description, 'col-12', false, true)}
              </div>
            </div>
          `
        )}
      </div>
    `;
  }

  _renderPaymentReadonlyBody(pay, isSchool = false) {
    const p = pay || {};
    const method = p.paymentMethod || 'Other';
    const isTransfer = method === 'Transfer';
    const isMobilePayment = method === 'Mobile Payment';
    const isZelle = method === 'Zelle';
    const showBank = isTransfer || isMobilePayment;
    const showHolder = isTransfer || isMobilePayment || isZelle;
    const showHolderId = isTransfer || isMobilePayment;
    const showEmail = isTransfer || isZelle;
    const showPhone = isTransfer || isMobilePayment || isZelle;

    return html`
      <div class="row g-3">
        ${this._renderReadonlyField(t('profile.fields.paymentMethod'), p.paymentMethod)}
        ${this._renderReadonlyField(t('profile.fields.currency'), p.currency)}
        ${isTransfer
          ? html`
              ${this._renderReadonlyField(
                isSchool ? t('profile.fields.schoolAccountNumber') : t('profile.fields.accountNumber'),
                isSchool ? p.schoolAccountNumber : p.accountNumber,
                'col-12 col-md-6',
                true
              )}
              ${this._renderReadonlyField(t('profile.fields.accountType'), p.accountType)}
            `
          : ''}
        ${showBank ? this._renderReadonlyField(t('profile.fields.bank'), p.bank) : ''}
        ${showHolder ? this._renderReadonlyField(t('profile.fields.accountHolderName'), p.accountHolder) : ''}
        ${showHolderId
          ? html`
              ${this._renderReadonlyField(t('profile.fields.holderIdType'), p.holderIdType)}
              ${this._renderReadonlyField(t('profile.fields.holderId'), p.holderId, 'col-12 col-md-6', true)}
            `
          : ''}
        ${showEmail ? this._renderReadonlyField(t('profile.fields.email'), p.email) : ''}
        ${showPhone
          ? this._renderReadonlyField(t('profile.fields.phone'), this._formatPhone(p.phoneCode, p.phone), 'col-12 col-md-6', true)
          : ''}
        ${isSchool && isTransfer
          ? html`
              ${this._renderReadonlyField(t('profile.fields.branch'), p.branch, 'col-12')}
              ${this._renderReadonlyField(t('profile.fields.address1'), p.address1)}
              ${this._renderReadonlyField(t('profile.fields.address2'), p.address2)}
              ${this._renderReadonlyField(t('profile.fields.country'), p.country)}
              ${this._renderReadonlyField(t('profile.fields.state'), p.state)}
              ${this._renderReadonlyField(t('profile.fields.city'), p.city)}
              ${this._renderReadonlyField(t('profile.fields.zip'), p.zip, 'col-12 col-md-6', true)}
              ${this._renderReadonlyField(t('profile.fields.swift'), p.swift, 'col-12 col-md-6', true)}
              ${this._renderReadonlyField(t('profile.fields.aba'), p.aba, 'col-12 col-md-6', true)}
            `
          : ''}
        ${this._renderReadonlyField(t('profile.fields.description'), p.description, 'col-12', false, true)}
      </div>
    `;
  }

  _renderFutureSchoolInfoBody() {
    const f = this.profile?.futureSchoolInfo || {};
    return html`
      <div class="d-flex flex-column gap-3">
        <div>${this._renderBooleanBadge(t('profile.fields.sameAsCurrent'), Boolean(f.sameAsCurrent))}</div>
        <div class="row g-3">
          ${this._renderReadonlyField(t('profile.fields.futureSchoolName'), f.futureSchoolName, 'col-12')}
          ${this._renderReadonlyField(t('profile.fields.website'), f.website)}
          ${this._renderReadonlyField(t('profile.fields.email'), f.email)}
          ${this._renderReadonlyField(t('profile.fields.contact'), f.contact)}
          ${this._renderReadonlyField(t('profile.fields.phone'), this._formatPhone(f.phoneCode, f.phone), 'col-12 col-md-6', true)}
          ${this._renderReadonlyField(t('profile.fields.address1'), f.address1)}
          ${this._renderReadonlyField(t('profile.fields.address2'), f.address2)}
          ${this._renderReadonlyField(t('profile.fields.country'), f.country)}
          ${this._renderReadonlyField(t('profile.fields.state'), f.state)}
          ${this._renderReadonlyField(t('profile.fields.city'), f.city)}
          ${this._renderReadonlyField(t('profile.fields.zip'), f.zip, 'col-12 col-md-6', true)}
        </div>
      </div>
    `;
  }

  _renderAcademicPlanBody() {
    const ap = this.profile?.academicPlan || {};
    return html`
      <div class="row g-3">
        ${this._renderReadonlyField(t('profile.fields.academicLevel'), ap.academicLevel)}
        ${this._renderReadonlyField(t('profile.fields.degreeMajor'), ap.degreeMajor)}
        ${this._renderReadonlyField(t('profile.fields.websiteUrl'), ap.websiteUrl, 'col-12')}
        ${this._renderReadonlyField(t('profile.fields.projectedStartingDate'), formatDate(ap.projectedStartingDate), 'col-12 col-md-4', true)}
        ${this._renderReadonlyField(t('profile.fields.projectedYears'), formatNumber(ap.projectedYears, { decimals: 0 }), 'col-6 col-md-4', true)}
        ${this._renderReadonlyField(t('profile.fields.initialYear'), formatNumber(ap.initialYear, { decimals: 0 }), 'col-6 col-md-4', true)}
        ${this._renderReadonlyField(t('profile.fields.typeOfPeriod'), ap.typeOfPeriod, 'col-6 col-md-3')}
        ${this._renderReadonlyField(t('profile.fields.initialPeriod'), ap.initialPeriod, 'col-6 col-md-3')}
        ${this._renderReadonlyField(t('profile.fields.startDateInitialPeriod'), formatDate(ap.startDateInitialPeriod), 'col-6 col-md-3', true)}
        ${this._renderReadonlyField(t('profile.fields.endDateInitialPeriod'), formatDate(ap.endDateInitialPeriod), 'col-6 col-md-3', true)}
        ${this._renderFileField(t('profile.fields.curriculumFile'), ap.curriculumFile, 'col-12')}
        ${this._renderReadonlyField(t('profile.fields.additionalComments'), ap.additionalComments, 'col-12', false, true)}
      </div>
    `;
  }

  _renderGradesInfoBody() {
    const g = this.profile?.gradesInfo || {};
    const isNumeric = g.gradeFormat !== 'Literals';
    return html`
      <div class="row g-3">
        <div class="col-12">
          <label class="form-label d-block">${t('profile.fields.gradeFormat')}</label>
          <div class="d-flex flex-wrap gap-3">
            <span class="d-inline-flex align-items-center gap-2 small fw-semibold ${isNumeric ? 'text-primary' : 'text-muted'}">
              <i class="fa-solid ${isNumeric ? 'fa-circle-dot' : 'fa-regular fa-circle'}"></i>
              ${t('profile.fields.numerics')}
            </span>
            <span class="d-inline-flex align-items-center gap-2 small fw-semibold ${!isNumeric ? 'text-primary' : 'text-muted'}">
              <i class="fa-solid ${!isNumeric ? 'fa-circle-dot' : 'fa-regular fa-circle'}"></i>
              ${t('profile.fields.literals')}
            </span>
          </div>
        </div>
        ${this._renderReadonlyField(t('profile.fields.minPassGrade'), formatNumber(g.minPassGrade), 'col-12 col-md-6', true)}
        ${this._renderReadonlyField(t('profile.fields.maxGrade'), formatNumber(g.maxGrade), 'col-12 col-md-6', true)}
        ${this._renderFileField(t('profile.fields.documentGradeFormat'), g.documentGradeFormatFile, 'col-12')}
        ${this._renderReadonlyField(t('profile.fields.additionalComments'), g.additionalComments, 'col-12', false, true)}
      </div>
    `;
  }

  _renderEducationCostsBody() {
    const ec = this.profile?.educationCosts || {};
    const periodType = this.profile?.academicPlan?.typeOfPeriod || 'Semestral';
    return html`
      <div class="row g-3">
        ${this._renderReadonlyField(
          t('profile.fields.educAmountPerPeriod', { type: periodType }),
          formatNumber(ec.educAmountPerPeriod),
          'col-12 col-md-4',
          true
        )}
        ${this._renderReadonlyField(t('profile.fields.currency'), ec.currency, 'col-12 col-md-4')}
        ${this._renderFileField(t('profile.fields.docCost'), ec.docCostFile, 'col-12 col-md-4')}
        ${this._renderReadonlyField(t('profile.fields.exchangeRate'), formatNumber(ec.exchangeRate), 'col-6 col-md-3', true)}
        ${this._renderFileField(t('profile.fields.supEx'), ec.supExFile, 'col-6 col-md-3')}
        ${this._renderReadonlyField(
          t('profile.fields.educUsdPerPeriod', { type: periodType }),
          formatNumber(ec.educUsdPerPeriod, { prefix: '$' }),
          'col-6 col-md-3',
          true
        )}
        ${this._renderReadonlyField(
          t('profile.fields.educUsdPerYear'),
          formatNumber(ec.educUsdPerYear, { prefix: '$' }),
          'col-6 col-md-3',
          true
        )}
        ${this._renderReadonlyField(t('profile.fields.additionalComments'), ec.additionalComments, 'col-12', false, true)}
      </div>
    `;
  }

  _renderOtherCostsBody() {
    const list = this.profile?.otherCostsNonEducation || [];
    if (list.length === 0) {
      return html`<p class="text-muted small mb-0">${t('profile.noData')}</p>`;
    }
    const totalUsd = list.reduce((sum, item) => sum + (Number(item.amountUsd) || 0), 0);

    return html`
      <div class="d-flex flex-column gap-3">
        ${list.map(
          (item) => html`
            <div class="p-3 rounded-3 border" style="background-color: #fafbfd;">
              <div class="row g-3">
                ${this._renderReadonlyField(t('profile.fields.concept'), item.concept, 'col-12 col-md-4')}
                ${this._renderReadonlyField(t('profile.fields.amount'), formatNumber(item.amount), 'col-6 col-md-2', true)}
                ${this._renderReadonlyField(t('profile.fields.currency'), item.currency, 'col-6 col-md-2')}
                ${this._renderReadonlyField(t('profile.fields.exchangeRate'), formatNumber(item.exchangeRate), 'col-6 col-md-2', true)}
                ${this._renderReadonlyField(t('profile.fields.amountUsd'), formatNumber(item.amountUsd, { prefix: '$' }), 'col-6 col-md-2', true)}
                ${this._renderFileField(t('profile.fields.supEx'), item.supExFile, 'col-12 col-md-6')}
                ${this._renderFileField(t('profile.fields.docCost'), item.docCostFile, 'col-12 col-md-6')}
              </div>
            </div>
          `
        )}
        <div class="d-flex justify-content-end align-items-center gap-2 pt-2 border-top small">
          <span class="text-muted fw-semibold">${t('profile.totalUsd')}:</span>
          <span class="font-mono-num fw-bold text-primary fs-6">${formatNumber(totalUsd, { prefix: '$' })}</span>
        </div>
      </div>
    `;
  }

  _renderEssayBody() {
    const essay = this.profile?.essay || {};
    return html`
      <div class="d-flex flex-column gap-3">
        <div class="p-3 rounded-3 border" style="background-color: #fafbfd;">
          <div class="small fw-bold text-dark mb-1">${t('profile.fields.essayPromptLabel')}:</div>
          <p class="text-muted small mb-0">— ${t('profile.fields.essayPromptText')}</p>
        </div>
        ${this._renderFileField(t('profile.fields.attachEssay'), essay.attachEssayFile, 'col-12')}
      </div>
    `;
  }

  _renderSectionBody(key) {
    switch (key) {
      case 'studentInfo':
        return this._renderStudentInfoBody();
      case 'familyInfo':
        return this._renderFamilyInfoBody();
      case 'currentAcademicInfo':
        return this._renderCurrentAcademicInfoBody();
      case 'financialInfo':
        return this._renderFinancialInfoBody();
      case 'extracurricular':
        return this._renderExtracurricularBody();
      case 'personalPaymentInfo':
        return this._renderPaymentReadonlyBody(this.profile?.personalPaymentInfo, false);
      case 'futureSchoolInfo':
        return this._renderFutureSchoolInfoBody();
      case 'academicPlan':
        return this._renderAcademicPlanBody();
      case 'gradesInfo':
        return this._renderGradesInfoBody();
      case 'educationCosts':
        return this._renderEducationCostsBody();
      case 'otherCosts':
        return this._renderOtherCostsBody();
      case 'schoolPaymentInfo':
        return this._renderPaymentReadonlyBody(this.profile?.schoolPaymentInfo, true);
      case 'essay':
        return this._renderEssayBody();
      default:
        return '';
    }
  }

  render() {
    return html`
      <div class="d-flex flex-column gap-4">
        ${this._renderHeaderSummary()}

        <section class="smf-card p-3 p-sm-4">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 pb-3 mb-3 border-bottom">
            <div>
              <h2 class="h5 fw-bold mb-1">${t('profile.applicationTitle')}</h2>
              <p class="text-muted small mb-0">${t('profile.applicationSubtitle')}</p>
            </div>
            <div class="d-flex flex-wrap align-items-center gap-2">
              <span class="smf-status-tag smf-status-upcoming">
                <i class="fa-regular fa-eye"></i>
                ${t('profile.readOnlyBadge')}
              </span>
              <button
                type="button"
                class="btn btn-sm btn-label-primary"
                @click=${() => this._setAllSections(true)}
              >
                <i class="fa-solid fa-angles-down me-1"></i>
                ${t('profile.expandAll')}
              </button>
              <button
                type="button"
                class="btn btn-sm btn-label-secondary"
                @click=${() => this._setAllSections(false)}
              >
                <i class="fa-solid fa-angles-up me-1"></i>
                ${t('profile.collapseAll')}
              </button>
            </div>
          </div>

          ${!this.loaded
            ? html`<div class="py-5 text-center text-muted small">${t('common.loading')}</div>`
            : html`
                <div class="smf-app-layout">
                  <div class="smf-app-sections-col d-flex flex-column gap-3">
                    ${SECTION_DEFS.map((sec) => {
                      const isOpen = Boolean(this.expandedSections[sec.key]);
                      return html`
                        <article
                          id="smf-sec-${sec.key}"
                          class="smf-app-section ${isOpen ? 'is-open' : ''}"
                        >
                          <button
                            type="button"
                            class="smf-app-section-header"
                            aria-expanded="${isOpen ? 'true' : 'false'}"
                            @click=${() => this._toggleSection(sec.key)}
                          >
                            <span class="d-flex align-items-center gap-2 fw-bold text-dark">
                              <span class="smf-app-section-icon">
                                <i class="${sec.icon}"></i>
                              </span>
                              <span>${t(sec.titleKey)}</span>
                            </span>
                            <i class="fa-solid ${isOpen ? 'fa-chevron-up' : 'fa-chevron-down'} text-muted small"></i>
                          </button>
                          ${isOpen
                            ? html`<div class="smf-app-section-body">${this._renderSectionBody(sec.key)}</div>`
                            : ''}
                        </article>
                      `;
                    })}
                  </div>

                  <!-- Floating Quick-Jump Rail scoped strictly inside SMF - Scholarship Application -->
                  <nav class="smf-app-float-rail" aria-label="${t('profile.applicationTitle')}">
                    <div class="smf-float-rail-bar">
                      ${SECTION_DEFS.map((sec) => {
                        const label = t(sec.titleKey);
                        const isActive = this.activeSectionKey === sec.key && Boolean(this.expandedSections[sec.key]);
                        return html`
                          <button
                            type="button"
                            class="smf-float-rail-btn ${isActive ? 'is-active' : ''}"
                            title="${label}"
                            aria-label="${label}"
                            @click=${() => this._focusSection(sec.key)}
                          >
                            <i class="${sec.icon}"></i>
                            <span class="smf-float-rail-tooltip">${label}</span>
                          </button>
                        `;
                      })}
                    </div>
                  </nav>
                </div>
              `}
        </section>
      </div>
    `;
  }
}

customElements.define('smf-profile-page', SmfProfilePage);
