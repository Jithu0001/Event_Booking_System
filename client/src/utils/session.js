// Persists the JWT and the (password-free) user returned by login.
// The backend issues a bearer token in the response body, so it cannot use
// httpOnly cookies; the token therefore lives in localStorage. Passwords are
// never stored.
const KEY = "admit.session";

export function decodeJwt(token) {
  try {
    const part = token.split(".")[1];
    const json = atob(part.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(decodeURIComponent(escape(json)));
  } catch {
    return null;
  }
}

export function isTokenExpired(token, now = Date.now()) {
  const payload = decodeJwt(token);
  if (!payload) return true;
  if (typeof payload.exp !== "number") return false;
  return payload.exp * 1000 <= now;
}

export const sessionStore = {
  read() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const session = JSON.parse(raw);
      if (!session?.token || !session?.user || isTokenExpired(session.token)) {
        localStorage.removeItem(KEY);
        return null;
      }
      return session;
    } catch {
      return null;
    }
  },
  write(session) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ token: session.token, user: session.user }));
    } catch {
      /* storage unavailable: session lasts for this page view only */
    }
  },
  clear() {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  },
};

export const SESSION_EXPIRED_EVENT = "admit:session-expired";
