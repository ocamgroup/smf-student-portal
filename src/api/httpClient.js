import axios from 'axios';
import { store } from '../state/store.js';
import {
  DEMO_CREDENTIALS,
  SCHOLARSHIP_PROFILE,
  MMP_RANGES,
  computeMmpFromAvgGrade,
  loadDatabase,
  saveDatabase,
  resetDatabase,
} from './mockData.js';
import { formatNumber } from '../i18n/index.js';

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function formatTodayMmDdYyyy() {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${mm}/${dd}/${yyyy}`;
}

function createResponse(config, status, data) {
  return {
    data,
    status,
    statusText: status >= 200 && status < 300 ? 'OK' : 'Error',
    headers: { 'content-type': 'application/json' },
    config,
  };
}

function createAxiosError(config, status, message) {
  const err = new axios.AxiosError(
    message,
    status >= 500 ? 'ERR_BAD_RESPONSE' : 'ERR_BAD_REQUEST',
    config,
    null,
    createResponse(config, status, { message })
  );
  return err;
}

/**
 * Computes `isFirstPending` flag strictly for the lowest sequential pending period.
 */
function enrichPeriodList(periods, domainKey) {
  const sortedAsc = [...periods].sort((a, b) => a.periodNumber - b.periodNumber);
  const firstPending = sortedAsc.find((p) => p[domainKey]?.status === 'pending');
  const firstPendingId = firstPending ? firstPending.id : null;

  return sortedAsc.map((p) => ({
    ...p,
    isFirstPending: p.id === firstPendingId,
  }));
}

async function mockAdapter(config) {
  const method = (config.method || 'get').toUpperCase();
  const url = (config.url || '').replace(/^\/api/, '');
  const payload = typeof config.data === 'string' ? JSON.parse(config.data || '{}') : config.data || {};

  // Simulated realistic API latency
  await delay(260 + Math.floor(Math.random() * 140));

  // --- Auth Endpoints ---
  if (method === 'POST' && url === '/auth/login') {
    const email = (payload.email || '').trim().toLowerCase();
    const password = payload.password || '';
    const db = loadDatabase();
    const expectedPassword = db.authPassword || DEMO_CREDENTIALS.password;
    if (email === DEMO_CREDENTIALS.email.toLowerCase() && password === expectedPassword) {
      return createResponse(config, 200, {
        token: 'smf-demo-jwt-token-2026',
        user: SCHOLARSHIP_PROFILE,
      });
    }
    throw createAxiosError(config, 401, 'Invalid credentials');
  }

  if (method === 'POST' && url === '/auth/recover-password') {
    const email = (payload.email || '').trim();
    if (!email || !email.includes('@')) {
      throw createAxiosError(config, 400, 'Invalid email');
    }
    return createResponse(config, 200, { ok: true, email });
  }

  if (method === 'POST' && url === '/auth/change-password') {
    const db = loadDatabase();
    const currentPassword = payload.currentPassword || '';
    const newPassword = payload.newPassword || '';
    const expectedPassword = db.authPassword || DEMO_CREDENTIALS.password;
    if (currentPassword !== expectedPassword) {
      throw createAxiosError(config, 400, 'Current password is incorrect');
    }
    if (newPassword.length < 8) {
      throw createAxiosError(config, 400, 'New password must be at least 8 characters');
    }
    db.authPassword = newPassword;
    saveDatabase(db);
    return createResponse(config, 200, { ok: true });
  }

  // --- Demo Reset ---
  if (method === 'POST' && url === '/demo/reset') {
    const db = resetDatabase();
    return createResponse(config, 200, { ok: true, periodsCount: db.periods.length });
  }

  // --- Grades Endpoints ---
  if (method === 'GET' && url === '/grades/periods') {
    const db = loadDatabase();
    const enriched = enrichPeriodList(db.periods, 'grade');
    return createResponse(config, 200, {
      student: SCHOLARSHIP_PROFILE,
      ranges: MMP_RANGES,
      periods: enriched,
    });
  }

  const gradeDetailMatch = url.match(/^\/grades\/periods\/([^/]+)$/);
  if (method === 'GET' && gradeDetailMatch) {
    const periodId = decodeURIComponent(gradeDetailMatch[1]);
    const db = loadDatabase();
    const enriched = enrichPeriodList(db.periods, 'grade');
    const period = enriched.find((p) => p.id === periodId);
    if (!period) throw createAxiosError(config, 404, 'Period not found');
    return createResponse(config, 200, {
      student: SCHOLARSHIP_PROFILE,
      ranges: MMP_RANGES,
      period,
    });
  }

  const gradeSubmitMatch = url.match(/^\/grades\/periods\/([^/]+)\/submit$/);
  if (method === 'POST' && gradeSubmitMatch) {
    const periodId = decodeURIComponent(gradeSubmitMatch[1]);
    const db = loadDatabase();
    const enriched = enrichPeriodList(db.periods, 'grade');
    const targetInfo = enriched.find((p) => p.id === periodId);

    if (!targetInfo) throw createAxiosError(config, 404, 'Period not found');
    if (!targetInfo.isFirstPending) {
      throw createAxiosError(config, 409, 'Only the first pending period can be submitted');
    }

    const avgGrades = Number(payload.avgGrades);
    const calc = computeMmpFromAvgGrade(avgGrades);
    const dateSent = formatTodayMmDdYyyy();

    const idx = db.periods.findIndex((p) => p.id === periodId);
    db.periods[idx] = {
      ...db.periods[idx],
      grade: {
        status: 'in_review',
        dateSent,
        avgGrades: Number(avgGrades.toFixed(2)),
        stGrade: calc.stGrade,
        percentMmp: calc.percentMmp,
        mmp: calc.mmp,
        scholarshipAmount: calc.scholarshipAmount,
        supportFile: payload.supportFile,
        detail: payload.detail.trim(),
      },
    };

    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      type: 'grade_approved',
      icon: 'fa-paper-plane',
      customTitle: {
        en: `Grades submitted for ${periodId}`,
        es: `Notas enviadas para ${periodId}`,
      },
      customBody: {
        en: `Avg. Grade ${formatNumber(avgGrades, { lang: 'en' })} (${formatNumber(calc.percentMmp, {
          minDecimals: 0,
          maxDecimals: 2,
          suffix: '%',
          lang: 'en',
        })} MMP) is now under review.`,
        es: `Promedio ${formatNumber(avgGrades, { lang: 'es' })} (${formatNumber(calc.percentMmp, {
          minDecimals: 0,
          maxDecimals: 2,
          suffix: '%',
          lang: 'es',
        })} MMP) está ahora en revisión.`,
      },
      route: '/grades',
      createdAt: 'Just now',
      read: false,
    });

    saveDatabase(db);
    return createResponse(config, 200, { period: db.periods[idx] });
  }

  // --- Costs Endpoints ---
  if (method === 'GET' && url === '/costs/periods') {
    const db = loadDatabase();
    const enriched = enrichPeriodList(db.periods, 'costs');
    return createResponse(config, 200, {
      student: SCHOLARSHIP_PROFILE,
      periods: enriched,
    });
  }

  const costDetailMatch = url.match(/^\/costs\/periods\/([^/]+)$/);
  if (method === 'GET' && costDetailMatch) {
    const periodId = decodeURIComponent(costDetailMatch[1]);
    const db = loadDatabase();
    const enriched = enrichPeriodList(db.periods, 'costs');
    const period = enriched.find((p) => p.id === periodId);
    if (!period) throw createAxiosError(config, 404, 'Period not found');
    return createResponse(config, 200, {
      student: SCHOLARSHIP_PROFILE,
      period,
    });
  }

  const costSubmitMatch = url.match(/^\/costs\/periods\/([^/]+)\/submit$/);
  if (method === 'POST' && costSubmitMatch) {
    const periodId = decodeURIComponent(costSubmitMatch[1]);
    const db = loadDatabase();
    const enriched = enrichPeriodList(db.periods, 'costs');
    const targetInfo = enriched.find((p) => p.id === periodId);

    if (!targetInfo) throw createAxiosError(config, 404, 'Period not found');
    if (!targetInfo.isFirstPending) {
      throw createAxiosError(config, 409, 'Only the first pending period can be submitted');
    }

    const schoolItems = payload.schoolItems || [];
    const otherItems = payload.otherItems || [];
    const schoolCostTotal = Number(
      schoolItems.reduce((sum, item) => sum + (Number(item.amountUsd) || 0), 0).toFixed(2)
    );
    const otherCostsTotal = Number(
      otherItems.reduce((sum, item) => sum + (Number(item.amountUsd) || 0), 0).toFixed(2)
    );
    const totalUsd = Number((schoolCostTotal + otherCostsTotal).toFixed(2));
    const dateSent = formatTodayMmDdYyyy();

    const idx = db.periods.findIndex((p) => p.id === periodId);
    db.periods[idx] = {
      ...db.periods[idx],
      costs: {
        status: 'in_review',
        dateSent,
        disbursementDate: null,
        schoolCostTotal,
        otherCostsTotal,
        totalUsd,
        comment: (payload.comment || '').trim(),
        schoolItems,
        otherItems,
      },
    };

    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      type: 'cost_disbursed',
      icon: 'fa-receipt',
      customTitle: {
        en: `Costs submitted for ${periodId}`,
        es: `Costos enviados para ${periodId}`,
      },
      customBody: {
        en: `Expense report totaling ${formatNumber(totalUsd, { prefix: '$', lang: 'en' })} US$ is in review.`,
        es: `Reporte de gastos por ${formatNumber(totalUsd, { prefix: '$', lang: 'es' })} US$ está en revisión.`,
      },
      route: '/costs',
      createdAt: 'Just now',
      read: false,
    });

    saveDatabase(db);
    return createResponse(config, 200, { period: db.periods[idx] });
  }

  // --- History Endpoint ---
  if (method === 'GET' && url === '/history') {
    const db = loadDatabase();
    return createResponse(config, 200, {
      student: SCHOLARSHIP_PROFILE,
      periods: [...db.periods].sort((a, b) => a.periodNumber - b.periodNumber),
    });
  }

  // --- Profile & Application Endpoint (Read-only) ---
  if (method === 'GET' && url === '/profile') {
    const db = loadDatabase();
    return createResponse(config, 200, {
      student: SCHOLARSHIP_PROFILE,
      profile: db.applicationProfile,
    });
  }

  // --- Notifications Endpoints ---
  if (method === 'GET' && url === '/notifications') {
    const db = loadDatabase();
    return createResponse(config, 200, {
      notifications: db.notifications,
      unreadCount: db.notifications.filter((n) => !n.read).length,
    });
  }

  if (method === 'POST' && url === '/notifications/read-all') {
    const db = loadDatabase();
    db.notifications = db.notifications.map((n) => ({ ...n, read: true }));
    saveDatabase(db);
    return createResponse(config, 200, { notifications: db.notifications, unreadCount: 0 });
  }

  const notifReadMatch = url.match(/^\/notifications\/([^/]+)\/read$/);
  if (method === 'POST' && notifReadMatch) {
    const id = decodeURIComponent(notifReadMatch[1]);
    const db = loadDatabase();
    db.notifications = db.notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    saveDatabase(db);
    return createResponse(config, 200, {
      notifications: db.notifications,
      unreadCount: db.notifications.filter((n) => !n.read).length,
    });
  }

  throw createAxiosError(config, 404, `Mock endpoint not found: ${method} ${url}`);
}

export const httpClient = axios.create({
  baseURL: '/api',
  timeout: 10000,
  adapter: mockAdapter,
});

// Global loader interceptors for all Axios requests
httpClient.interceptors.request.use(
  (config) => {
    if (!config?.skipGlobalLoader) {
      store.startLoading();
    }
    return config;
  },
  (error) => {
    if (!error?.config?.skipGlobalLoader) {
      store.stopLoading();
    }
    return Promise.reject(error);
  }
);

httpClient.interceptors.response.use(
  (response) => {
    if (!response?.config?.skipGlobalLoader) {
      store.stopLoading();
    }
    return response;
  },
  (error) => {
    if (!error?.config?.skipGlobalLoader) {
      store.stopLoading();
    }
    return Promise.reject(error);
  }
);
