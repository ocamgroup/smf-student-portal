import { LitElement, html } from 'lit';
import { store } from '../state/store.js';
import { notificationsService } from '../api/notificationsService.js';
import { router } from '../router/router.js';
import { t, formatDate, formatNumber } from '../i18n/index.js';

export class SmfNotificationBell extends LitElement {
  static properties = {
    isOpen: { type: Boolean, state: true },
    notifications: { type: Array, state: true },
    unreadCount: { type: Number, state: true },
    language: { type: String, state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.isOpen = false;
    this.notifications = [];
    this.unreadCount = store.getState().unreadNotificationsCount;
    this.language = store.getState().language;
    this._unsub = null;
    this._handleOutsideClick = this._handleOutsideClick.bind(this);
  }

  connectedCallback() {
    super.connectedCallback();
    this._unsub = store.subscribe((state) => {
      this.unreadCount = state.unreadNotificationsCount;
      this.language = state.language;
    });
    document.addEventListener('click', this._handleOutsideClick);
    this._loadNotifications();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._unsub) this._unsub();
    document.removeEventListener('click', this._handleOutsideClick);
  }

  _handleOutsideClick(e) {
    if (this.isOpen && !this.contains(e.target)) {
      this.isOpen = false;
    }
  }

  async _loadNotifications() {
    try {
      const res = await notificationsService.getAll();
      this.notifications = res.notifications || [];
    } catch {
      // Ignore error on initial background load
    }
  }

  async _toggleDropdown(e) {
    e.stopPropagation();
    const nextOpen = !this.isOpen;
    this.isOpen = nextOpen;
    if (nextOpen) {
      await this._loadNotifications();
    }
  }

  async _handleItemClick(notif) {
    if (!notif.read) {
      const res = await notificationsService.markAsRead(notif.id);
      this.notifications = res.notifications || [];
    }
    this.isOpen = false;
    if (notif.route) {
      router.navigate(notif.route);
    }
  }

  async _handleMarkAllRead(e) {
    e.stopPropagation();
    const res = await notificationsService.markAllAsRead();
    this.notifications = res.notifications || [];
  }

  _getFormattedParams(notif) {
    const params = { ...(notif.params || {}) };
    if (params.date) {
      params.date = formatDate(params.date, { lang: this.language });
    }
    if (notif.bodyKey === 'notifications.gradeApprovedBody') {
      params.gpa = formatNumber(params.gpa ?? 3.72, { lang: this.language });
      params.percentMmp = formatNumber(params.percentMmp ?? 100, { decimals: 0, lang: this.language });
    }
    if (notif.bodyKey === 'notifications.costDisbursedBody') {
      params.amount = formatNumber(params.amount ?? 16550, { prefix: '$', lang: this.language });
    }
    return params;
  }

  _getNotifTitle(notif) {
    if (notif.customTitle) {
      return notif.customTitle[this.language] || notif.customTitle.en || '';
    }
    return t(notif.titleKey, this._getFormattedParams(notif));
  }

  _getNotifBody(notif) {
    if (notif.customBody) {
      return notif.customBody[this.language] || notif.customBody.en || '';
    }
    return t(notif.bodyKey, this._getFormattedParams(notif));
  }

  render() {
    return html`
      <div class="smf-dropdown-wrapper">
        <button
          type="button"
          class="smf-icon-btn"
          @click=${this._toggleDropdown}
          aria-label="${t('nav.notifications')}"
          aria-expanded="${this.isOpen ? 'true' : 'false'}"
          title="${t('nav.notifications')}"
        >
          <i class="fa-regular fa-bell fs-5"></i>
          ${this.unreadCount > 0
            ? html`<span class="smf-notif-badge tabular-nums">${this.unreadCount}</span>`
            : ''}
        </button>

        ${this.isOpen
          ? html`
              <div class="smf-dropdown-panel smf-notif-panel" role="menu">
                <div class="d-flex align-items-center justify-content-between px-3 py-2 border-bottom">
                  <span class="fw-semibold text-dark small">
                    <i class="fa-regular fa-bell text-primary me-1"></i>
                    ${t('nav.notifications')}
                  </span>
                  ${this.unreadCount > 0
                    ? html`
                        <button
                          type="button"
                          class="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
                          style="font-size: 0.78rem;"
                          @click=${this._handleMarkAllRead}
                        >
                          ${t('nav.markAllRead')}
                        </button>
                      `
                    : ''}
                </div>

                <div style="max-height: 320px; overflow-y: auto;">
                  ${this.notifications.length === 0
                    ? html`
                        <div class="p-4 text-center text-muted small">
                          <i class="fa-regular fa-circle-check fs-4 mb-2 d-block text-primary opacity-75"></i>
                          ${t('nav.noNotifications')}
                        </div>
                      `
                    : this.notifications.map(
                        (notif) => html`
                          <button
                            type="button"
                            class="w-100 text-start border-0 border-bottom px-3 py-2 d-flex gap-3 align-items-start ${notif.read
                              ? 'bg-white'
                              : 'bg-warning-subtle bg-opacity-25'}"
                            style="${notif.read ? '' : 'background-color: rgba(217, 119, 6, 0.06);'} cursor: pointer;"
                            @click=${() => this._handleItemClick(notif)}
                          >
                            <span
                              class="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0 mt-1"
                              style="width: 32px; height: 32px; background-color: rgba(217, 119, 6, 0.14); color: #d97706;"
                            >
                              <i class="fa-solid ${notif.icon || 'fa-bell'} small"></i>
                            </span>
                            <div class="min-w-0 flex-grow-1">
                              <div class="d-flex justify-content-between align-items-baseline gap-2">
                                <span class="fw-semibold text-dark small text-truncate">
                                  ${this._getNotifTitle(notif)}
                                </span>
                                <span class="text-muted flex-shrink-0" style="font-size: 0.7rem;">
                                  ${notif.createdAt}
                                </span>
                              </div>
                              <p class="mb-0 text-muted" style="font-size: 0.78rem; line-height: 1.35;">
                                ${this._getNotifBody(notif)}
                              </p>
                            </div>
                          </button>
                        `
                      )}
                </div>
              </div>
            `
          : ''}
      </div>
    `;
  }
}

customElements.define('smf-notification-bell', SmfNotificationBell);
