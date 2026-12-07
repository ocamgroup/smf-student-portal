// Register shared Lit components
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

// Initialize SPA router
import { router } from './router/router.js';

router.init();
