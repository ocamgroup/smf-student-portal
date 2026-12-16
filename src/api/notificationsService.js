import { httpClient } from './httpClient.js';
import { store } from '../state/store.js';

export const notificationsService = {
  async getAll() {
    const response = await httpClient.get('/notifications', { skipGlobalLoader: true });
    store.setUnreadNotificationsCount(response.data.unreadCount);
    return response.data;
  },

  async markAsRead(id) {
    const response = await httpClient.post(`/notifications/${encodeURIComponent(id)}/read`, null, {
      skipGlobalLoader: true,
    });
    store.setUnreadNotificationsCount(response.data.unreadCount);
    return response.data;
  },

  async markAllAsRead() {
    const response = await httpClient.post('/notifications/read-all', null, {
      skipGlobalLoader: true,
    });
    store.setUnreadNotificationsCount(response.data.unreadCount);
    return response.data;
  },
};
