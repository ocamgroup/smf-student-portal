import { LitElement, html } from 'lit';
import { store } from '../state/store.js';

export class SmfToastContainer extends LitElement {
  static properties = {
    toasts: { type: Array, state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.toasts = store.getState().toasts;
    this._unsub = null;
  }

  connectedCallback() {
    super.connectedCallback();
    this._unsub = store.subscribe((state) => {
      this.toasts = state.toasts;
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._unsub) this._unsub();
  }

  _getToastStyle(type) {
    if (type === 'danger' || type === 'error') {
      return { icon: 'fa-circle-exclamation', color: '#dc2626', bg: '#fef2f2', border: '#fecaca' };
    }
    if (type === 'info') {
      return { icon: 'fa-circle-info', color: '#d97706', bg: '#fffbeb', border: '#fde68a' };
    }
    return { icon: 'fa-circle-check', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' };
  }

  render() {
    if (!this.toasts.length) return html``;
    return html`
      <div class="smf-toast-stack" aria-live="polite">
        ${this.toasts.map((toast) => {
          const style = this._getToastStyle(toast.type);
          return html`
            <div
              class="smf-card p-3 d-flex align-items-start gap-2"
              style="background-color: ${style.bg}; border-color: ${style.border};"
              role="alert"
            >
              <i class="fa-solid ${style.icon} mt-1" style="color: ${style.color};"></i>
              <div class="flex-grow-1 min-w-0">
                ${toast.title ? html`<div class="fw-semibold text-dark small">${toast.title}</div>` : ''}
                ${toast.message ? html`<div class="text-muted small">${toast.message}</div>` : ''}
              </div>
              <button
                type="button"
                class="btn-close btn-sm flex-shrink-0"
                aria-label="Close"
                @click=${() => store.removeToast(toast.id)}
              ></button>
            </div>
          `;
        })}
      </div>
    `;
  }
}

customElements.define('smf-toast-container', SmfToastContainer);
