/**
 * lib/api.js — Centralized API module
 * Single source of truth for all backend communication.
 * DO NOT hardcode URLs in other files — import from here.
 */

// ─── Base URLs ───────────────────────────────────────────────────────────────
const CLOUD_RUN_URL = 'https://moneysaarthi-backend-517321998192.asia-south1.run.app';
const LOCAL_URL = 'http://localhost:8000';

const isProduction =
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1';

export const API_BASE_URL = isProduction ? CLOUD_RUN_URL : LOCAL_URL;
export const API = `${API_BASE_URL}/api`;

// ─── Auth helpers ────────────────────────────────────────────────────────────
export const getAuthHeaders = () => {
  const token =
    localStorage.getItem('authToken') ||
    sessionStorage.getItem('authToken');
  return {
    'Content-Type': 'application/json',
    ...(token && {
      Authorization: `Bearer ${token}`,
      'X-Session-ID': token,
    }),
  };
};

/**
 * Fetch with automatic auth + JSON handling.
 * @param {string} endpoint  — path like "/auth/me" or full URL
 * @param {RequestInit} options
 * @returns {Promise<Response>}
 */
export const fetchWithAuth = async (endpoint, options = {}) => {
  const url = endpoint.startsWith('http') ? endpoint : `${API}${endpoint}`;
  return fetch(url, {
    ...options,
    headers: { ...getAuthHeaders(), ...options.headers },
    credentials: 'include',
  });
};

/**
 * Convenience wrapper that fetches JSON.
 * Throws on non-2xx responses with { status, message } shape.
 */
export const fetchJSON = async (endpoint, options = {}) => {
  const res = await fetchWithAuth(endpoint, options);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw Object.assign(new Error(body.detail || body.message || res.statusText), {
      status: res.status,
    });
  }
  return res.json();
};

export default { API_BASE_URL, API, getAuthHeaders, fetchWithAuth, fetchJSON };
