import { LitElement, html } from 'lit';
import { store } from '../state/store.js';
import { authService } from '../api/authService.js';
import { router } from '../router/router.js';
import { t } from '../i18n/index.js';

export class SmfRecoverPasswordPage extends LitElement {
  static properties = {
    email: { type: String, state: true },
    emailError: { type: String, state: true },
    sentSuccess: { type: Boolean, state: true },
    submitting: { type: Boolean, state: true },
    language: { type: String, state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.email = '';
    this.emailError = '';
    this.sentSuccess = false;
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

  async _handleSubmit(e) {
    e.preventDefault();
    this.emailError = '';
    const trimmed = this.email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      this.emailError = t('auth.emailRequired');
      return;
    }

    this.submitting = true;
    try {
      await authService.recoverPassword({ email: trimmed });
      this.sentSuccess = true;
      store.addToast({
        type: 'success',
        title: t('auth.recoverSuccessTitle'),
        message: t('auth.recoverSuccessMessage', { email: trimmed }),
      });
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

          <h1 class="h4 fw-bold mb-1">${t('auth.forgotTitle')}</h1>
          <p class="text-muted small mb-4">${t('auth.forgotSubtitle')}</p>

          ${this.sentSuccess
            ? html`
                <div class="alert alert-success py-2 px-3 small mb-3" role="status">
                  <div class="fw-semibold mb-1">
                    <i class="fa-solid fa-circle-check me-1"></i>
                    ${t('auth.recoverSuccessTitle')}
                  </div>
                  <div>${t('auth.recoverSuccessMessage', { email: this.email.trim() })}</div>
                </div>
              `
            : ''}

          <form @submit=${this._handleSubmit} novalidate>
            <div class="mb-3">
              <label for="recover-email" class="form-label">${t('auth.emailLabel')}</label>
              <input
                id="recover-email"
                type="email"
                class="form-control ${this.emailError ? 'is-invalid' : ''}"
                placeholder="${t('auth.emailPlaceholder')}"
                .value=${this.email}
                @input=${(e) => {
                  this.email = e.target.value;
                  this.emailError = '';
                }}
                autocomplete="email"
                required
              />
              ${this.emailError ? html`<div class="invalid-feedback">${this.emailError}</div>` : ''}
            </div>

            <button
              type="submit"
              class="btn btn-primary w-100 py-2"
              ?disabled=${this.submitting}
            >
              ${this.submitting ? html`<i class="fa-solid fa-spinner fa-spin me-2"></i>` : ''}
              ${t('auth.sendPasswordButton')}
            </button>
          </form>

          <div class="text-center mt-3">
            <a
              href="/login"
              class="small fw-semibold text-decoration-none d-inline-flex align-items-center gap-1"
              @click=${(e) => {
                e.preventDefault();
                router.navigate('/login');
              }}
            >
              <i class="fa-solid fa-chevron-left" style="font-size: 0.72rem;"></i>
              <span>${t('auth.backToLogin')}</span>
            </a>
          </div>
        </section>

        <footer class="mt-4 text-muted small">${t('common.copyright')}</footer>
      </main>
    `;
  }
}

customElements.define('smf-recover-password-page', SmfRecoverPasswordPage);
