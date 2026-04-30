import api from "./api";
import Cookies from "js-cookie";

export const authService = {
  async register(payload) {
    const res = await api.post("/api/v1/auth/register", payload);
    if (res.data.success) {
      Cookies.set("todo_token", res.data.data.access_token, { expires: 1 });
    }
    return res.data;
  },

  async login(payload) {
    const res = await api.post("/api/v1/auth/login", payload);
    if (res.data.success) {
      Cookies.set("todo_token", res.data.data.access_token, { expires: 1 });
    }
    return res.data;
  },

  async getMe() {
    const res = await api.get("/api/v1/auth/me");
    return res.data.data;
  },

  async updateMe(payload) {
    const res = await api.put("/api/v1/auth/me", payload);
    return res.data;
  },

  async uploadPhoto(file) {
    const formData = new FormData();
    formData.append("file", file);
    const res = await api.post("/api/v1/auth/me/photo", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return res.data.data;
  },

  logout() {
    Cookies.remove("todo_token");
  },
};
