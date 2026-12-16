import { LitElement, html } from 'lit';
import { store } from '../state/store.js';
import { authService } from '../api/authService.js';
import { router } from '../router/router.js';
import { t } from '../i18n/index.js';

export class SmfNavbar extends LitElement {
  static properties = {
    user: { type: Object, state: true },
    language: { type: String, state: true },
    routeName: { type: String, state: true },
    userMenuOpen: { type: Boolean, state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    const state = store.getState();
    this.user = state.user;
    this.language = state.language;
    this.routeName = state.route.name;
    this.userMenuOpen = false;
    this._unsub = null;
    this._handleOutsideClick = this._handleOutsideClick.bind(this);
  }

  connectedCallback() {
    super.connectedCallback();
    this._unsub = store.subscribe((state) => {
      this.user = state.user;
      this.language = state.language;
      this.routeName = state.route.name;
    });
    document.addEventListener('click', this._handleOutsideClick);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._unsub) this._unsub();
    document.removeEventListener('click', this._handleOutsideClick);
  }

  _handleOutsideClick(e) {
    if (this.userMenuOpen && !this.contains(e.target)) {
      this.userMenuOpen = false;
    }
  }

  _getCurrentSectionTitle() {
    switch (this.routeName) {
      case 'home':
        return t('nav.home');
      case 'grades':
        return t('nav.grades');
      case 'submit-grade':
        return `${t('nav.grades')} / ${t('grades.form.title')}`;
      case 'costs':
        return t('nav.costs');
      case 'submit-cost':
        return `${t('nav.costs')} / ${t('costs.form.title')}`;
      case 'history':
        return t('nav.history');
      case 'history-v2':
        return t('nav.historyV2');
      case 'profile':
        return t('profile.pageTitle');
      case 'change-password':
        return t('changePassword.pageTitle');
      default:
        return t('common.portalTagline');
    }
  }

  _getInitials(name = 'AB') {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('');
  }

  _handleLogout() {
    this.userMenuOpen = false;
    authService.logout();
    store.addToast({
      type: 'info',
      title: t('nav.logout'),
      message: t('auth.logoutSuccess'),
    });
    router.navigate('/login');
  }

  async _handleResetDemo() {
    this.userMenuOpen = false;
    await authService.resetDemoData();
    store.addToast({
      type: 'success',
      title: t('common.resetDemo'),
      message: t('common.demoResetSuccess'),
    });
    router.navigate('/home');
    window.dispatchEvent(new CustomEvent('smf:demo-reset'));
  }

  render() {
    const user = this.user || {};
    return html`
      <header class="smf-navbar">
        <div class="d-flex align-items-center gap-2 min-w-0">
          <!-- Mobile Drawer Trigger -->
          <button
            type="button"
            class="smf-icon-btn d-lg-none"
            @click=${() => store.setMobileSidebarOpen(true)}
            aria-label="${t('nav.openMenu')}"
          >
            <i class="fa-solid fa-bars fs-5"></i>
          </button>

          <!-- Desktop Collapse Trigger -->
          <button
            type="button"
            class="smf-icon-btn d-none d-lg-inline-flex"
            @click=${() => store.toggleSidebar()}
            aria-label="${t('nav.toggleSidebar')}"
            title="${t('nav.toggleSidebar')}"
          >
            <i class="fa-solid fa-bars-staggered"></i>
          </button>

          <span class="fw-semibold text-dark text-truncate d-none d-sm-inline" style="font-size: 0.92rem;">
            ${this._getCurrentSectionTitle()}
          </span>
        </div>

        <div class="d-flex align-items-center gap-2 gap-sm-3 flex-shrink-0">
          <smf-language-switcher></smf-language-switcher>

          <smf-notification-bell></smf-notification-bell>

          <!-- User Profile Dropdown -->
          <div class="smf-dropdown-wrapper">
            <button
              type="button"
              class="btn p-1 border-0 bg-transparent d-flex align-items-center gap-2"
              @click=${(e) => {
                e.stopPropagation();
                this.userMenuOpen = !this.userMenuOpen;
              }}
              aria-expanded="${this.userMenuOpen ? 'true' : 'false'}"
            >
              <div class="d-none d-md-block text-end lh-sm">
                <div class="fw-semibold text-dark" style="font-size: 0.85rem;">${user.name || 'Anya Berry'}</div>
                <div class="text-muted" style="font-size: 0.72rem;">${user.institution || 'Penn State University'}</div>
              </div>
              <span class="smf-avatar-circle" aria-hidden="true">${this._getInitials(user.name)}</span>
            </button>

            ${this.userMenuOpen
              ? html`
                  <div class="smf-dropdown-panel" role="menu">
                    <div class="px-3 py-2 border-bottom d-flex align-items-center gap-2">
                      <span class="smf-avatar-circle">${this._getInitials(user.name)}</span>
                      <div class="min-w-0">
                        <div class="fw-semibold text-dark small text-truncate">${user.name}</div>
                        <div class="text-muted text-truncate" style="font-size: 0.75rem;">${user.email}</div>
                        <div class="text-primary fw-semibold text-truncate" style="font-size: 0.72rem;">
                          ${user.institution || 'Penn State University'}
                        </div>
                      </div>
                    </div>

                    <div class="p-2 d-flex flex-column gap-1">
                      <button
                        type="button"
                        class="btn btn-sm btn-light text-start d-flex align-items-center gap-2 border-0"
                        @click=${() => {
                          this.userMenuOpen = false;
                          router.navigate('/profile');
                        }}
                      >
                        <i class="fa-regular fa-id-card text-primary"></i>
                        <span>${t('nav.myProfile')}</span>
                      </button>

                      <button
                        type="button"
                        class="btn btn-sm btn-light text-start d-flex align-items-center gap-2 border-0"
                        @click=${() => {
                          this.userMenuOpen = false;
                          router.navigate('/change-password');
                        }}
                      >
                        <i class="fa-solid fa-key text-primary"></i>
                        <span>${t('nav.changePassword')}</span>
                      </button>

                      <div class="border-top my-1"></div>

                      <button
                        type="button"
                        class="btn btn-sm btn-light text-start d-flex align-items-center gap-2 border-0"
                        @click=${this._handleResetDemo}
                      >
                        <i class="fa-solid fa-rotate-left text-muted"></i>
                        <span>${t('common.resetDemo')}</span>
                      </button>

                      <button
                        type="button"
                        class="btn btn-sm btn-light text-start d-flex align-items-center gap-2 border-0 text-danger fw-semibold"
                        @click=${this._handleLogout}
                      >
                        <i class="fa-solid fa-right-from-bracket"></i>
                        <span>${t('nav.logout')}</span>
                      </button>
                    </div>
                  </div>
                `
              : ''}
          </div>
        </div>
      </header>
    `;
  }
}

customElements.define('smf-navbar', SmfNavbar);
