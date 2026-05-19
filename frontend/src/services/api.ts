const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

async function fetchApi(path: string, token?: string | null, options?: RequestInit) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || 'API error');
  }
  return res.json();
}

export async function generateShareLink(token: string): Promise<{ code: string }> {
  return fetchApi('/share', token, { method: 'POST' });
}

export async function getSharedCollection(code: string): Promise<{
  displayName: string;
  stickers: Record<string, number>;
}> {
  return fetchApi(`/share/${code}`);
}

export async function compareCollections(
  token: string,
  code: string,
): Promise<{
  friendName: string;
  canGive: string[];
  canReceive: string[];
}> {
  return fetchApi(`/share/compare/${code}`, token);
}
