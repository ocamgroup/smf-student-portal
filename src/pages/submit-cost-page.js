import { LitElement, html } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { store } from '../state/store.js';
import { costsService } from '../api/costsService.js';
import { CURRENCIES } from '../api/mockData.js';
import { router } from '../router/router.js';
import { t } from '../i18n/index.js';

function createEmptyCostItem(defaultCurrency = 'USD') {
  return {
    uid: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    date: '',
    description: '',
    amount: '',
    currency: defaultCurrency,
    exchangeRate: defaultCurrency === 'USD' ? '1' : '',
    costDoc: null,
    exrDoc: null,
  };
}

function computeItemUsd(item) {
  const amt = Number(item.amount);
  if (Number.isNaN(amt) || amt <= 0) return 0;
  if (item.currency === 'USD') return amt;
  const exr = Number(item.exchangeRate);
  if (Number.isNaN(exr) || exr <= 0) return 0;
  return amt / exr;
}

export class SmfSubmitCostPage extends LitElement {
  static properties = {
    periodId: { type: String },
    period: { type: Object, state: true },
    student: { type: Object, state: true },
    loaded: { type: Boolean, state: true },
    schoolItems: { type: Array, state: true },
    otherItems: { type: Array, state: true },
    comment: { type: String, state: true },
    validatedOnce: { type: Boolean, state: true },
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
    this.loaded = false;
    this.schoolItems = [createEmptyCostItem('VED')];
    this.otherItems = [createEmptyCostItem('USD')];
    this.comment = '';
    this.validatedOnce = false;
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
      const data = await costsService.getPeriodById(this.periodId);
      this.period = data.period;
      this.student = data.student;
    } catch {
      this.period = null;
    } finally {
      this.loaded = true;
    }
  }

  _updateItem(sectionKey, index, patch) {
    const list = sectionKey === 'school' ? [...this.schoolItems] : [...this.otherItems];
    const current = { ...list[index], ...patch };
    if (patch.currency !== undefined) {
      if (patch.currency === 'USD') {
        current.exchangeRate = '1';
        current.exrDoc = null;
      } else if (list[index].currency === 'USD') {
        current.exchangeRate = '';
      }
    }
    list[index] = current;
    if (sectionKey === 'school') {
      this.schoolItems = list;
    } else {
      this.otherItems = list;
    }
  }

  _addItem(sectionKey) {
    if (sectionKey === 'school') {
      this.schoolItems = [...this.schoolItems, createEmptyCostItem('VED')];
    } else {
      this.otherItems = [...this.otherItems, createEmptyCostItem('USD')];
    }
  }

  _removeItem(sectionKey, index = null) {
    const list = sectionKey === 'school' ? this.schoolItems : this.otherItems;
    if (list.length <= 1) return;
    const next =
      index === null ? list.slice(0, -1) : list.filter((_, idx) => idx !== index);
    if (sectionKey === 'school') {
      this.schoolItems = next;
    } else {
      this.otherItems = next;
    }
  }

  async _handleItemFile(sectionKey, index, fieldKey, e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const meta = await store.processFileWithLoader(file);
    this._updateItem(sectionKey, index, { [fieldKey]: meta });
  }

  _getItemValidationMessages(item) {
    const msgs = [];
    const fields = {};
    if (!item.date) {
      msgs.push(t('costs.form.validation.dateRequired'));
      fields.date = true;
    }
    if (!item.description || !item.description.trim()) {
      msgs.push(t('costs.form.validation.descriptionRequired'));
      fields.description = true;
    }
    const amt = Number(item.amount);
    if (!item.amount || Number.isNaN(amt) || amt <= 0) {
      msgs.push(t('costs.form.validation.amountRequired'));
      fields.amount = true;
    }
    if (item.currency !== 'USD') {
      const exr = Number(item.exchangeRate);
      if (!item.exchangeRate || Number.isNaN(exr) || exr <= 0) {
        msgs.push(t('costs.form.validation.exrRequired'));
        fields.exchangeRate = true;
      }
    }
    if (!item.costDoc) {
      msgs.push(t('costs.form.validation.costDocRequired'));
      fields.costDoc = true;
    }
    if (item.currency !== 'USD' && !item.exrDoc) {
      msgs.push(t('costs.form.validation.exrDocRequired'));
      fields.exrDoc = true;
    }
    return { msgs, fields };
  }

  _getSectionErrors(items) {
    const allMsgs = new Set();
    items.forEach((item) => {
      this._getItemValidationMessages(item).msgs.forEach((m) => allMsgs.add(m));
    });
    return Array.from(allMsgs);
  }

  _isFormValid() {
    const schoolErrors = this._getSectionErrors(this.schoolItems);
    const otherErrors = this._getSectionErrors(this.otherItems);
    const commentValid = this.comment && this.comment.trim().length >= 5;
    return schoolErrors.length === 0 && otherErrors.length === 0 && commentValid;
  }

  async _handleSubmit(e) {
    e.preventDefault();
    this.validatedOnce = true;
    if (!this._isFormValid()) {
      store.addToast({
        type: 'danger',
        title: t('costs.form.title'),
        message: t('costs.form.validation.fixItemsError'),
      });
      return;
    }

    const serializeItem = (item) => ({
      date: item.date,
      description: item.description.trim(),
      amount: Number(item.amount),
      currency: item.currency,
      exchangeRate: item.currency === 'USD' ? 1 : Number(item.exchangeRate),
      amountUsd: Number(computeItemUsd(item).toFixed(2)),
      costDoc: item.costDoc,
      exrDoc: item.exrDoc,
    });

    const schoolPayload = this.schoolItems.map(serializeItem);
    const otherPayload = this.otherItems.map(serializeItem);
    const combinedTotal =
      schoolPayload.reduce((s, i) => s + i.amountUsd, 0) +
      otherPayload.reduce((s, i) => s + i.amountUsd, 0);

    this.submitting = true;
    try {
      await costsService.submitPeriod(this.period.id, {
        schoolItems: schoolPayload,
        otherItems: otherPayload,
        comment: this.comment.trim(),
      });

      store.addToast({
        type: 'success',
        title: t('costs.form.submitSuccessTitle'),
        message: t('costs.form.submitSuccessMessage', {
          period: this.period.periodCode,
          total: combinedTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        }),
      });
      router.navigate('/costs');
    } finally {
      this.submitting = false;
    }
  }

  _renderCostSection(sectionKey, title, items) {
    const sectionTotal = items.reduce((sum, item) => sum + computeItemUsd(item), 0);
    const sectionErrors = this.validatedOnce ? this._getSectionErrors(items) : [];

    return html`
      <section class="smf-card p-3 p-sm-4">
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 border-bottom pb-2 mb-3">
          <h2 class="h6 fw-bold mb-0">${title}</h2>
          <div class="font-mono-num fw-bold text-dark small">
            ${t('costs.form.totalLabel')}
            <span class="text-primary ms-1">
              $${sectionTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        <div class="d-flex flex-column gap-3">
          ${repeat(
            items,
            (item) => item.uid,
            (item, idx) => {
            const valResult = this.validatedOnce ? this._getItemValidationMessages(item) : { fields: {} };
            const f = valResult.fields;
            const isUsd = item.currency === 'USD';
            const usdVal = computeItemUsd(item);

            return html`
              <div
                class="p-3 rounded-3 border"
                style="background-color: #fafbfd; border-color: #e4e7ee !important;"
              >
                <div class="d-flex align-items-center justify-content-between mb-3">
                  <span class="small fw-bold text-dark">
                    ${t('costs.form.itemLabel', { index: idx + 1 })}
                  </span>
                  ${items.length > 1
                    ? html`
                        <button
                          type="button"
                          class="btn btn-sm btn-outline-danger py-1 px-2"
                          title="${t('costs.form.removeItemTitle')}"
                          @click=${() => this._removeItem(sectionKey, idx)}
                        >
                          <i class="fa-regular fa-trash-can"></i>
                        </button>
                      `
                    : ''}
                </div>

                <div class="row g-3">
                  <div class="col-12 col-sm-6 col-lg-3">
                    <label class="form-label">${t('costs.form.date')} <span class="text-danger">*</span></label>
                    <smf-date-input
                      .value=${item.date}
                      .invalid=${Boolean(f.date)}
                      @date-change=${(e) => this._updateItem(sectionKey, idx, { date: e.detail.value })}
                    ></smf-date-input>
                  </div>

                  <div class="col-12 col-sm-6 col-lg-5">
                    <label class="form-label">${t('costs.form.description')} <span class="text-danger">*</span></label>
                    <input
                      type="text"
                      class="form-control ${f.description ? 'is-invalid' : ''}"
                      placeholder="${t('costs.form.descriptionPlaceholder')}"
                      .value=${item.description}
                      @input=${(e) => this._updateItem(sectionKey, idx, { description: e.target.value })}
                    />
                  </div>

                  <div class="col-6 col-lg-2">
                    <label class="form-label">${t('costs.form.amount')} <span class="text-danger">*</span></label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      class="form-control font-mono-num ${f.amount ? 'is-invalid' : ''}"
                      placeholder="0.00"
                      .value=${item.amount}
                      @input=${(e) => this._updateItem(sectionKey, idx, { amount: e.target.value })}
                    />
                  </div>

                  <div class="col-6 col-lg-2">
                    <label class="form-label">${t('costs.form.currency')}</label>
                    <select
                      class="form-select"
                      .value=${item.currency}
                      @change=${(e) => this._updateItem(sectionKey, idx, { currency: e.target.value })}
                    >
                      ${CURRENCIES.map((curr) => html`<option value=${curr}>${curr}</option>`)}
                    </select>
                  </div>

                  <!-- Cost Document -->
                  <div class="col-12 col-md-4">
                    <label class="form-label">${t('costs.form.costDoc')} <span class="text-danger">*</span></label>
                    <label
                      class="smf-file-drop w-100 cursor-pointer ${f.costDoc
                        ? 'has-error'
                        : item.costDoc
                        ? 'has-file'
                        : ''}"
                    >
                      <span class="small text-truncate ${item.costDoc ? 'text-dark fw-medium' : 'text-muted'}">
                        <i class="fa-solid fa-file-arrow-up text-primary me-2"></i>
                        ${item.costDoc ? item.costDoc.name : t('common.upload')}
                      </span>
                      <input
                        type="file"
                        class="d-none"
                        accept=".pdf,.jpg,.jpeg,.png,.webp"
                        @change=${(e) => this._handleItemFile(sectionKey, idx, 'costDoc', e)}
                      />
                    </label>
                  </div>

                  <!-- Exchange Rate -->
                  <div class="col-6 col-md-3">
                    <label class="form-label">
                      ${t('costs.form.exchangeRate')} ${!isUsd ? html`<span class="text-danger">*</span>` : ''}
                    </label>
                    <input
                      type="number"
                      step="0.0001"
                      min="0"
                      class="form-control font-mono-num ${f.exchangeRate ? 'is-invalid' : ''}"
                      ?readonly=${isUsd}
                      .value=${isUsd ? '1' : item.exchangeRate}
                      @input=${(e) => this._updateItem(sectionKey, idx, { exchangeRate: e.target.value })}
                    />
                  </div>

                  <!-- EXR Document -->
                  <div class="col-6 col-md-3">
                    <label class="form-label">
                      ${t('costs.form.exrDoc')} ${!isUsd ? html`<span class="text-danger">*</span>` : ''}
                    </label>
                    ${isUsd
                      ? html`
                          <div class="form-control bg-light text-muted small d-flex align-items-center">
                            ${t('costs.form.notApplicableUsd')}
                          </div>
                        `
                      : html`
                          <label
                            class="smf-file-drop w-100 cursor-pointer ${f.exrDoc
                              ? 'has-error'
                              : item.exrDoc
                              ? 'has-file'
                              : ''}"
                          >
                            <span class="small text-truncate ${item.exrDoc ? 'text-dark fw-medium' : 'text-muted'}">
                              <i class="fa-solid fa-file-arrow-up text-primary me-2"></i>
                              ${item.exrDoc ? item.exrDoc.name : t('common.upload')}
                            </span>
                            <input
                              type="file"
                              class="d-none"
                              accept=".pdf,.jpg,.jpeg,.png,.webp"
                              @change=${(e) => this._handleItemFile(sectionKey, idx, 'exrDoc', e)}
                            />
                          </label>
                        `}
                  </div>

                  <!-- Calculated Amount US$ -->
                  <div class="col-12 col-md-2">
                    <label class="form-label">${t('costs.form.amountUsd')}</label>
                    <input
                      type="text"
                      class="form-control text-end font-mono-num fw-bold text-dark"
                      readonly
                      .value=${usdVal.toFixed(2)}
                    />
                  </div>
                </div>
              </div>
            `;
            }
          )}
        </div>

        ${sectionErrors.length > 0
          ? html`
              <div class="text-danger small mt-2">
                ${sectionErrors.join(' | ')}
              </div>
            `
          : ''}

        <div class="d-flex flex-wrap justify-content-center gap-2 mt-3 pt-2">
          <button
            type="button"
            class="btn btn-sm btn-danger px-3"
            ?disabled=${items.length <= 1}
            @click=${() => this._removeItem(sectionKey)}
          >
            <i class="fa-solid fa-minus me-1"></i>
            ${t('costs.form.removeCost')}
          </button>
          <button
            type="button"
            class="btn btn-sm btn-primary px-3"
            @click=${() => this._addItem(sectionKey)}
          >
            <i class="fa-solid fa-plus me-1"></i>
            ${t('costs.form.addCost')}
          </button>
        </div>
      </section>
    `;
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
          <h1 class="h5 fw-bold mb-2">${t('costs.form.title')}</h1>
          <p class="text-muted mb-4">${t('costs.form.notEligibleError')}</p>
          <button type="button" class="btn btn-primary" @click=${() => router.navigate('/costs')}>
            <i class="fa-solid fa-arrow-left me-2"></i>
            ${t('costs.form.backToCosts')}
          </button>
        </div>
      `;
    }

    const schoolTotal = this.schoolItems.reduce((sum, i) => sum + computeItemUsd(i), 0);
    const otherTotal = this.otherItems.reduce((sum, i) => sum + computeItemUsd(i), 0);
    const combinedTotal = schoolTotal + otherTotal;
    const commentInvalid = this.validatedOnce && (!this.comment || this.comment.trim().length < 5);

    return html`
      <form @submit=${this._handleSubmit} novalidate class="d-flex flex-column gap-4">
        <!-- Header -->
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div>
            <h1 class="h4 fw-bold mb-1 d-flex align-items-center gap-2">
              <i class="fa-solid fa-dollar-sign text-primary"></i>
              <span>${t('costs.form.title')} · ${this.period.periodCode}</span>
            </h1>
            <p class="text-muted small mb-0">${t('costs.form.subtitle')}</p>
          </div>
          <button
            type="button"
            class="btn btn-label-secondary btn-sm"
            @click=${() => router.navigate('/costs')}
          >
            <i class="fa-solid fa-arrow-left me-1"></i>
            ${t('common.back')}
          </button>
        </div>

        <!-- Card 1: Scholarship Info. -->
        <section class="smf-card p-3 p-sm-4">
          <h2 class="h6 fw-bold border-bottom pb-2 mb-3">${t('costs.form.scholarshipInfo')}</h2>
          <div class="row g-3">
            <div class="col-12 col-md-6">
              <label class="form-label">${t('costs.form.student')}</label>
              <input type="text" class="form-control" readonly .value=${this.student?.name || ''} />
            </div>
            <div class="col-12 col-md-6">
              <label class="form-label">${t('costs.form.institution')}</label>
              <input type="text" class="form-control" readonly .value=${this.student?.institution || ''} />
            </div>
            <div class="col-12 col-md-4">
              <label class="form-label">${t('costs.form.period')}</label>
              <input type="text" class="form-control" readonly .value=${this.period.periodCode} />
            </div>
            <div class="col-12 col-md-4">
              <label class="form-label">${t('costs.form.startEndDate')}</label>
              <div class="input-group">
                <input type="text" class="form-control tabular-nums" readonly .value=${this.period.startDate} />
                <input type="text" class="form-control tabular-nums" readonly .value=${this.period.endDate} />
              </div>
            </div>
            <div class="col-12 col-md-4">
              <label class="form-label">${t('costs.form.paymentType')}</label>
              <input type="text" class="form-control" readonly .value=${this.period.paymentType} />
            </div>
            <div class="col-6 col-md-6">
              <label class="form-label">${t('costs.form.mmpYear')}</label>
              <input
                type="text"
                class="form-control text-end font-mono-num"
                readonly
                .value=${Number(this.period.mmpPerYear).toFixed(2)}
              />
            </div>
            <div class="col-6 col-md-6">
              <label class="form-label">${t('costs.form.mmpPeriod')}</label>
              <input
                type="text"
                class="form-control text-end font-mono-num"
                readonly
                .value=${Number(this.period.mmpPerPeriod).toFixed(2)}
              />
            </div>
          </div>
        </section>

        <!-- Card 2: School Cost -->
        ${this._renderCostSection('school', t('costs.form.schoolCostSection'), this.schoolItems)}

        <!-- Card 3: Other Costs - Non Education -->
        ${this._renderCostSection('other', t('costs.form.otherCostsSection'), this.otherItems)}

        <!-- Card 4: Additional Comment + Grand Total -->
        <section class="smf-card p-3 p-sm-4">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <label for="costs-comment" class="form-label mb-0 fw-bold">
              ${t('costs.form.additionalComment')} <span class="text-danger">*</span>
            </label>
            <div class="small fw-semibold">
              <span class="text-muted">${t('costs.form.combinedTotalLabel')}:</span>
              <span class="font-mono-num text-primary fw-bold ms-1">
                $${combinedTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          <textarea
            id="costs-comment"
            rows="3"
            class="form-control ${commentInvalid ? 'is-invalid' : ''}"
            placeholder="${t('costs.form.commentPlaceholder')}"
            .value=${this.comment}
            @input=${(e) => (this.comment = e.target.value)}
            required
          ></textarea>
          ${commentInvalid
            ? html`<div class="invalid-feedback">${t('costs.form.validation.commentMinLength')}</div>`
            : ''}
        </section>

        <!-- Actions -->
        <div class="d-flex justify-content-end gap-2">
          <button
            type="button"
            class="btn btn-label-secondary px-4"
            @click=${() => router.navigate('/costs')}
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

customElements.define('smf-submit-cost-page', SmfSubmitCostPage);
