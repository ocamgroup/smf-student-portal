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

// Initialize document lang on startup
document.documentElement.lang = getLanguage();
