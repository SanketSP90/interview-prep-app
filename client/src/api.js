import axios from 'axios';

// Single source of truth for the API origin. Falls back to localhost:5000
// for local development if REACT_APP_API_URL isn't set in client/.env
const baseURL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const api = axios.create({ baseURL });

// Attach the auth token to every request automatically, so components
// don't each have to read localStorage and build headers by hand.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If a token has expired/been invalidated, the API returns success: false
// with a 200 (per this project's convention) rather than a 401. We still
// centralize a helper here so pages can react consistently.
export function clearSession() {
  localStorage.removeItem('token');
}

export default api;
