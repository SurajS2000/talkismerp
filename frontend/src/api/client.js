export const TOKEN_STORAGE_KEY = 'talkism_erp_jwt';
const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const authApi = {
  checkEmail: (email) => apiRequest('/auth/check-email', { method: 'POST', body: { email } }),
  setupPassword: (email, password) =>
    apiRequest('/auth/setup-password', { method: 'POST', body: { email, password } }),
  login: (email, password) => apiRequest('/auth/login', { method: 'POST', body: { email, password } }),
  me: (token) => apiRequest('/auth/me', { token }),
  updateProfile: (token, body) => apiRequest('/auth/me', { method: 'PATCH', token, body }),
};

export const employeesApi = {
  list: (token, params) => apiRequest(`/employees?${params.toString()}`, { token }),
  create: (token, body) => apiRequest('/employees', { method: 'POST', token, body }),
  update: (token, id, body) => apiRequest(`/employees/${id}`, { method: 'PATCH', token, body }),
  remove: (token, id) => apiRequest(`/employees/${id}`, { method: 'DELETE', token }),
};
