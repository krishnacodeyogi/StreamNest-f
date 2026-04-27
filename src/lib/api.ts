import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
});

// Attach token from localStorage
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// ---- AUTH ----
export const authApi = {
  signup: (data: { name: string; username: string; email: string; password: string; role?: string }) =>
    api.post("/auth/signup", data),
  login: (data: { email: string; password: string }) => api.post("/auth/login", data),
  logout: () => api.post("/auth/logout"),
  getMe: () => api.get("/auth/me"),
};

// ---- VIDEOS ----
export const videoApi = {
  getVideos: (params?: Record<string, string | number>) => api.get("/videos", { params }),
  getVideoById: (id: string) => api.get(`/videos/${id}`),
  uploadVideo: (formData: FormData) =>
    api.post("/videos/upload", formData, { headers: { "Content-Type": "multipart/form-data" } }),
  updateVideo: (id: string, formData: FormData) =>
    api.patch(`/videos/${id}`, formData, { headers: { "Content-Type": "multipart/form-data" } }),
  deleteVideo: (id: string) => api.delete(`/videos/${id}`),
  getTrending: () => api.get("/videos/trending"),
  getRecommended: () => api.get("/videos/recommended"),
  getRelated: (id: string) => api.get(`/videos/related/${id}`),
  recordView: (id: string, watchedSeconds: number) =>
    api.post(`/videos/${id}/view`, { watchedSeconds }),
};

// ---- COMMENTS ----
export const commentApi = {
  getComments: (videoId: string, params?: Record<string, number>) =>
    api.get(`/comments/video/${videoId}`, { params }),
  addComment: (data: { videoId: string; text: string; parentCommentId?: string }) =>
    api.post("/comments", data),
  updateComment: (id: string, text: string) => api.patch(`/comments/${id}`, { text }),
  deleteComment: (id: string) => api.delete(`/comments/${id}`),
};

// ---- LIKES ----
export const likeApi = {
  likeVideo: (videoId: string) => api.post(`/likes/${videoId}`),
  unlikeVideo: (videoId: string) => api.delete(`/likes/${videoId}`),
  checkIfLiked: (videoId: string) => api.get(`/likes/${videoId}/status`),
};

// ---- SUBSCRIPTIONS ----
export const subscriptionApi = {
  subscribe: (channelId: string) => api.post(`/subscriptions/${channelId}`),
  unsubscribe: (channelId: string) => api.delete(`/subscriptions/${channelId}`),
  getMySubscriptions: () => api.get("/subscriptions/my"),
  checkIfSubscribed: (channelId: string) => api.get(`/subscriptions/${channelId}/status`),
};

// ---- SEARCH ----
export const searchApi = {
  searchAll: (q: string) => api.get("/search", { params: { q } }),
  searchVideos: (q: string, params?: Record<string, string | number>) =>
    api.get("/search/videos", { params: { q, ...params } }),
  searchChannels: (q: string) => api.get("/search/channels", { params: { q } }),
};

// ---- HISTORY ----
export const historyApi = {
  addToHistory: (videoId: string, watchedSeconds: number, completed: boolean) =>
    api.post(`/history/${videoId}`, { watchedSeconds, completed }),
  getHistory: (params?: Record<string, number>) => api.get("/history/my", { params }),
  clearHistory: () => api.delete("/history/clear"),
};

// ---- SAVED ----
export const savedApi = {
  saveVideo: (videoId: string) => api.post(`/saved/${videoId}`),
  unsaveVideo: (videoId: string) => api.delete(`/saved/${videoId}`),
  getMySaved: (params?: Record<string, number>) => api.get("/saved/my", { params }),
};

// ---- USERS ----
export const userApi = {
  getUserByUsername: (username: string) => api.get(`/users/${username}`),
  updateProfile: (data: object) => api.patch("/users/profile", data),
  updateAvatar: (formData: FormData) =>
    api.patch("/users/avatar", formData, { headers: { "Content-Type": "multipart/form-data" } }),
  updateBanner: (formData: FormData) =>
    api.patch("/users/banner", formData, { headers: { "Content-Type": "multipart/form-data" } }),
  getUserVideos: (id: string, params?: Record<string, string | number>) =>
    api.get(`/users/${id}/videos`, { params }),
};

// ---- ADMIN ----
export const adminApi = {
  getUsers: (params?: Record<string, number>) => api.get("/admin/users", { params }),
  toggleUserActive: (id: string) => api.patch(`/admin/users/${id}/toggle`),
  getVideos: (params?: Record<string, number>) => api.get("/admin/videos", { params }),
  updateVideoStatus: (id: string, status: string) =>
    api.patch(`/admin/videos/${id}/status`, { status }),
  deleteVideo: (id: string) => api.delete(`/admin/videos/${id}`),
  getReports: (params?: Record<string, string | number>) => api.get("/admin/reports", { params }),
  updateReport: (id: string, data: { status: string; adminNotes?: string }) =>
    api.patch(`/admin/reports/${id}`, data),
  getCategories: () => api.get("/admin/categories"),
  createCategory: (data: object) => api.post("/admin/categories", data),
  updateCategory: (id: string, data: object) => api.patch(`/admin/categories/${id}`, data),
  deleteCategory: (id: string) => api.delete(`/admin/categories/${id}`),
};

export default api;
