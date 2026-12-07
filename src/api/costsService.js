import { httpClient } from './httpClient.js';

export const costsService = {
  async getPeriods() {
    const response = await httpClient.get('/costs/periods');
    return response.data;
  },

  async getPeriodById(periodId) {
    const response = await httpClient.get(`/costs/periods/${encodeURIComponent(periodId)}`);
    return response.data;
  },

  async submitPeriod(periodId, payload) {
    const response = await httpClient.post(
      `/costs/periods/${encodeURIComponent(periodId)}/submit`,
      payload
    );
    return response.data;
  },
};
