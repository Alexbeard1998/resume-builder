import { ApiError } from "./ApiError";
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

const getAccessToken = () => localStorage.getItem("accessToken");
const getRefreshToken = () => localStorage.getItem("refreshToken");

async function handleResponse(res: Response) {
  if (!res.ok) {
    let errorMessage = `Ошибка ${res.status}`;
    try {
      const errorData = await res.json();
      errorMessage = errorData.error || errorMessage;
    } catch {
      // Не JSON
    }

    throw new ApiError(errorMessage, res.status);
  }
  if (res.status === 204) return null;
  return res.json();
}

let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const refreshToken = getRefreshToken();
      if (!refreshToken) throw new Error("Нет refresh token");

      const res = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });

      const data = await handleResponse(res);
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("refreshToken", data.refreshToken);

      return data.accessToken;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

// Обёртка для fetch с автоматическим обновлением
async function fetchWithAuth(url: string, options: RequestInit = {}) {
  let accessToken = getAccessToken();

  const makeRequest = (token: string | null) => {
    return fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${token}`,
      },
    });
  };

  // Первая попытка
  let res = await makeRequest(accessToken);

  // Если 401 — пробуем обновить токен
  if (res.status === 401) {
    try {
      accessToken = await refreshAccessToken();
      res = await makeRequest(accessToken);
    } catch (error) {
      // Если не удалось обновить — выходим
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      window.dispatchEvent(new CustomEvent("auth:unauthorized"));
      throw new Error("Сессия истекла", { cause: error });
    }
  }

  return res;
}

// Хранит AbortController для текущего запроса поиска
let resumesAbortController: AbortController | null = null;

export const api = {
  async register(
    email: string,
    password: string,
    name: string,
    username: string,
  ) {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, name, username }),
    });
    return handleResponse(res);
  },

  async oauthLogin(data: {
    email: string;
    name: string;
    provider: "google" | "github";
  }) {
    const res = await fetch(`${API_URL}/auth/oauth`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  async login(email: string, password: string) {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    return handleResponse(res);
  },

  async getResumes() {
    const res = await fetchWithAuth(`${API_URL}/resumes`);
    return handleResponse(res);
  },

  async getResumeById(id: string) {
    const res = await fetchWithAuth(`${API_URL}/resumes/${id}`);
    return handleResponse(res);
  },

  async exportResume(id: string) {
    const res = await fetchWithAuth(`${API_URL}/resumes/${id}/export`);
    return handleResponse(res);
  },

  async importResume(data: any) {
    const res = await fetchWithAuth(`${API_URL}/resumes/import`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  async createResume(data: any) {
    const res = await fetchWithAuth(`${API_URL}/resumes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  async updateResume(id: string, data: any) {
    const res = await fetchWithAuth(`${API_URL}/resumes/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  async deleteResume(id: string) {
    const res = await fetchWithAuth(`${API_URL}/resumes/${id}`, {
      method: "DELETE",
    });
    return handleResponse(res);
  },

  async publishResume(id: string, status: "draft" | "published" | "public") {
    const res = await fetchWithAuth(`${API_URL}/resumes/${id}/publish`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    return handleResponse(res);
  },

  async setPrimaryResume(id: string) {
    const res = await fetchWithAuth(`${API_URL}/resumes/${id}/set-primary`, {
      method: "PATCH",
    });
    return handleResponse(res);
  },

  async getPublicResumes(
    page = 1,
    limit = 12,
    search = "",
    location = "",
    sort = "newest",
  ) {
    if (resumesAbortController) {
      resumesAbortController.abort();
    }

    const controller = new AbortController();
    resumesAbortController = controller;

    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (search.trim()) {
      params.set("search", search.trim());
    }

    if (location.trim()) {
      params.set("location", location.trim());
    }

    if (sort && sort !== "newest") {
      params.set("sort", sort);
    }

    try {
      const res = await fetch(`${API_URL}/public/resumes?${params}`, {
        signal: controller.signal,
      });
      return handleResponse(res);
    } finally {
      if (resumesAbortController === controller) {
        resumesAbortController = null;
      }
    }
  },
  async getPublicLocations() {
    const res = await fetch(`${API_URL}/public/locations`);
    return handleResponse(res);
  },

  async getPublicResume(username: string) {
    const res = await fetch(`${API_URL}/public/resume/${username}`);
    return handleResponse(res);
  },

  async sendInvitation(data: {
    resumeId: string;
    hrName: string;
    hrEmail: string;
    message: string;
  }) {
    const res = await fetch(`${API_URL}/invitations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  async getInvitations() {
    const res = await fetchWithAuth(`${API_URL}/invitations`);
    return handleResponse(res);
  },

  async getUnreadInvitationsCount() {
    const res = await fetchWithAuth(`${API_URL}/invitations/unread-count`);
    return handleResponse(res);
  },

  async markInvitationRead(id: string) {
    const res = await fetchWithAuth(`${API_URL}/invitations/${id}/read`, {
      method: "PATCH",
    });
    return handleResponse(res);
  },

  // async trackResumeView(resumeId: string) {
  //   const res = await fetch(`${API_URL}/public/resume/${resumeId}/view`, {
  //     method: "POST",
  //   });
  //   return handleResponse(res);
  // },

  async getAnalytics() {
    const res = await fetchWithAuth(`${API_URL}/analytics`);
    return handleResponse(res);
  },

  async getDailyViews() {
    const res = await fetchWithAuth(`${API_URL}/analytics/daily-views`);
    return handleResponse(res);
  },
};
