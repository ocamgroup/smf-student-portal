// Register shared Lit components
import './components/loader-logo-smf.js';
import './components/global-loader.js';
import './components/language-switcher.js';
import './components/notification-bell.js';
import './components/sidebar.js';
import './components/navbar.js';
import './components/period-card.js';
import './components/toast-container.js';
import './components/date-input.js';
import './components/evolution-chart.js';

// Register Lit page components
import './pages/login-page.js';
import './pages/recover-password-page.js';
import './pages/home-page.js';
import './pages/grades-page.js';
import './pages/submit-grade-page.js';
import './pages/costs-page.js';
import './pages/submit-cost-page.js';
import './pages/history-page.js';
import './pages/history-v2-page.js';
import './pages/profile-page.js';
import './pages/change-password-page.js';

// Register root application shell
import './app.js';

// Initialize SPA router and manage initial reload loader
import { store } from './state/store.js';
import { router } from './router/router.js';
import { t } from './i18n/index.js';

router.init();

function dismissInitialLoaderWhenReady() {
  const initialLoader = document.getElementById('smf-initial-loader');
  if (!initialLoader) return;

  const logoLoader = initialLoader.querySelector('loader-logo-smf');
  if (logoLoader) {
    logoLoader.label = t('common.loading');
  }

  let dismissed = false;
  let unsubscribe = null;

  const hide = () => {
    if (dismissed) return;
    dismissed = true;
    if (unsubscribe) unsubscribe();
    initialLoader.classList.add('is-hidden');
    setTimeout(() => initialLoader.remove(), 320);
  };

  const tryHide = () => {
    const pageReady = document.readyState === 'complete';
    const { isLoading } = store.getState();
    if (pageReady && !isLoading) {
      requestAnimationFrame(() => hide());
    }
  };

  unsubscribe = store.subscribe(() => tryHide());
  if (document.readyState !== 'complete') {
    window.addEventListener('load', tryHide, { once: true });
  }
  tryHide();

  // Safety fallback in case an external asset stalls
  setTimeout(hide, 5000);
}

dismissInitialLoaderWhenReady();
