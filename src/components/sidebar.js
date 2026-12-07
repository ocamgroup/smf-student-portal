import { LitElement, html } from 'lit';
import { store } from '../state/store.js';
import { router } from '../router/router.js';
import { t } from '../i18n/index.js';

export class SmfSidebar extends LitElement {
  static properties = {
    routeName: { type: String, state: true },
    collapsed: { type: Boolean, state: true },
    language: { type: String, state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    const state = store.getState();
    this.routeName = state.route.name;
    this.collapsed = state.sidebarCollapsed;
    this.language = state.language;
    this._unsub = null;
  }

  connectedCallback() {
    super.connectedCallback();
    this._unsub = store.subscribe((state) => {
      this.routeName = state.route.name;
      this.collapsed = state.sidebarCollapsed;
      this.language = state.language;
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._unsub) this._unsub();
  }

  _navigate(path) {
    router.navigate(path);
  }

  _isNavActive(key) {
    if (key === 'grades') return this.routeName === 'grades' || this.routeName === 'submit-grade';
    if (key === 'costs') return this.routeName === 'costs' || this.routeName === 'submit-cost';
    return this.routeName === key;
  }

  render() {
    const items = [
      { key: 'home', path: '/home', icon: 'fa-solid fa-house', label: t('nav.home') },
      { key: 'grades', path: '/grades', icon: 'fa-regular fa-star', label: t('nav.grades') },
      { key: 'costs', path: '/costs', icon: 'fa-solid fa-dollar-sign', label: t('nav.costs') },
      { key: 'history', path: '/history', icon: 'fa-regular fa-calendar-days', label: t('nav.history') },
      { key: 'history-v2', path: '/history-v2', icon: 'fa-solid fa-timeline', label: t('nav.historyV2') },
    ];

    return html`
      <div class="smf-sidebar-backdrop" @click=${() => store.setMobileSidebarOpen(false)}></div>
      <aside class="smf-sidebar" aria-label="Main Navigation">
        <a
          href="/home"
          class="smf-sidebar-brand"
          @click=${(e) => {
            e.preventDefault();
            this._navigate('/home');
          }}
        >
          <img
            src="/assets/aistudio/image_c25c3908.png"
            alt="SeeMeForward"
            class="smf-sidebar-logo"
          />
          <span class="smf-brand-text">${t('common.brandName')}</span>
        </a>

        <button
          type="button"
          class="smf-sidebar-toggle-btn"
          @click=${() => store.toggleSidebar()}
          aria-label="${t('nav.toggleSidebar')}"
          title="${t('nav.toggleSidebar')}"
        >
          <i class="fa-solid ${this.collapsed ? 'fa-chevron-right' : 'fa-chevron-left'}"></i>
        </button>

        <nav class="smf-sidebar-nav">
          ${items.map((item) => {
            const active = this._isNavActive(item.key);
            return html`
              <a
                href="${item.path}"
                class="smf-nav-link ${active ? 'is-active' : ''}"
                title="${this.collapsed ? item.label : ''}"
                @click=${(e) => {
                  e.preventDefault();
                  this._navigate(item.path);
                }}
              >
                <i class="${item.icon} smf-nav-icon"></i>
                <span class="smf-nav-label">${item.label}</span>
              </a>
            `;
          })}
        </nav>

        <div class="p-3 mt-auto smf-sidebar-footer-card">
          <div
            class="p-3 rounded-3 border"
            style="background-color: #fafbfc; border-color: #ebeef3 !important;"
          >
            <div class="d-flex align-items-center gap-2 mb-1">
              <i class="fa-solid fa-graduation-cap text-primary small"></i>
              <span class="fw-semibold text-dark" style="font-size: 0.78rem;">Penn State Univ.</span>
            </div>
            <div class="text-muted" style="font-size: 0.74rem;">
              ${t('nav.profileRole')}
            </div>
          </div>
        </div>
      </aside>
    `;
  }
}

customElements.define('smf-sidebar', SmfSidebar);
