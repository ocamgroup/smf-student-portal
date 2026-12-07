import { httpClient } from './httpClient.js';

export const historyService = {
  async getAll() {
    const response = await httpClient.get('/history');
    return response.data;
  },
};
