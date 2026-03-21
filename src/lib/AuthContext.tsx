"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  AuthError,
} from "firebase/auth";
import { auth, googleProvider } from "./firebase";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  authError: null,
  signInWithGoogle: async () => {},
  logout: async () => {},
  clearError: () => {},
});

function isSafariOrIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const isSafari = /^((?!chrome|android).)*safari/i.test(ua);
  const isIOS = /iPad|iPhone|iPod/.test(ua);
  return isSafari || isIOS;
}

function formatAuthError(err: unknown): string {
  if (err && typeof err === "object" && "code" in err) {
    const e = err as AuthError;
    return `[${e.code}] ${e.message}`;
  }
  return String(err);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    // Check for redirect result on mount (Safari/iOS flow)
    getRedirectResult(auth)
      .then((result) => {
        if (result) {
          console.log("[Auth] Redirect result OK:", result.user.email);
        }
      })
      .catch((err) => {
        const msg = formatAuthError(err);
        console.error("[Auth] getRedirectResult error:", msg);
        setAuthError("Redirect: " + msg);
      });

    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      if (isSafariOrIOS()) {
        console.log("[Auth] Using signInWithRedirect (Safari/iOS)");
        await signInWithRedirect(auth, googleProvider);
      } else {
        console.log("[Auth] Using signInWithPopup (desktop)");
        await signInWithPopup(auth, googleProvider);
      }
    } catch (err) {
      const msg = formatAuthError(err);
      console.error("[Auth] signIn error:", msg);
      setAuthError(msg);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setAuthError(null);
  };

  const clearError = () => setAuthError(null);

  return (
    <AuthContext.Provider value={{ user, loading, authError, signInWithGoogle, logout, clearError }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
