import api from './api';

export const progressService = {
  /**
   * Get dynamic dashboard summary (overall %, stats, skills, recent activity)
   */
  async getDashboardSummary() {
    return await api.get('/progress/summary');
  },

  /**
   * Get raw unit progress records for learner
   */
  async getMyProgress() {
    return await api.get('/progress/me');
  },

  /**
   * Update progress for a specific unit (e.g. mark in_progress or completed)
   * @param {string} unitId 
   * @param {string} status ('yet_to_start' | 'in_progress' | 'completed')
   * @param {number} scorePercentage 
   */
  async updateUnitProgress(unitId, status, scorePercentage = 100) {
    return await api.put(`/progress/${unitId}`, {
      status,
      scorePercentage,
    });
  },
};

