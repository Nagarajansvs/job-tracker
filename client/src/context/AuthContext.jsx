import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { tokenStorage, setUnauthorizedHandler } from '../services/api.js';
import { getMe, loginUser } from '../services/authService.js';

// Holds "who is logged in" for the whole app.
// Any component can read it with the useAuth() hook.
export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // True while we check a saved token on first load, so protected pages
  // don't redirect to /login before we know if the user is logged in.
  const [checkingSession, setCheckingSession] = useState(() => Boolean(tokenStorage.get()));

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

  // If any API call reports our token is invalid, log out everywhere.
  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, [logout]);

  // On page load/refresh: if a token is saved, ask the server who we are.
  useEffect(() => {
    if (!tokenStorage.get()) return;
    getMe()
      .then((data) => setUser(data.user))
      .catch(() => logout())
      .finally(() => setCheckingSession(false));
  }, [logout]);

  // Throws on failure so the Login page can show the error.
  const login = useCallback(async (email, password) => {
    const data = await loginUser({ email, password });
    tokenStorage.set(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), checkingSession, login, logout }),
    [user, checkingSession, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
