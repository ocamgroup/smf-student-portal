import { LitElement, html } from 'lit';
import { store } from './state/store.js';
import { t } from './i18n/index.js';

export class SmfApp extends LitElement {
  static properties = {
    user: { type: Object, state: true },
    route: { type: Object, state: true },
    sidebarCollapsed: { type: Boolean, state: true },
    mobileSidebarOpen: { type: Boolean, state: true },
    language: { type: String, state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    const state = store.getState();
    this.user = state.user;
    this.route = state.route;
    this.sidebarCollapsed = state.sidebarCollapsed;
    this.mobileSidebarOpen = state.mobileSidebarOpen;
    this.language = state.language;
    this._unsub = null;
  }

  connectedCallback() {
    super.connectedCallback();
    this._unsub = store.subscribe((state) => {
      this.user = state.user;
      this.route = state.route;
      this.sidebarCollapsed = state.sidebarCollapsed;
      this.mobileSidebarOpen = state.mobileSidebarOpen;
      this.language = state.language;
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._unsub) this._unsub();
  }

  _renderPage() {
    const name = this.route?.name;
    const params = this.route?.params || {};

    if (!this.user) {
      if (name === 'recover-password') {
        return html`<smf-recover-password-page></smf-recover-password-page>`;
      }
      return html`<smf-login-page></smf-login-page>`;
    }

    switch (name) {
      case 'home':
        return html`<smf-home-page></smf-home-page>`;
      case 'grades':
        return html`<smf-grades-page></smf-grades-page>`;
      case 'submit-grade':
        return html`<smf-submit-grade-page .periodId=${params.periodId || ''}></smf-submit-grade-page>`;
      case 'costs':
        return html`<smf-costs-page></smf-costs-page>`;
      case 'submit-cost':
        return html`<smf-submit-cost-page .periodId=${params.periodId || ''}></smf-submit-cost-page>`;
      case 'history':
        return html`<smf-history-page></smf-history-page>`;
      case 'history-v2':
        return html`<smf-history-v2-page></smf-history-v2-page>`;
      case 'profile':
        return html`<smf-profile-page></smf-profile-page>`;
      case 'change-password':
        return html`<smf-change-password-page></smf-change-password-page>`;
      default:
        return html`<smf-home-page></smf-home-page>`;
    }
  }

  render() {
    const isAuthenticated = Boolean(this.user);

    return html`
      <smf-global-loader></smf-global-loader>
      <smf-toast-container></smf-toast-container>

      ${!isAuthenticated
        ? this._renderPage()
        : html`
            <div
              class="smf-layout ${this.sidebarCollapsed ? 'is-collapsed' : ''} ${this.mobileSidebarOpen
                ? 'is-mobile-open'
                : ''}"
            >
              <div class="smf-sidebar-slot">
                <smf-sidebar></smf-sidebar>
              </div>

              <div class="smf-main-wrapper">
                <smf-navbar></smf-navbar>

                <main class="smf-main-content">${this._renderPage()}</main>

                <footer class="smf-footer">
                  <span>${t('common.copyright')}</span>
                  <span>${t('common.portalTagline')}</span>
                </footer>
              </div>
            </div>
          `}
    `;
  }
}

customElements.define('smf-app', SmfApp);
