import api from './api';

export const activityService = {
  /**
   * Get recent learning activities timeline
   * @param {number} limit 
   */
  async getMyActivities(limit = 10) {
    return await api.get(`/activity/me?limit=${limit}`);
  },
};

