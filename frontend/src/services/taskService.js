import api from './api';

export const taskService = {
  async checkHealth() {
    const response = await api.get('/health');
    return response.data;
  },

  async getTasks({ filter = 'all', search = '', sortBy = 'createdAt_desc' } = {}) {
    const params = { filter, sortBy };
    if (search && search.trim()) {
      params.search = search.trim();
    }
    const response = await api.get('/tasks', { params });
    return response.data;
  },

  async getStats() {
    const response = await api.get('/tasks/stats');
    return response.data;
  },

  async getTaskById(id) {
    const response = await api.get(`/tasks/${id}`);
    return response.data;
  },

  async createTask(payload) {
    const response = await api.post('/tasks', payload);
    return response.data;
  },

  async updateTask(id, payload) {
    const response = await api.put(`/tasks/${id}`, payload);
    return response.data;
  },

  async updateTaskStatus(id, isCompleted) {
    const response = await api.patch(`/tasks/${id}/status`, { isCompleted });
    return response.data;
  },

  async deleteTask(id) {
    const response = await api.delete(`/tasks/${id}`);
    return response.data;
  },
};

