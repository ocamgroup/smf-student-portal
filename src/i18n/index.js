import en from './en.js';
import es from './es.js';
import { store } from '../state/store.js';

const dictionaries = { en, es };

export const SUPPORTED_LANGUAGES = [
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'es', short: 'ES', label: 'Español' },
];

function resolvePath(obj, keyPath) {
  return keyPath.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

/**
 * Translates a dot-delimited key using the active store language (defaults to 'en').
 * Supports `{param}` interpolation.
 */
export function t(key, params = {}) {
  const lang = store.getState().language || 'en';
  const dict = dictionaries[lang] || dictionaries.en;
  let value = resolvePath(dict, key);
  if (value === undefined) {
    value = resolvePath(dictionaries.en, key);
  }
  if (typeof value !== 'string') {
    return key;
  }
  return value.replace(/\{(\w+)\}/g, (_, token) =>
    params[token] !== undefined ? String(params[token]) : `{${token}}`
  );
}

export function getLanguage() {
  return store.getState().language || 'en';
}

export function setLanguage(lang) {
  store.setLanguage(lang);
}

/**
 * Returns the locale format settings defined in the active translation file (or specified lang).
 */
export function getFormatConfig(lang) {
  const activeLang = lang || getLanguage();
  const dict = dictionaries[activeLang] || dictionaries.en;
  return {
    ...dictionaries.en.format,
    ...(dict.format || {}),
  };
}

/**
 * Global number formatter driven by the active language's translation format config.
 * Supports decimals / minDecimals / maxDecimals, prefix (e.g. '$'), suffix (e.g. '%'), and lang override.
 */
export function formatNumber(value, options = {}) {
  const {
    decimals = 2,
    minDecimals,
    maxDecimals,
    prefix = '',
    suffix = '',
    fallback = null,
    lang,
  } = options;

  const fallbackText = fallback !== null ? fallback : t('common.na');
  if (value === null || value === undefined || value === '') {
    return fallbackText;
  }

  const num = Number(value);
  if (Number.isNaN(num) || !Number.isFinite(num)) {
    return fallbackText;
  }

  const { thousandsSeparator, decimalSeparator } = getFormatConfig(lang);
  const sign = num < 0 ? '-' : '';
  const absNum = Math.abs(num);

  let fixedStr;
  if (minDecimals !== undefined || maxDecimals !== undefined) {
    const minD = minDecimals ?? 0;
    const maxD = maxDecimals ?? Math.max(minD, 2);
    fixedStr = absNum.toFixed(maxD);
    if (maxD > minD) {
      const [intPart, rawDec = ''] = fixedStr.split('.');
      let trimmedDec = rawDec.replace(/0+$/, '');
      if (trimmedDec.length < minD) {
        trimmedDec = trimmedDec.padEnd(minD, '0');
      }
      fixedStr = trimmedDec ? `${intPart}.${trimmedDec}` : intPart;
    }
  } else {
    fixedStr = absNum.toFixed(decimals);
  }

  const [intPart, decPart] = fixedStr.split('.');
  const groupedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, thousandsSeparator);
  const formatted = decPart !== undefined ? `${groupedInt}${decimalSeparator}${decPart}` : groupedInt;

  return `${sign}${prefix}${formatted}${suffix}`;
}

/**
 * Global date formatter driven by the active language's translation format config.
 * Parses Date objects, ISO 'YYYY-MM-DD', and stored 'MM/DD/YYYY' strings.
 */
export function formatDate(value, options = {}) {
  const { fallback = null, lang } = options;
  const fallbackText = fallback !== null ? fallback : t('common.na');

  if (!value) return fallbackText;

  let year;
  let month;
  let day;

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return fallbackText;
    year = value.getFullYear();
    month = value.getMonth() + 1;
    day = value.getDate();
  } else if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return fallbackText;

    const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/);
    const slashMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);

    if (isoMatch) {
      year = Number(isoMatch[1]);
      month = Number(isoMatch[2]);
      day = Number(isoMatch[3]);
    } else if (slashMatch) {
      month = Number(slashMatch[1]);
      day = Number(slashMatch[2]);
      year = Number(slashMatch[3]);
    } else {
      const parsed = new Date(trimmed);
      if (Number.isNaN(parsed.getTime())) return trimmed;
      year = parsed.getFullYear();
      month = parsed.getMonth() + 1;
      day = parsed.getDate();
    }
  } else {
    return fallbackText;
  }

  if (!year || !month || !day) return fallbackText;

  const { dateFormat } = getFormatConfig(lang);
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  const yyyy = String(year);

  return dateFormat.replace('YYYY', yyyy).replace('MM', mm).replace('DD', dd);
}

// Initialize document lang on startup
document.documentElement.lang = getLanguage();
