import { httpClient } from './httpClient.js';

export const gradesService = {
  async getPeriods() {
    const response = await httpClient.get('/grades/periods');
    return response.data;
  },

  async getPeriodById(periodId) {
    const response = await httpClient.get(`/grades/periods/${encodeURIComponent(periodId)}`);
    return response.data;
  },

  async submitPeriod(periodId, payload) {
    const response = await httpClient.post(
      `/grades/periods/${encodeURIComponent(periodId)}/submit`,
      payload
    );
    return response.data;
  },
};
