import api from './api';

export const courseService = {
  /**
   * Get all language courses
   */
  async getCourses() {
    return await api.get('/courses');
  },

  /**
   * Get complete course hierarchy (Course -> Chapters -> Units)
   * @param {string} courseId 
   */
  async getCourseById(courseId) {
    return await api.get(`/courses/${courseId}`);
  },

  /**
   * Get single unit with interactive prompts
   * @param {string} unitId 
   */
  async getUnitById(unitId) {
    return await api.get(`/units/${unitId}`);
  },
};

