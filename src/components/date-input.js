import { LitElement, html } from 'lit';
import { store } from '../state/store.js';

/**
 * Reusable Lit wrapper around jQWidgets jqxDateTimeInput.
 * Isolates the jQuery-managed DOM node inside an unkeyed host container so Lit
 * reactive updates never overwrite the widget's internal markup, while keeping
 * Bootstrap 5 styling, validation states, and EN/ES localization synchronized.
 *
 * Emits `date-change` CustomEvent with `{ detail: { value: 'YYYY-MM-DD' | '' } }`.
 */
export class SmfDateInput extends LitElement {
  static properties = {
    value: { type: String },
    invalid: { type: Boolean },
    disabled: { type: Boolean },
    language: { type: String, state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.value = '';
    this.invalid = false;
    this.disabled = false;
    this.language = store.getState().language;
    this._widgetEl = null;
    this._initialized = false;
    this._isInternalSync = false;
    this._resizeObserver = null;
    this._unsub = null;
  }

  connectedCallback() {
    super.connectedCallback();
    this.style.display = 'block';
    this.style.width = '100%';

    this._unsub = store.subscribe((state) => {
      if (this.language !== state.language) {
        this.language = state.language;
      }
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._unsub) {
      this._unsub();
      this._unsub = null;
    }
    this._destroyWidget();
  }

  _hasJqx() {
    return Boolean(window.jQuery && window.jQuery.fn && window.jQuery.fn.jqxDateTimeInput);
  }

  _parseIsoDate(isoStr) {
    if (!isoStr || typeof isoStr !== 'string') return null;
    const match = isoStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const date = new Date(year, month, day);
    if (Number.isNaN(date.getTime())) return null;
    return date;
  }

  _formatIsoDate(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  _getLocaleConfig(lang) {
    if (lang === 'es') {
      return {
        formatString: 'dd/MM/yyyy',
        culture: 'es-ES',
        placeHolder: 'dd/mm/aaaa',
      };
    }
    return {
      formatString: 'MM/dd/yyyy',
      culture: 'en-US',
      placeHolder: 'mm/dd/yyyy',
    };
  }

  firstUpdated() {
    if (!this._hasJqx()) return;
    const host = this.querySelector('.smf-jqx-date-host');
    if (!host) return;

    const widgetEl = document.createElement('div');
    host.appendChild(widgetEl);
    this._widgetEl = widgetEl;

    const locale = this._getLocaleConfig(this.language);
    const $ = window.jQuery;
    const initialDate = this._parseIsoDate(this.value);

    $(widgetEl).jqxDateTimeInput({
      width: '100%',
      height: 40,
      buttonSize: 36,
      dropDownWidth: 260,
      dropDownHeight: 235,
      popupZIndex: 3001,
      formatString: locale.formatString,
      culture: locale.culture,
      placeHolder: locale.placeHolder,
      allowNullDate: true,
      value: initialDate,
      showCalendarButton: true,
      enableBrowserBoundsDetection: true,
      disabled: Boolean(this.disabled),
    });

    $(widgetEl).on('valueChanged', (event) => {
      if (this._isInternalSync) return;
      const selectedDate = event?.args?.date ?? $(widgetEl).jqxDateTimeInput('getDate');
      const nextIso = this._formatIsoDate(selectedDate);
      if (nextIso !== (this.value || '')) {
        this.value = nextIso;
        this.dispatchEvent(
          new CustomEvent('date-change', {
            detail: { value: nextIso },
            bubbles: true,
            composed: true,
          })
        );
      }
    });

    this._initialized = true;

    // Ensure accurate arrangement after first browser paint and on container resize
    requestAnimationFrame(() => {
      if (this._initialized && this._widgetEl) {
        try {
          $(this._widgetEl).jqxDateTimeInput('resize', '100%', 40);
        } catch {
          // Ignore if unmounted
        }
      }
    });

    if (typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver(() => {
        if (this._initialized && this._widgetEl && host.offsetWidth > 0) {
          try {
            $(this._widgetEl).jqxDateTimeInput('resize', '100%', 40);
          } catch {
            // Ignore resize errors
          }
        }
      });
      this._resizeObserver.observe(host);
    }
  }

  updated(changed) {
    if (!this._initialized || !this._widgetEl || !this._hasJqx()) return;
    const $ = window.jQuery;
    const $widget = $(this._widgetEl);

    if (changed.has('language')) {
      const locale = this._getLocaleConfig(this.language);
      this._isInternalSync = true;
      try {
        $widget.jqxDateTimeInput({
          culture: locale.culture,
          formatString: locale.formatString,
          placeHolder: locale.placeHolder,
        });
      } finally {
        this._isInternalSync = false;
      }
    }

    if (changed.has('disabled')) {
      $widget.jqxDateTimeInput({ disabled: Boolean(this.disabled) });
    }

    if (changed.has('value')) {
      const currentDate = $widget.jqxDateTimeInput('getDate');
      const currentIso = this._formatIsoDate(currentDate);
      const targetIso = this.value || '';
      if (currentIso !== targetIso) {
        this._isInternalSync = true;
        try {
          $widget.jqxDateTimeInput('setDate', this._parseIsoDate(targetIso));
        } finally {
          this._isInternalSync = false;
        }
      }
    }
  }

  _destroyWidget() {
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    if (this._initialized && this._widgetEl && this._hasJqx()) {
      try {
        const $ = window.jQuery;
        $(this._widgetEl).off('valueChanged');
        $(this._widgetEl).jqxDateTimeInput('destroy');
      } catch {
        // Ignore cleanup errors if element already detached
      }
    }
    this._widgetEl = null;
    this._initialized = false;
  }

  render() {
    if (!this._hasJqx()) {
      return html`
        <input
          type="date"
          class="form-control tabular-nums ${this.invalid ? 'is-invalid' : ''}"
          ?disabled=${this.disabled}
          .value=${this.value || ''}
          @input=${(e) => {
            const val = e.target.value;
            this.value = val;
            this.dispatchEvent(
              new CustomEvent('date-change', {
                detail: { value: val },
                bubbles: true,
                composed: true,
              })
            );
          }}
        />
      `;
    }

    return html`
      <div class="smf-jqx-date-host ${this.invalid ? 'is-invalid' : ''}"></div>
    `;
  }
}

customElements.define('smf-date-input', SmfDateInput);
