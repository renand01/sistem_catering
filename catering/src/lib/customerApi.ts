import { API_URL } from './api';

export type CustomerUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
};

export function getCustomerToken(): string | null {
  return localStorage.getItem('customerToken');
}

export function getCustomerUser(): CustomerUser | null {
  const raw = localStorage.getItem('customerUser');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CustomerUser;
  } catch {
    return null;
  }
}

export function setCustomerSession(token: string, user: CustomerUser) {
  localStorage.setItem('customerToken', token);
  localStorage.setItem('customerUser', JSON.stringify(user));
}

export function clearCustomerSession() {
  localStorage.removeItem('customerToken');
  localStorage.removeItem('customerUser');
}

export function customerAuthHeaders(): HeadersInit {
  const token = getCustomerToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function customerFetch(path: string, options: RequestInit = {}) {
  const response = await fetch(`${API_URL}/me${path}`, {
    ...options,
    headers: {
      ...customerAuthHeaders(),
      ...(options.headers || {}),
    },
  });
  const data = await response.json();
  if (response.status === 401) {
    clearCustomerSession();
    window.location.href = '/pelanggan/login';
    throw new Error('Sesi berakhir. Silakan masuk kembali.');
  }
  if (!response.ok) {
    throw new Error(data?.message || 'Permintaan gagal');
  }
  return data;
}

export async function customerUploadPayment(
  paymentId: string,
  file: File,
  type: 'transfer' | 'dp' | 'receipt'
) {
  const formData = new FormData();
  formData.append('proof', file);
  formData.append('type', type);
  const token = getCustomerToken();
  const response = await fetch(`${API_URL}/me/payments/${paymentId}/upload`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });
  const data = await response.json();
  if (response.status === 401) {
    clearCustomerSession();
    window.location.href = '/pelanggan/login';
    throw new Error('Sesi berakhir. Silakan masuk kembali.');
  }
  if (!response.ok) {
    throw new Error(data?.message || 'Gagal upload bukti');
  }
  return data;
}
