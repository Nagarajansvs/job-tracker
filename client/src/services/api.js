import axios from 'axios';

const TOKEN_KEY = 'jt_token';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

// Remove any trailing slash so ".../" + "/api" doesn't become "...//api".
const API_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, '');
if (!API_URL) {
  console.error('VITE_API_URL is not set. Add it to client/.env and restart `npm run dev`.');
}

// One shared axios instance for every API call.
const api = axios.create({
  baseURL: `${API_URL}/api`,
  // Render's free tier "sleeps"; the first request can take ~50s to wake it.
  timeout: 60_000,
});

// Before every request: attach the login token if we have one.
api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// AuthContext registers a function here to run when the server says our
// token is no longer valid (expired, or password was reset elsewhere).
let onUnauthorized = () => {};
export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

// After every response: if a request that carried a token got 401, log out.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && error.config?.headers?.Authorization) {
      onUnauthorized();
    }
    return Promise.reject(error);
  },
);

// Turns any axios error into a message we can show the user.
export const getErrorMessage = (error) => {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.';
  if (!error.response) return 'Cannot reach the server. Check your connection and try again.';
  // Got a response, but not one from our API (e.g. wrong VITE_API_URL).
  return `Something went wrong (error ${error.response.status}). Please try again.`;
};

// Per-field errors from the backend, as { email: '...', password: '...' }.
export const getFieldErrors = (error) => {
  const list = error.response?.data?.errors ?? [];
  return list.reduce((acc, { field, message }) => {
    if (!acc[field]) acc[field] = message; // keep the first message per field
    return acc;
  }, {});
};

export default api;
