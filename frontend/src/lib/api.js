import { clearAdminToken, getAdminToken, getDonorToken, clearDonorToken } from './storage.js';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

async function request(path, { method = 'GET', body, headers = {}, auth = 'none' } = {}) {
  const finalHeaders = { ...headers };
  if (auth === 'admin') {
    const token = getAdminToken();
    if (token) {
      finalHeaders.Authorization = `Bearer ${token}`;
    }
  }
  if (auth === 'donor') {
    const token = getDonorToken();
    if (token) {
      finalHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: finalHeaders,
    body,
  });

  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await res.json() : await res.text();

  if (!res.ok) {
    if (auth === 'admin' && res.status === 401) {
      clearAdminToken();
    }
    if (auth === 'donor' && res.status === 401) {
      clearDonorToken();
    }
    const message = isJson ? payload?.error || 'Request failed' : 'Request failed';
    const err = new Error(message);
    err.status = res.status;
    err.payload = payload;
    throw err;
  }

  return payload;
}

export async function createDonation({ donorName, donorEmail, cause, amount, donorId }) {
  const token = getDonorToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  return request('/api/donations', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      donorName,
      donorEmail,
      cause,
      amount,
      donorId: donorId || undefined,
      payment: { method: 'SIMULATED', confirmed: true },
    }),
  });
}

export async function donorSignup({ name, email, password }) {
  return request('/api/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
}

export async function donorLogin({ email, password }) {
  return request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
}

export async function donorForgotPassword({ email }) {
  return request('/api/auth/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
}

export async function donorResetPassword({ token, password }) {
  return request('/api/auth/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, password }),
  });
}

export async function me() {
  return request('/api/me', { auth: 'donor' });
}

export async function myDonations() {
  return request('/api/me/donations', { auth: 'donor' });
}

export async function listDonations({ donorId }) {
  return request(`/api/donations?donorId=${encodeURIComponent(donorId)}`);
}

export async function getReceipt({ donorId, transactionId }) {
  return request(`/api/receipts/${encodeURIComponent(transactionId)}?donorId=${encodeURIComponent(donorId)}`);
}

export function receiptPdfUrl({ donorId, transactionId }) {
  return `${API_BASE_URL}/api/receipts/${encodeURIComponent(transactionId)}/pdf?donorId=${encodeURIComponent(donorId)}`;
}

export async function adminLogin({ username, password }) {
  return request('/api/admin/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
}

export async function adminForgotPassword({ username }) {
  return request('/api/admin/auth/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username }),
  });
}

export async function adminResetPassword({ token, password }) {
  return request('/api/admin/auth/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, password }),
  });
}

export async function adminListDonations() {
  return request('/api/admin/donations', { auth: 'admin' });
}

export async function adminUploadPhotos({ donationId, files, caption }) {
  const fd = new FormData();
  for (const file of files) {
    fd.append('photos', file);
  }
  if (caption) fd.append('caption', caption);

  return request(`/api/admin/donations/${encodeURIComponent(donationId)}/photos`, {
    method: 'POST',
    body: fd,
    auth: 'admin',
  });
}

export async function adminGetReceipt({ donationId }) {
  return request(`/api/admin/donations/${encodeURIComponent(donationId)}/receipt`, { auth: 'admin' });
}

export async function adminDownloadReceiptPdf({ donationId }) {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE_URL}/api/admin/donations/${encodeURIComponent(donationId)}/receipt/pdf`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    let message = 'Download failed';
    try {
      const json = await res.json();
      message = json?.error || message;
    } catch {
      // ignore
    }
    throw new Error(message);
  }
  return res.blob();
}

export function publicFileUrl(path) {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${API_BASE_URL}${path}`;
}
