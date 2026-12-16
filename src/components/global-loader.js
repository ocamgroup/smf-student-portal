import { LitElement, html, css } from 'lit';
import { store } from '../state/store.js';
import { t } from '../i18n/index.js';
import './loader-logo-smf.js';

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
      z-index: 2002;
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

    .loader-overlay {
      position: fixed;
      inset: 0;
      z-index: 2000;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: rgba(248, 250, 252, 0.78);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition: opacity 0.2s ease, visibility 0.2s ease;
    }

    .loader-overlay.is-active {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
    }

    @keyframes smf-indeterminate {
      0% {
        transform: translateX(-110%);
      }
      100% {
        transform: translateX(310%);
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
        class="loader-overlay ${this.isLoading ? 'is-active' : ''}"
        role="status"
        aria-live="polite"
        aria-hidden=${!this.isLoading}
      >
        <loader-logo-smf
          size="min(46vw, 180px)"
          label=${t('common.loading')}
          ?paused=${!this.isLoading}
        ></loader-logo-smf>
      </div>
    `;
  }
}

customElements.define('smf-global-loader', SmfGlobalLoader);
