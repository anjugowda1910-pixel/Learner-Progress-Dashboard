import api from './api';

export const authService = {
  /**
   * Log in an existing learner
   * @param {string} email 
   * @param {string} password 
   * @returns {Promise<Object>} { success, token, user }
   */
  async login(email, password) {
    const data = await api.post('/auth/login', { email, password });
    if (data.token) {
      localStorage.setItem('lingotran_token', data.token);
    }
    return data;
  },

  /**
   * Register a new learner
   * @param {string} name 
   * @param {string} email 
   * @param {string} password 
   * @param {string} targetLanguage 
   * @returns {Promise<Object>} { success, token, user }
   */
  async register(name, email, password, targetLanguage = 'Spanish') {
    const data = await api.post('/auth/register', {
      name,
      email,
      password,
      targetLanguage,
    });
    if (data.token) {
      localStorage.setItem('lingotran_token', data.token);
    }
    return data;
  },

  /**
   * Retrieve the currently authenticated learner's profile
   * @returns {Promise<Object>} { success, user }
   */
  async getMe() {
    return await api.get('/auth/me');
  },

  /**
   * Log out learner and remove token from local storage
   */
  logout() {
    localStorage.removeItem('lingotran_token');
  },

  /**
   * Check if a token is present in local storage
   * @returns {boolean}
   */
  hasToken() {
    return !!localStorage.getItem('lingotran_token');
  },
};

