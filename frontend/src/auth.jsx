import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api.js';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

/** Keeps the signed-in user. undefined = still checking, null = not signed in. */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    api('/auth/me').then(setUser, () => setUser(null));
    const onSessionEnded = () => setUser(null);
    window.addEventListener('session-ended', onSessionEnded);
    return () => window.removeEventListener('session-ended', onSessionEnded);
  }, []);

  const login = async (email, password) =>
    setUser(await api('/auth/login', { method: 'POST', body: { email, password } }));

  const logout = async () => {
    await api('/auth/logout', { method: 'POST' });
    setUser(null);
  };

  return <AuthContext value={{ user, login, logout }}>{children}</AuthContext>;
}
