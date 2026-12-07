import { LitElement, html } from 'lit';
import { store } from '../state/store.js';
import { SUPPORTED_LANGUAGES, setLanguage, t } from '../i18n/index.js';

export class SmfLanguageSwitcher extends LitElement {
  static properties = {
    language: { type: String, state: true },
    isOpen: { type: Boolean, state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.language = store.getState().language;
    this.isOpen = false;
    this._unsub = null;
    this._handleOutsideClick = this._handleOutsideClick.bind(this);
    this._handleKeyDown = this._handleKeyDown.bind(this);
  }

  connectedCallback() {
    super.connectedCallback();
    this._unsub = store.subscribe((state) => {
      this.language = state.language;
    });
    document.addEventListener('click', this._handleOutsideClick);
    document.addEventListener('keydown', this._handleKeyDown);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._unsub) this._unsub();
    document.removeEventListener('click', this._handleOutsideClick);
    document.removeEventListener('keydown', this._handleKeyDown);
  }

  _handleOutsideClick(e) {
    if (this.isOpen && !this.contains(e.target)) {
      this.isOpen = false;
    }
  }

  _handleKeyDown(e) {
    if (this.isOpen && e.key === 'Escape') {
      this.isOpen = false;
    }
  }

  _toggleDropdown(e) {
    e.stopPropagation();
    this.isOpen = !this.isOpen;
  }

  _selectLanguage(code) {
    setLanguage(code);
    this.isOpen = false;
  }

  render() {
    return html`
      <div class="smf-dropdown-wrapper">
        <button
          type="button"
          class="smf-icon-btn ${this.isOpen ? 'is-open' : ''}"
          @click=${this._toggleDropdown}
          aria-label="${t('languages.label')}"
          aria-expanded="${this.isOpen ? 'true' : 'false'}"
          aria-haspopup="menu"
          title="${t('languages.label')}"
        >
          <i class="fa-solid fa-globe fs-5"></i>
        </button>

        ${this.isOpen
          ? html`
              <div
                class="smf-dropdown-panel smf-lang-panel"
                role="menu"
                aria-label="${t('languages.label')}"
              >
                ${SUPPORTED_LANGUAGES.map((lang) => {
                  const isActive = this.language === lang.code;
                  return html`
                    <button
                      type="button"
                      role="menuitemradio"
                      aria-checked="${isActive ? 'true' : 'false'}"
                      class="smf-lang-option ${isActive ? 'is-active' : ''}"
                      @click=${() => this._selectLanguage(lang.code)}
                    >
                      <span>${lang.label}</span>
                    </button>
                  `;
                })}
              </div>
            `
          : ''}
      </div>
    `;
  }
}

customElements.define('smf-language-switcher', SmfLanguageSwitcher);
