import { store } from '../state/store.js';

const ROUTES = [
  { name: 'login', path: '/login', publicOnly: true },
  { name: 'recover-password', path: '/recover-password', publicOnly: true },
  { name: 'home', path: '/home', requiresAuth: true },
  { name: 'grades', path: '/grades', requiresAuth: true },
  { name: 'submit-grade', path: '/grades/:periodId/submit', requiresAuth: true },
  { name: 'costs', path: '/costs', requiresAuth: true },
  { name: 'submit-cost', path: '/costs/:periodId/submit', requiresAuth: true },
  { name: 'history', path: '/history', requiresAuth: true },
  { name: 'history-v2', path: '/history-v2', requiresAuth: true },
  { name: 'profile', path: '/profile', requiresAuth: true },
  { name: 'change-password', path: '/change-password', requiresAuth: true },
];

function compilePattern(pattern) {
  const paramNames = [];
  const regexStr = pattern.replace(/:([^/]+)/g, (_, paramName) => {
    paramNames.push(paramName);
    return '([^/]+)';
  });
  return {
    regex: new RegExp(`^${regexStr}/?$`),
    paramNames,
  };
}

const compiledRoutes = ROUTES.map((route) => ({
  ...route,
  ...compilePattern(route.path),
}));

function normalizeInputPath(rawPath) {
  let path = rawPath || '/';
  // Support hash URLs like #/grades if entered manually
  if (path.startsWith('#')) {
    path = path.slice(1) || '/';
  }
  if (!path.startsWith('/')) {
    path = `/${path}`;
  }
  if (path.length > 1 && path.endsWith('/')) {
    path = path.slice(0, -1);
  }
  return path;
}

function matchRoute(pathname) {
  const cleanPath = normalizeInputPath(pathname);
  for (const route of compiledRoutes) {
    const match = cleanPath.match(route.regex);
    if (match) {
      const params = {};
      route.paramNames.forEach((name, idx) => {
        params[name] = decodeURIComponent(match[idx + 1]);
      });
      return { ...route, matchedPath: cleanPath, params };
    }
  }
  return null;
}

function getCurrentBrowserPath() {
  if (window.location.hash && window.location.hash.startsWith('#/')) {
    return normalizeInputPath(window.location.hash.slice(1));
  }
  return normalizeInputPath(window.location.pathname);
}

class SpaRouter {
  constructor() {
    this._initialized = false;
  }

  init() {
    if (this._initialized) return;
    this._initialized = true;

    window.addEventListener('popstate', () => {
      this.resolveCurrentLocation({ push: false });
    });

    window.addEventListener('hashchange', () => {
      if (window.location.hash.startsWith('#/')) {
        this.navigate(window.location.hash.slice(1), { replace: true });
      }
    });

    this.resolveCurrentLocation({ push: false });
  }

  navigate(targetPath, { replace = false } = {}) {
    const [pathPart, queryPart] = normalizeInputPath(targetPath).split('?');
    const fullUrl = queryPart ? `${pathPart}?${queryPart}` : pathPart;
    const currentFull = `${window.location.pathname}${window.location.search}`;

    if (currentFull !== fullUrl) {
      if (replace) {
        window.history.replaceState({}, '', fullUrl);
      } else {
        window.history.pushState({}, '', fullUrl);
      }
    }

    this.resolveCurrentLocation({ push: false });
  }

  resolveCurrentLocation({ push = false } = {}) {
    const isAuthenticated = Boolean(store.getState().user);
    const rawPath = getCurrentBrowserPath();

    // Default entry route redirection
    if (rawPath === '/') {
      this.navigate(isAuthenticated ? '/home' : '/login', { replace: true });
      return;
    }

    const matched = matchRoute(rawPath);

    if (!matched) {
      this.navigate(isAuthenticated ? '/home' : '/login', { replace: true });
      return;
    }

    // Auth route guards
    if (matched.requiresAuth && !isAuthenticated) {
      const redirectParam = encodeURIComponent(matched.matchedPath);
      this.navigate(`/login?redirect=${redirectParam}`, { replace: true });
      return;
    }

    if (matched.publicOnly && isAuthenticated) {
      this.navigate('/home', { replace: true });
      return;
    }

    const query = {};
    const searchParams = new URLSearchParams(window.location.search);
    for (const [k, v] of searchParams.entries()) {
      query[k] = v;
    }

    // Activate global loader on every route change
    store.startLoading();
    store.setRoute({
      path: matched.matchedPath,
      name: matched.name,
      params: matched.params,
      query,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });

    setTimeout(() => {
      store.stopLoading();
    }, 180);

    if (push) {
      window.history.pushState({}, '', matched.matchedPath);
    }
  }
}

export const router = new SpaRouter();
