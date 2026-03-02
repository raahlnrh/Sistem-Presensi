export const API_BASE = 'http://localhost:8080/api';
export const FOTO_BASE = 'http://localhost:8080/uploads/foto_siswa';

/**
 * Wrapper fetch dengan error handling terpusat.
 * Melempar error dengan pesan dari response JSON jika ada.
 */
export async function apiFetch(url, options = {}) {
  const res = await fetch(url, options);
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const d = await res.json();
      msg = d.error || d.message || msg;
    } catch {}
    throw new Error(msg);
  }
  // Kembalikan null untuk response 204 No Content
  const ct = res.headers.get('Content-Type') || '';
  if (res.status === 204 || !ct.includes('application/json')) return null;
  return res.json();
}

export const apiGet = (endpoint) =>
  apiFetch(`${API_BASE}${endpoint}`);

export const apiPost = (endpoint, body) =>
  apiFetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

export const apiPut = (endpoint, body) =>
  apiFetch(`${API_BASE}${endpoint}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

export const apiDelete = (endpoint) =>
  apiFetch(`${API_BASE}${endpoint}`, { method: 'DELETE' });

/**
 * POST/PUT dengan FormData (untuk upload file).
 */
export const apiPostForm = (endpoint, formData) =>
  apiFetch(`${API_BASE}${endpoint}`, { method: 'POST', body: formData });

export const apiPutForm = (endpoint, formData) =>
  apiFetch(`${API_BASE}${endpoint}`, { method: 'PUT', body: formData });
