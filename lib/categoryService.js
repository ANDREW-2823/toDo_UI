import api from "./api";

export const categoryService = {
  getAll: async () => {
    const res = await api.get("/api/v1/categories/");
    return res.data;
  },

  create: async (data) => {
    const res = await api.post("/api/v1/categories/", data);
    return res.data;
  },

  delete: async (id) => {
    const res = await api.delete(`/api/v1/categories/${id}/`);
    return res.data;
  },
};
