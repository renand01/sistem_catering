import { API_URL } from './api';

export type AdminUser = {
  id: string;
  email: string;
  name: string;
};

export function getAdminToken(): string | null {
  return localStorage.getItem('token');
}

export function getAdminUser(): AdminUser | null {
  const raw = localStorage.getItem('adminUser');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AdminUser;
  } catch {
    return null;
  }
}

export function setAdminSession(token: string, user: AdminUser) {
  localStorage.setItem('token', token);
  localStorage.setItem('adminUser', JSON.stringify(user));
}

export function clearAdminSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('adminUser');
  localStorage.removeItem('userEmail');
}

export function adminAuthHeaders(contentType = true): HeadersInit {
  const token = getAdminToken();
  const headers: Record<string, string> = {};
  if (contentType) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export async function adminFetch(path: string, options: RequestInit = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...adminAuthHeaders(!(options.body instanceof FormData)),
      ...(options.headers || {}),
    },
  });
  const data = await response.json();
  if (response.status === 401) {
    clearAdminSession();
    window.location.href = '/admin/login';
    throw new Error('Sesi berakhir. Silakan masuk kembali.');
  }
  if (!response.ok) {
    throw new Error(data?.message || 'Permintaan gagal');
  }
  return data;
}
