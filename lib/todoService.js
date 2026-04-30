import api from "./api";

export const todoService = {
  async getAll(filters = {}) {
    const params = new URLSearchParams();
    if (filters.status) params.append("status", filters.status);
    if (filters.priority) params.append("priority", filters.priority);
    if (filters.category_id) params.append("category_id", filters.category_id);
    
    const res = await api.get(`/api/v1/todos/?${params.toString()}`);
    return res.data;
  },

  async getReminders() {
    const res = await api.get("/api/v1/todos/reminders");
    return res.data;
  },

  async getById(id) {
    const res = await api.get(`/api/v1/todos/${id}`);
    return res.data;
  },

  async create(payload) {
    const res = await api.post("/api/v1/todos/", payload);
    return res.data;
  },

  async update(id, payload) {
    const res = await api.put(`/api/v1/todos/${id}`, payload);
    return res.data;
  },

  async delete(id) {
    const res = await api.delete(`/api/v1/todos/${id}`);
    return res.data;
  },
};
