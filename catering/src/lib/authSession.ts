import { API_URL } from './api';

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  phone?: string;
};

export type SessionResponse = {
  success: boolean;
  role: 'admin' | 'customer';
  user: SessionUser;
};

export async function validateSession(token: string): Promise<SessionResponse | null> {
  try {
    const response = await fetch(`${API_URL}/auth/session`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) return null;
    const data = await response.json();
    if (!data.success || !data.user) return null;
    return data as SessionResponse;
  } catch {
    return null;
  }
}
