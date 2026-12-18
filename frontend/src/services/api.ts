const API_BASE = 'http://127.0.0.1:8000/api';

export function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('g_empire_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    ...getAuthHeaders(),
    ...(options.headers || {}),
  };

  try {
    const res = await fetch(url, { ...options, headers });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'API error occurred' }));
      throw new Error(err.detail || JSON.stringify(err) || 'Request failed');
    }
    return await res.json();
  } catch (err: any) {
    console.warn(`API call to ${endpoint} failed:`, err);
    throw err;
  }
}
