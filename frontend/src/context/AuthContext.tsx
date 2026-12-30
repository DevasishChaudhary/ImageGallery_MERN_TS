import { createContext, useEffect, useState, useContext } from "react";
import type { ReactNode } from "react";
import { getMe, logout as logoutService } from "../services/auth.service";
import type { IUserInfo } from "../types/auth.types";

// everything a component can get from useAuth()
interface IAuthContext {
  user: IUserInfo | null;                       // null = nobody is logged in
  isAuthenticated: boolean;
  loading: boolean;
  setUser: (user: IUserInfo | null) => void;    // a function that takes a user (or null) and returns nothing
  logout: () => Promise<void>;                  // an async function that returns nothing
}

// <IAuthContext | null>: it is null until AuthProvider gives it a value
const AuthContext = createContext<IAuthContext | null>(null);

// ─────────────────────────────────────────────────────
// AUTH PROVIDER: wraps the entire app and shares the auth state
// ReactNode = anything React can show (components, text, null...)
// ─────────────────────────────────────────────────────
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // useState(null) alone would mean "always null", so we say it can also be a user
  const [user, setUser] = useState<IUserInfo | null>(null);

  // no <boolean> needed: TypeScript sees "true" and knows it is a boolean
  const [loading, setLoading] = useState(true); // true while we verify the token

  // runs once when the app loads: is there a token, and is it still valid?
  useEffect(() => {
    const checkAuth = async () => {
      // no token stored -> nothing to verify
      if (!localStorage.getItem("accessToken")) {
        setLoading(false);
        return;
      }

      try {
        const result = await getMe();           // the backend verifies the token
        setUser(result.data.user);              // valid -> we know who it is
      } catch {
        // "catch" without (error), because we don't use the error here
        localStorage.removeItem("accessToken"); // fake or expired -> clear it
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // logged in only if the BACKEND gave us a user
  const isAuthenticated = user !== null;

  const logout = async (): Promise<void> => {
    await logoutService();                      // the backend clears the cookie + database
    setUser(null);                              // clear the user from the state
  };

  // TypeScript checks that this value has everything listed in IAuthContext
  return (
    <AuthContext.Provider value={{ user, isAuthenticated, loading, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// ─────────────────────────────────────────────────────
// CUSTOM HOOK: the easy way to read the auth state in any component
// after the "if", TypeScript knows context is not null,
// so components can write const { user } = useAuth() without checking
// ─────────────────────────────────────────────────────
// ESLint prefers hooks in their own file. Keeping it here only means the page
// fully reloads when we edit this file during development
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth= (): IAuthContext => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
};
