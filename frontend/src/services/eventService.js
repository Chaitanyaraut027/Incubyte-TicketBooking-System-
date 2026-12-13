import api from './api.js';

export const eventService = {
  async getUpcoming() {
    const { data } = await api.get('/events');
    return data.data;
  },

  async search(filters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value);
      }
    });
    const { data } = await api.get(`/events/search?${params.toString()}`);
    return data.data;
  },

  async create(payload) {
    const { data } = await api.post('/events', payload);
    return data.data;
  },

  async update(id, payload) {
    const { data } = await api.put(`/events/${id}`, payload);
    return data.data;
  },

  async remove(id) {
    const { data } = await api.delete(`/events/${id}`);
    return data;
  },
};
