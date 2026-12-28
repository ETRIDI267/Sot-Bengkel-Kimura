/**
 * API Service — KIMURA SPK
 *
 * Menghubungkan aplikasi front-end ke Backend RESTful API KIMURA SPK
 * sesuai spesifikasi kimura_spk.postman_collection.json & API_SPECH.md.
 */

const DEV_DEFAULT_API_BASE_URL = 'http://localhost:5000/api';
const RAW_API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').trim();
export const API_BASE_URL = (
  RAW_API_BASE_URL || (import.meta.env.DEV ? DEV_DEFAULT_API_BASE_URL : '')
).replace(/\/+$/, '');

const TOKEN_KEY = 'kimura_spk_token';
const USER_KEY = 'kimura_spk_user';

export const TokenStorage = {
  getToken() {
    try {
      return sessionStorage.getItem(TOKEN_KEY) || '';
    } catch {
      return '';
    }
  },
  setToken(token) {
    try {
      if (token) {
        sessionStorage.setItem(TOKEN_KEY, token);
      } else {
        sessionStorage.removeItem(TOKEN_KEY);
      }
    } catch {
      // Abaikan jika sessionStorage diblokir
    }
  },
  getUser() {
    try {
      const raw = sessionStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  setUser(user) {
    try {
      if (user) {
        sessionStorage.setItem(USER_KEY, JSON.stringify(user));
      } else {
        sessionStorage.removeItem(USER_KEY);
      }
    } catch {
      // Abaikan jika sessionStorage diblokir
    }
  },
  clear() {
    try {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(USER_KEY);
      sessionStorage.removeItem('kimura_spk_auth');
    } catch {
      // Abaikan jika sessionStorage diblokir
    }
  }
};

export class ApiError extends Error {
  constructor(message, status, payload = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

async function request(endpoint, options = {}) {
  if (!API_BASE_URL) {
    throw new ApiError(
      'Konfigurasi VITE_API_BASE_URL belum diatur untuk lingkungan production.',
      0
    );
  }
  const { method = 'GET', body, headers = {}, auth = false } = options;
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const requestHeaders = { ...headers };
  if (body !== undefined && !requestHeaders['Content-Type']) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  const token = TokenStorage.getToken();
  if ((auth || token) && token && !requestHeaders.Authorization) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  } catch (networkErr) {
    throw new ApiError(
      `Tidak dapat terhubung ke server API (${API_BASE_URL}). Pastikan backend sedang berjalan.`,
      0,
      { originalError: networkErr.message }
    );
  }

  let json = null;
  try {
    json = await response.json();
  } catch {
    json = null;
  }

  if (!response.ok || (json && json.success === false)) {
    if (response.status === 401 && endpoint !== '/auth/login' && typeof window !== 'undefined') {
      TokenStorage.clear();
      window.dispatchEvent(new CustomEvent('kimura:unauthorized'));
    }
    const message =
      json?.message ||
      `Permintaan API gagal dengan status HTTP ${response.status}.`;
    throw new ApiError(message, response.status, json);
  }

  return json;
}

export const ApiService = {
  auth: {
    async login(username, password) {
      const res = await request('/auth/login', {
        method: 'POST',
        body: { username, password }
      });
      return res.data;
    },
    async me() {
      const res = await request('/auth/me', {
        method: 'GET',
        auth: true
      });
      return res.data;
    }
  },

  suppliers: {
    async getAll(query = '') {
      const trimmed = query.trim();
      const qs = trimmed ? `?q=${encodeURIComponent(trimmed)}` : '';
      const res = await request(`/suppliers${qs}`, { method: 'GET', auth: true });
      return Array.isArray(res.data) ? res.data : [];
    },
    async create(payload) {
      const res = await request('/suppliers', {
        method: 'POST',
        auth: true,
        body: payload
      });
      return res;
    },
    async update(id, payload) {
      const res = await request(`/suppliers/${id}`, {
        method: 'PUT',
        auth: true,
        body: payload
      });
      return res;
    },
    async remove(id) {
      const res = await request(`/suppliers/${id}`, {
        method: 'DELETE',
        auth: true
      });
      return res;
    }
  },

  criteria: {
    async getAll() {
      const res = await request('/criteria', { method: 'GET', auth: true });
      const data = res.data;
      if (Array.isArray(data)) {
        return {
          criteria: data,
          totalWeight: data.reduce((sum, c) => sum + (Number(c.weight) || 0), 0),
          isWeightsValid: false
        };
      }
      return {
        criteria: Array.isArray(data?.criteria) ? data.criteria : [],
        totalWeight: Number(data?.totalWeight ?? 0),
        isWeightsValid: Boolean(data?.isWeightsValid)
      };
    },
    async create(payload) {
      const res = await request('/criteria', {
        method: 'POST',
        auth: true,
        body: payload
      });
      return res;
    },
    async update(id, payload) {
      const res = await request(`/criteria/${id}`, {
        method: 'PUT',
        auth: true,
        body: payload
      });
      return res;
    },
    async bulkUpdateWeights(weights) {
      const res = await request('/criteria/weights/bulk', {
        method: 'PUT',
        auth: true,
        body: { weights }
      });
      return res;
    },
    async remove(id) {
      const res = await request(`/criteria/${id}`, {
        method: 'DELETE',
        auth: true
      });
      return res;
    }
  },

  assessments: {
    async getMatrix() {
      const res = await request('/assessments/matrix', { method: 'GET', auth: true });
      return res.data || { suppliers: [], criteria: [], matrix: {}, completeness: {} };
    },
    async updateCell(supplierId, criterionId, score) {
      const res = await request('/assessments/cell', {
        method: 'PUT',
        auth: true,
        body: { supplierId, criterionId, score }
      });
      return res;
    },
    async saveBatch(matrix) {
      const res = await request('/assessments/batch', {
        method: 'PUT',
        auth: true,
        body: { matrix }
      });
      return res;
    }
  },

  saw: {
    async calculate() {
      const res = await request('/saw/calculate', { method: 'GET', auth: true });
      return res.data;
    }
  },

  dashboard: {
    async getSummary() {
      const res = await request('/dashboard/summary', { method: 'GET', auth: true });
      return res.data;
    }
  },

  reports: {
    async getRecap(filter = 'all') {
      const qs = `?filter=${encodeURIComponent(filter)}`;
      const res = await request(`/reports/recap${qs}`, { method: 'GET', auth: true });
      return res.data;
    }
  }
};
