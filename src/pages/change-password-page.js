import { LitElement, html } from 'lit';
import { store } from '../state/store.js';
import { authService } from '../api/authService.js';
import { t } from '../i18n/index.js';

export class SmfChangePasswordPage extends LitElement {
  static properties = {
    currentPassword: { type: String, state: true },
    newPassword: { type: String, state: true },
    confirmPassword: { type: String, state: true },
    showCurrent: { type: Boolean, state: true },
    showNew: { type: Boolean, state: true },
    showConfirm: { type: Boolean, state: true },
    errors: { type: Object, state: true },
    serverError: { type: String, state: true },
    submitting: { type: Boolean, state: true },
    language: { type: String, state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.currentPassword = '';
    this.newPassword = '';
    this.confirmPassword = '';
    this.showCurrent = false;
    this.showNew = false;
    this.showConfirm = false;
    this.errors = {};
    this.serverError = '';
    this.submitting = false;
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
    if (this._unsub) this._unsub();
  }

  _validate() {
    const errors = {};
    if (!this.currentPassword) {
      errors.currentPassword = t('changePassword.validation.currentRequired');
    }
    if (!this.newPassword || this.newPassword.length < 8) {
      errors.newPassword = t('changePassword.validation.newMinLength');
    } else if (this.newPassword === this.currentPassword) {
      errors.newPassword = t('changePassword.validation.mustDiffer');
    }
    if (this.confirmPassword !== this.newPassword) {
      errors.confirmPassword = t('changePassword.validation.confirmMismatch');
    }
    this.errors = errors;
    return Object.keys(errors).length === 0;
  }

  async _handleSubmit(e) {
    e.preventDefault();
    this.serverError = '';
    if (!this._validate()) return;

    this.submitting = true;
    try {
      await authService.changePassword({
        currentPassword: this.currentPassword,
        newPassword: this.newPassword,
      });
      this.currentPassword = '';
      this.newPassword = '';
      this.confirmPassword = '';
      this.errors = {};
      store.addToast({
        type: 'success',
        title: t('changePassword.successTitle'),
        message: t('changePassword.successMessage'),
      });
    } catch {
      this.serverError = t('changePassword.validation.currentIncorrect');
    } finally {
      this.submitting = false;
    }
  }

  render() {
    return html`
      <div class="row justify-content-center">
        <div class="col-12 col-md-8 col-lg-6 col-xl-5">
          <section class="smf-card p-3 p-sm-4">
            <div class="mb-4 pb-3 border-bottom">
              <h1 class="h4 fw-bold mb-1 d-flex align-items-center gap-2">
                <i class="fa-solid fa-key text-primary"></i>
                <span>${t('changePassword.pageTitle')}</span>
              </h1>
              <p class="text-muted small mb-0">${t('changePassword.pageSubtitle')}</p>
            </div>

            ${this.serverError
              ? html`
                  <div class="alert alert-danger py-2 px-3 small d-flex align-items-center gap-2 mb-3" role="alert">
                    <i class="fa-solid fa-circle-exclamation"></i>
                    <span>${this.serverError}</span>
                  </div>
                `
              : ''}

            <form @submit=${this._handleSubmit} novalidate class="d-flex flex-column gap-3">
              <div>
                <label class="form-label" for="smfCurrentPwd">
                  ${t('changePassword.currentPassword')} <span class="text-danger">*</span>
                </label>
                <div class="input-group has-validation">
                  <input
                    id="smfCurrentPwd"
                    type="${this.showCurrent ? 'text' : 'password'}"
                    class="form-control ${this.errors.currentPassword ? 'is-invalid' : ''}"
                    placeholder="${t('changePassword.currentPasswordPlaceholder')}"
                    .value=${this.currentPassword}
                    @input=${(e) => {
                      this.currentPassword = e.target.value;
                      this.serverError = '';
                    }}
                  />
                  <button
                    type="button"
                    class="btn btn-outline-secondary"
                    @click=${() => (this.showCurrent = !this.showCurrent)}
                    aria-label="Toggle password visibility"
                  >
                    <i class="fa-regular ${this.showCurrent ? 'fa-eye-slash' : 'fa-eye'}"></i>
                  </button>
                  ${this.errors.currentPassword
                    ? html`<div class="invalid-feedback">${this.errors.currentPassword}</div>`
                    : ''}
                </div>
              </div>

              <div>
                <label class="form-label" for="smfNewPwd">
                  ${t('changePassword.newPassword')} <span class="text-danger">*</span>
                </label>
                <div class="input-group has-validation">
                  <input
                    id="smfNewPwd"
                    type="${this.showNew ? 'text' : 'password'}"
                    class="form-control ${this.errors.newPassword ? 'is-invalid' : ''}"
                    placeholder="${t('changePassword.newPasswordPlaceholder')}"
                    .value=${this.newPassword}
                    @input=${(e) => (this.newPassword = e.target.value)}
                  />
                  <button
                    type="button"
                    class="btn btn-outline-secondary"
                    @click=${() => (this.showNew = !this.showNew)}
                    aria-label="Toggle password visibility"
                  >
                    <i class="fa-regular ${this.showNew ? 'fa-eye-slash' : 'fa-eye'}"></i>
                  </button>
                  ${this.errors.newPassword
                    ? html`<div class="invalid-feedback">${this.errors.newPassword}</div>`
                    : ''}
                </div>
                <div class="form-text small">${t('changePassword.requirementsHint')}</div>
              </div>

              <div>
                <label class="form-label" for="smfConfirmPwd">
                  ${t('changePassword.confirmPassword')} <span class="text-danger">*</span>
                </label>
                <div class="input-group has-validation">
                  <input
                    id="smfConfirmPwd"
                    type="${this.showConfirm ? 'text' : 'password'}"
                    class="form-control ${this.errors.confirmPassword ? 'is-invalid' : ''}"
                    placeholder="${t('changePassword.confirmPasswordPlaceholder')}"
                    .value=${this.confirmPassword}
                    @input=${(e) => (this.confirmPassword = e.target.value)}
                  />
                  <button
                    type="button"
                    class="btn btn-outline-secondary"
                    @click=${() => (this.showConfirm = !this.showConfirm)}
                    aria-label="Toggle password visibility"
                  >
                    <i class="fa-regular ${this.showConfirm ? 'fa-eye-slash' : 'fa-eye'}"></i>
                  </button>
                  ${this.errors.confirmPassword
                    ? html`<div class="invalid-feedback">${this.errors.confirmPassword}</div>`
                    : ''}
                </div>
              </div>

              <div class="d-flex justify-content-end pt-2">
                <button
                  type="submit"
                  class="btn btn-primary px-4"
                  ?disabled=${this.submitting}
                >
                  <i class="fa-solid fa-check me-2"></i>
                  ${t('changePassword.submitButton')}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    `;
  }
}

customElements.define('smf-change-password-page', SmfChangePasswordPage);
