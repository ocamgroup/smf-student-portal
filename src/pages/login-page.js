import { LitElement, html } from 'lit';
import { store } from '../state/store.js';
import { authService } from '../api/authService.js';
import { DEMO_CREDENTIALS } from '../api/mockData.js';
import { router } from '../router/router.js';
import { t } from '../i18n/index.js';

export class SmfLoginPage extends LitElement {
  static properties = {
    email: { type: String, state: true },
    password: { type: String, state: true },
    rememberMe: { type: Boolean, state: true },
    showPassword: { type: Boolean, state: true },
    errorMessage: { type: String, state: true },
    fieldErrors: { type: Object, state: true },
    submitting: { type: Boolean, state: true },
    language: { type: String, state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.email = '';
    this.password = '';
    this.rememberMe = true;
    this.showPassword = false;
    this.errorMessage = '';
    this.fieldErrors = {};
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

  _fillDemoCredentials() {
    this.email = DEMO_CREDENTIALS.email;
    this.password = DEMO_CREDENTIALS.password;
    this.fieldErrors = {};
    this.errorMessage = '';
  }

  _validate() {
    const errors = {};
    const trimmedEmail = this.email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = t('auth.emailRequired');
    }
    if (!this.password || this.password.length < 6) {
      errors.password = t('auth.passwordRequired');
    }
    this.fieldErrors = errors;
    return Object.keys(errors).length === 0;
  }

  async _handleSubmit(e) {
    e.preventDefault();
    this.errorMessage = '';
    if (!this._validate()) return;

    this.submitting = true;
    try {
      const user = await authService.login({
        email: this.email.trim(),
        password: this.password,
        rememberMe: this.rememberMe,
      });

      store.addToast({
        type: 'success',
        title: t('auth.loginSuccessTitle'),
        message: t('auth.loginSuccessMessage', { name: user.name }),
      });

      const redirectTarget = store.getState().route.query?.redirect;
      router.navigate(redirectTarget && redirectTarget.startsWith('/') ? redirectTarget : '/home');
    } catch {
      this.errorMessage = t('auth.invalidCredentials');
    } finally {
      this.submitting = false;
    }
  }

  render() {
    return html`
      <main class="smf-auth-page position-relative">
        <div class="position-absolute top-0 end-0 p-3 p-sm-4">
          <smf-language-switcher></smf-language-switcher>
        </div>

        <section class="smf-card smf-auth-card">
          <div class="text-center mb-4">
            <img
              src="/assets/aistudio/image_c25c3908.png"
              alt="SeeMeForward"
              class="smf-auth-logo mb-2"
            />
          </div>

          <h1 class="h4 fw-bold mb-1">${t('auth.welcomeTitle')}</h1>
          <p class="text-muted small mb-4">${t('auth.welcomeSubtitle')}</p>

          ${this.errorMessage
            ? html`
                <div class="alert alert-danger py-2 px-3 small d-flex align-items-center gap-2" role="alert">
                  <i class="fa-solid fa-circle-exclamation"></i>
                  <span>${this.errorMessage}</span>
                </div>
              `
            : ''}

          <form @submit=${this._handleSubmit} novalidate>
            <div class="mb-3">
              <label for="login-email" class="form-label">${t('auth.emailLabel')}</label>
              <input
                id="login-email"
                type="email"
                class="form-control ${this.fieldErrors.email ? 'is-invalid' : ''}"
                placeholder="${t('auth.emailPlaceholder')}"
                .value=${this.email}
                @input=${(e) => {
                  this.email = e.target.value;
                  if (this.fieldErrors.email) {
                    this.fieldErrors = { ...this.fieldErrors, email: undefined };
                  }
                }}
                autocomplete="email"
                required
              />
              ${this.fieldErrors.email
                ? html`<div class="invalid-feedback">${this.fieldErrors.email}</div>`
                : ''}
            </div>

            <div class="mb-3">
              <label for="login-password" class="form-label">${t('auth.passwordLabel')}</label>
              <div class="input-group">
                <input
                  id="login-password"
                  type="${this.showPassword ? 'text' : 'password'}"
                  class="form-control ${this.fieldErrors.password ? 'is-invalid' : ''}"
                  placeholder="${t('auth.passwordPlaceholder')}"
                  .value=${this.password}
                  @input=${(e) => {
                    this.password = e.target.value;
                    if (this.fieldErrors.password) {
                      this.fieldErrors = { ...this.fieldErrors, password: undefined };
                    }
                  }}
                  autocomplete="current-password"
                  required
                />
                <button
                  type="button"
                  class="btn btn-outline-secondary"
                  style="border-color: #d9dee3;"
                  @click=${() => (this.showPassword = !this.showPassword)}
                  aria-label="Toggle password visibility"
                >
                  <i class="fa-regular ${this.showPassword ? 'fa-eye-slash' : 'fa-eye'}"></i>
                </button>
                ${this.fieldErrors.password
                  ? html`<div class="invalid-feedback d-block">${this.fieldErrors.password}</div>`
                  : ''}
              </div>
            </div>

            <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
              <div class="form-check">
                <input
                  id="remember-me"
                  class="form-check-input"
                  type="checkbox"
                  .checked=${this.rememberMe}
                  @change=${(e) => (this.rememberMe = e.target.checked)}
                />
                <label class="form-check-label small" for="remember-me">
                  ${t('auth.rememberMe')}
                </label>
              </div>

              <a
                href="/recover-password"
                class="small fw-semibold text-decoration-none"
                @click=${(e) => {
                  e.preventDefault();
                  router.navigate('/recover-password');
                }}
              >
                ${t('auth.forgotPasswordLink')}
              </a>
            </div>

            <button
              type="submit"
              class="btn btn-primary w-100 py-2"
              ?disabled=${this.submitting}
            >
              ${this.submitting
                ? html`<i class="fa-solid fa-spinner fa-spin me-2"></i>`
                : ''}
              ${t('auth.submitButton')}
            </button>
          </form>

          <!-- Demo Credentials Helper -->
          <div class="mt-4 pt-3 border-top">
            <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
              <span class="small fw-semibold text-dark">
                <i class="fa-solid fa-key text-primary me-1"></i>
                ${t('auth.demoTitle')}
              </span>
              <button
                type="button"
                class="btn btn-sm btn-label-primary py-1 px-2"
                style="font-size: 0.76rem;"
                @click=${this._fillDemoCredentials}
              >
                ${t('auth.demoFillButton')}
              </button>
            </div>
            <div class="p-3 rounded-2 small" style="background-color: #f8f9fb; border: 1px solid #e6e8ef;">
              <div class="text-truncate">
                <span class="text-muted">${t('auth.emailLabel')}:</span>
                <span class="font-mono-num text-dark fw-medium ms-1">${DEMO_CREDENTIALS.email}</span>
              </div>
              <div>
                <span class="text-muted">${t('auth.passwordLabel')}:</span>
                <span class="font-mono-num text-dark fw-medium ms-1">${DEMO_CREDENTIALS.password}</span>
              </div>
            </div>
          </div>
        </section>

        <footer class="mt-4 text-muted small">${t('common.copyright')}</footer>
      </main>
    `;
  }
}

customElements.define('smf-login-page', SmfLoginPage);
