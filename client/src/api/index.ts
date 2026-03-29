import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api/v1",
  withCredentials: true,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor to handle refresh token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      localStorage.getItem("accessToken")
    ) {
      originalRequest._retry = true;

      try {
        const response = await api.post("/auth/refresh");
        const newToken = response.data.data.accessToken;
        localStorage.setItem("accessToken", newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch {
        localStorage.removeItem("accessToken");
        window.location.href = "/login";
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  },
);

// Auth API
export const authApi = {
  register: (email: string, password: string, name: string) =>
    api.post("/auth/register", { email, password, name }),
  login: (email: string, password: string) =>
    api.post("/auth/login", { email, password }),
  logout: () => api.post("/auth/logout"),
  refresh: () => api.post("/auth/refresh"),
};

// Projects API
export const projectsApi = {
  getAll: (params?: { page?: number; limit?: number }) =>
    api.get("/projects", { params }),
  getById: (id: string) => api.get(`/projects/${id}`),
  create: (name: string, description?: string) =>
    api.post("/projects", { name, description }),
  update: (
    id: string,
    data: {
      name?: string;
      description?: string;
      status?: "active" | "archived";
    },
  ) => api.patch(`/projects/${id}`, data),
  delete: (id: string) => api.delete(`/projects/${id}`),
};

// Tasks API
export const tasksApi = {
  getAll: (params?: {
    page?: number;
    limit?: number;
    projectId?: string;
    assigneeId?: string;
  }) => api.get("/tasks", { params }),
  getById: (id: string) => api.get(`/tasks/${id}`),
  create: (data: {
    title: string;
    description?: string;
    priority?: string;
    projectId: string;
    assigneeId?: string;
    dueDate?: string;
  }) => api.post("/tasks", data),
  update: (
    id: string,
    data: {
      title?: string;
      description?: string;
      status?: string;
      priority?: string;
      assigneeId?: string | null;
      dueDate?: string | null;
    },
  ) => api.patch(`/tasks/${id}`, data),
  delete: (id: string) => api.delete(`/tasks/${id}`),
};

// Comments API
export const commentsApi = {
  getByTask: (taskId: string, params?: { page?: number; limit?: number }) =>
    api.get(`/comments/task/${taskId}`, { params }),
  create: (taskId: string, content: string) =>
    api.post("/comments", { taskId, content }),
  delete: (id: string) => api.delete(`/comments/${id}`),
};

// Users API
export const usersApi = {
  getMe: () => api.get("/users/me"),
  getById: (id: string) => api.get(`/users/${id}`),
};

export type { AuthTokens } from "shared";
