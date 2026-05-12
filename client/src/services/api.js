import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export const partnerApi = {
  getMine: () => api.get("/partners/mine"),
  join: () => api.post("/partners/join"),
  sendNudge: (data) => api.post("/partners/nudge", data),
  getNudges: () => api.get("/partners/nudges"),
  getSentNudges: () => api.get("/partners/nudges/sent"),
  leave: () => api.delete("/partners/leave"),
  getStats: () => api.get("/partners/stats"),
};

export const notificationApi = {
  getAll: (params = {}) => api.get("/notifications", { params }),
  getUnreadCount: () => api.get("/notifications/unread-count"),
  generate: () => api.post("/notifications/generate"),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch("/notifications/read-all"),
  dismiss: (id) => api.delete(`/notifications/${id}`),
};

export default api;
