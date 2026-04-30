import api from "./api";

export const memoryService = {
  async getAll() {
    const res = await api.get("/api/v1/memories/");
    return res.data;
  },

  async getByDate(date) {
    try {
      const res = await api.get(`/api/v1/memories/${date}`);
      return res.data;
    } catch (error) {
      if (error.response && error.response.status === 404) {
        return null;
      }
      throw error;
    }
  },

  async save(date, content) {
    const res = await api.post("/api/v1/memories/", { date, content });
    return res.data;
  },

  async delete(id) {
    const res = await api.delete(`/api/v1/memories/${id}`);
    return res.data;
  },

  async deleteByDate(date) {
    const res = await api.delete(`/api/v1/memories/date/${date}`);
    return res.data;
  },

  async update(id, content) {
    const res = await api.patch(`/api/v1/memories/${id}`, { content });
    return res.data;
  }
};
