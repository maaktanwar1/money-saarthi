/**
 * config/api.js — Re-exports from lib/api.js for backward compatibility.
 * New code should import directly from '@/lib/api'.
 */
export { API_BASE_URL, API, getAuthHeaders, fetchWithAuth, fetchJSON } from '../lib/api';
export { default } from '../lib/api';
