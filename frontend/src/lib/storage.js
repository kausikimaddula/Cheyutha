const DONOR_ID_KEY = 'cheyutha_donorId';
const DONOR_TOKEN_KEY = 'cheyutha_donorToken';
const ADMIN_TOKEN_KEY = 'cheyutha_adminToken';

export function getDonorId() {
  return localStorage.getItem(DONOR_ID_KEY) || '';
}

export function setDonorId(donorId) {
  if (!donorId) return;
  localStorage.setItem(DONOR_ID_KEY, donorId);
}

export function clearDonorId() {
  localStorage.removeItem(DONOR_ID_KEY);
}

export function getDonorToken() {
  return localStorage.getItem(DONOR_TOKEN_KEY) || '';
}

export function setDonorToken(token) {
  if (!token) return;
  localStorage.setItem(DONOR_TOKEN_KEY, token);
}

export function clearDonorToken() {
  localStorage.removeItem(DONOR_TOKEN_KEY);
}

export function getAdminToken() {
  return sessionStorage.getItem(ADMIN_TOKEN_KEY) || '';
}

export function setAdminToken(token) {
  if (!token) return;
  sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
}

export function clearAdminToken() {
  sessionStorage.removeItem(ADMIN_TOKEN_KEY);
}
