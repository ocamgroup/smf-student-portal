import { LitElement, html, css } from 'lit';
import { store } from '../state/store.js';
import { t } from '../i18n/index.js';

export class SmfGlobalLoader extends LitElement {
  static properties = {
    isLoading: { type: Boolean, state: true },
    language: { type: String, state: true },
  };

  static styles = css`
    :host {
      display: block;
    }

    .loader-bar-track {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 3.5px;
      z-index: 2000;
      pointer-events: none;
      opacity: 0;
      background-color: rgba(217, 119, 6, 0.16);
      transition: opacity 0.16s ease;
    }

    .loader-bar-track.is-active {
      opacity: 1;
    }

    .loader-bar-fill {
      height: 100%;
      width: 38%;
      background: linear-gradient(90deg, #f59e0b 0%, #d97706 55%, #b45309 100%);
      box-shadow: 0 0 10px rgba(217, 119, 6, 0.55);
      border-radius: 0 999px 999px 0;
      animation: smf-indeterminate 1.05s cubic-bezier(0.4, 0, 0.2, 1) infinite;
    }

    .loader-pill {
      position: fixed;
      top: 14px;
      left: 50%;
      transform: translate(-50%, -16px);
      z-index: 2001;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.42rem 0.9rem;
      border-radius: 999px;
      background-color: #ffffff;
      border: 1px solid rgba(217, 119, 6, 0.3);
      box-shadow: 0 6px 20px rgba(67, 89, 113, 0.18);
      color: #384551;
      font-family: 'Public Sans', system-ui, sans-serif;
      font-size: 0.8rem;
      font-weight: 600;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.18s ease, transform 0.18s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .loader-pill.is-active {
      opacity: 1;
      transform: translate(-50%, 0);
    }

    .spinner {
      width: 14px;
      height: 14px;
      border: 2px solid rgba(217, 119, 6, 0.22);
      border-top-color: #d97706;
      border-radius: 50%;
      animation: smf-spin 0.65s linear infinite;
    }

    @keyframes smf-indeterminate {
      0% {
        transform: translateX(-110%);
      }
      100% {
        transform: translateX(310%);
      }
    }

    @keyframes smf-spin {
      to {
        transform: rotate(360deg);
      }
    }
  `;

  constructor() {
    super();
    this.isLoading = store.getState().isLoading;
    this.language = store.getState().language;
    this._unsub = null;
  }

  connectedCallback() {
    super.connectedCallback();
    this._unsub = store.subscribe((state) => {
      this.isLoading = state.isLoading;
      this.language = state.language;
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._unsub) this._unsub();
  }

  render() {
    return html`
      <div class="loader-bar-track ${this.isLoading ? 'is-active' : ''}" aria-hidden="true">
        <div class="loader-bar-fill"></div>
      </div>
      <div
        class="loader-pill ${this.isLoading ? 'is-active' : ''}"
        role="status"
        aria-live="polite"
      >
        <span class="spinner" aria-hidden="true"></span>
        <span>${t('common.loading')}</span>
      </div>
    `;
  }
}

customElements.define('smf-global-loader', SmfGlobalLoader);
