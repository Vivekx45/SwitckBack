import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 90000,
});

api.interceptors.request.use((config) => {
  if (!navigator.onLine && config.method !== 'get') throw new Error('Offline');
  config.headers['X-Time-Zone'] = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (config.method !== 'get' && !config.headers['Idempotency-Key'])
    config.headers['Idempotency-Key'] =
      crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
  const token = localStorage.getItem('switchback_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    if (Number.isInteger(response.data?.streakDays)) {
      window.dispatchEvent(new CustomEvent('study-streak', { detail: response.data.streakDays }));
    }
    return response;
  },
  (error) => {
    if (
      !error.response &&
      navigator.onLine &&
      error.config?.headers?.Authorization &&
      error.config.headers['Idempotency-Key'] &&
      !error.config.retried &&
      !error.config.url.includes('/auth/') &&
      error.code === 'ERR_NETWORK'
    ) {
      error.config.retried = true;
      return api.request(error.config);
    }
    const status = error.response?.status;
    const serverMsg = error.response?.data?.message;

    if (error.code === 'ECONNABORTED') {
      error.friendlyMessage = 'AI analysis took longer than expected. Please click again to retry.';
    } else if (!error.response) {
      error.friendlyMessage =
        'Cannot reach Switchback server. Please ensure the Backend is running on port 5000.';
    } else if (status === 503) {
      error.friendlyMessage = serverMsg || 'Database is reconnecting. Please wait a few seconds and retry.';
    } else if (status === 401 && !error.config?.url?.includes('/auth/')) {
      localStorage.removeItem('switchback_token');
      error.friendlyMessage = 'Your session expired. Please sign in again.';
    } else {
      error.friendlyMessage = serverMsg || 'Something went wrong. Please try again.';
    }

    return Promise.reject(error);
  },
);

export default api;
