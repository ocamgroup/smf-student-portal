import { httpClient } from './httpClient.js';

export const profileService = {
  async getProfile() {
    const response = await httpClient.get('/profile');
    return response.data;
  },
};
