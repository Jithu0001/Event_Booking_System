import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as authApi from "../api/authApi";
import { sessionStore, SESSION_EXPIRED_EVENT } from "../utils/session";
import { useToast } from "./ToastContext";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const toast = useToast();
  const [session, setSession] = useState(() => sessionStore.read());

  // The API client clears storage and fires this event on any 401 from a protected route.
  useEffect(() => {
    const onExpired = () => {
      setSession(null);
      toast.error("Your session has ended. Sign in again to continue.");
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, [toast]);

  const login = useCallback(async (credentials) => {
    const { user, token } = await authApi.login(credentials);
    const next = { user, token };
    sessionStore.write(next);
    setSession(next);
    return user;
  }, []);

  const logout = useCallback(() => {
    sessionStore.clear();
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      isAuthenticated: Boolean(session),
      isAdmin: session?.user?.role === "admin",
      login,
      register: authApi.register,
      logout,
    }),
    [session, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

export const homePathFor = (user) => (user?.role === "admin" ? "/admin" : "/app");
