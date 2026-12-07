import { httpClient } from './httpClient.js';
import { store } from '../state/store.js';

export const authService = {
  async login({ email, password, rememberMe = true }) {
    const response = await httpClient.post('/auth/login', { email, password });
    const { user, token } = response.data;
    store.setUser({ ...user, token }, rememberMe);
    return user;
  },

  async recoverPassword({ email }) {
    const response = await httpClient.post('/auth/recover-password', { email });
    return response.data;
  },

  async changePassword({ currentPassword, newPassword }) {
    const response = await httpClient.post('/auth/change-password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  },

  logout() {
    store.clearUser();
  },

  async resetDemoData() {
    const response = await httpClient.post('/demo/reset');
    return response.data;
  },
};
