/**
 * Centralized reactive application store (Pub/Sub pattern).
 * Manages session state, language preference, global loader concurrency counter,
 * sidebar responsiveness, unread notifications, and toast notifications.
 */

const AUTH_STORAGE_KEY = 'smf_auth_session';
const LANG_STORAGE_KEY = 'smf_lang';
const SIDEBAR_STORAGE_KEY = 'smf_sidebar_collapsed';

function readInitialUser() {
  try {
    const localRaw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (localRaw) return JSON.parse(localRaw);
    const sessionRaw = sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (sessionRaw) return JSON.parse(sessionRaw);
  } catch {
    // Ignore storage access errors
  }
  return null;
}

function readInitialLanguage() {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'es') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

function readInitialSidebarCollapsed() {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

class AppStore {
  constructor() {
    this._listeners = new Set();
    this._activeLoads = 0;
    this._stopLoaderTimer = null;
    this._toastSeq = 0;

    this.state = {
      user: readInitialUser(),
      language: readInitialLanguage(),
      isLoading: false,
      activeLoads: 0,
      sidebarCollapsed: readInitialSidebarCollapsed(),
      mobileSidebarOpen: false,
      unreadNotificationsCount: 0,
      toasts: [],
      route: {
        path: '/home',
        name: 'home',
        params: {},
        query: {},
      },
    };
  }

  getState() {
    return this.state;
  }

  subscribe(listener) {
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  _notify() {
    for (const listener of this._listeners) {
      listener(this.state);
    }
  }

  _setState(patch) {
    this.state = { ...this.state, ...patch };
    this._notify();
  }

  // --- Global Loader Management (concurrency-safe, anti-flicker) ---

  startLoading() {
    if (this._stopLoaderTimer) {
      clearTimeout(this._stopLoaderTimer);
      this._stopLoaderTimer = null;
    }
    this._activeLoads += 1;
    this._setState({
      activeLoads: this._activeLoads,
      isLoading: true,
    });
  }

  stopLoading() {
    this._activeLoads = Math.max(0, this._activeLoads - 1);
    if (this._activeLoads > 0) {
      this._setState({ activeLoads: this._activeLoads });
      return;
    }

    // Small settle delay prevents flicker across chained route/API calls
    this._stopLoaderTimer = setTimeout(() => {
      this._stopLoaderTimer = null;
      if (this._activeLoads === 0) {
        this._setState({ activeLoads: 0, isLoading: false });
      }
    }, 150);
  }

  /**
   * Processes a selected File while activating the global loading indicator.
   */
  async processFileWithLoader(file) {
    if (!file) return null;
    this.startLoading();
    try {
      const metadata = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          // Minimum brief visual confirmation of file processing
          setTimeout(() => {
            resolve({
              name: file.name,
              size: file.size,
              type: file.type || 'application/octet-stream',
              lastModified: file.lastModified,
            });
          }, 260);
        };
        reader.onerror = () => reject(new Error('File read error'));
        reader.readAsArrayBuffer(file.slice(0, 65536));
      });
      return metadata;
    } finally {
      this.stopLoading();
    }
  }

  // --- Session / Auth ---

  setUser(user, rememberMe = true) {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
      const serialized = JSON.stringify(user);
      if (rememberMe) {
        localStorage.setItem(AUTH_STORAGE_KEY, serialized);
      } else {
        sessionStorage.setItem(AUTH_STORAGE_KEY, serialized);
      }
    } catch {
      // Ignore storage errors
    }
    this._setState({ user });
  }

  clearUser() {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    this._setState({ user: null, mobileSidebarOpen: false });
  }

  // --- Internationalization ---

  setLanguage(lang) {
    if (lang !== 'en' && lang !== 'es') return;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
    document.documentElement.lang = lang;
    this._setState({ language: lang });
  }

  // --- Navigation & Layout ---

  setRoute(route) {
    this._setState({ route, mobileSidebarOpen: false });
  }

  toggleSidebar() {
    const next = !this.state.sidebarCollapsed;
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
    } catch {
      // Ignore storage errors
    }
    this._setState({ sidebarCollapsed: next });
  }

  setMobileSidebarOpen(isOpen) {
    this._setState({ mobileSidebarOpen: Boolean(isOpen) });
  }

  setUnreadNotificationsCount(count) {
    this._setState({ unreadNotificationsCount: Math.max(0, Number(count) || 0) });
  }

  // --- Toasts ---

  addToast({ type = 'success', title = '', message = '', duration = 4500 }) {
    const id = ++this._toastSeq;
    const toast = { id, type, title, message };
    this._setState({ toasts: [...this.state.toasts, toast] });
    if (duration > 0) {
      setTimeout(() => this.removeToast(id), duration);
    }
    return id;
  }

  removeToast(id) {
    this._setState({
      toasts: this.state.toasts.filter((t) => t.id !== id),
    });
  }
}

export const store = new AppStore();
