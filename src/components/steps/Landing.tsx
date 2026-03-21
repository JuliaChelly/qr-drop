"use client";

import { useState } from "react";
import { QrCode } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

interface LandingProps {
  onStart: () => void;
  onDashboard: () => void;
}

const badges = ["Scannable", "Personnalisable", "Upload photo", "PNG HD"];

export default function Landing({ onStart, onDashboard }: LandingProps) {
  const { user, signInWithGoogle, logout, authError, clearError } = useAuth();
  const [signingIn, setSigningIn] = useState(false);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch {
      // Error is captured in AuthContext
    } finally {
      setSigningIn(false);
    }
  };

  // DEBUG: show env var status on screen
  const envStatus = typeof window !== "undefined" ? {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ? "OK (" + process.env.NEXT_PUBLIC_FIREBASE_API_KEY.substring(0, 10) + "...)" : "MISSING",
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "MISSING",
  } : null;

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-56px)] px-4 py-12">
      {/* DEBUG: env var status */}
      {envStatus && (
        <div className="w-full max-w-md mb-4 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-left">
          <p className="text-[10px] font-mono text-blue-300">
            ENV: apiKey={envStatus.apiKey} | projectId={envStatus.projectId}
          </p>
        </div>
      )}

      {/* Auth error banner */}
      {authError && (
        <div className="w-full max-w-md mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-left">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-red-400 mb-1">Erreur de connexion</p>
              <p className="text-[11px] text-red-300/80 font-mono break-all leading-relaxed">{authError}</p>
            </div>
            <button onClick={clearError} className="text-red-400 text-xs shrink-0 hover:text-red-300">x</button>
          </div>
        </div>
      )}
      {/* Glowing logo */}
      <div className="relative mb-8">
        <div className="absolute inset-0 w-24 h-24 rounded-2xl bg-[#7C3AED] blur-2xl opacity-50" />
        <div className="relative w-24 h-24 rounded-2xl bg-[#7C3AED] flex items-center justify-center glow-violet">
          <QrCode className="w-12 h-12 text-white" />
        </div>
      </div>

      {/* Title */}
      <h1 className="text-4xl sm:text-5xl font-bold text-white mb-3 tracking-tight">
        QR Drop
      </h1>

      {/* Subtitle */}
      <p className="text-gray-400 text-center max-w-md mb-10 text-sm sm:text-base leading-relaxed">
        Creez des QR codes uniques.
        <br />
        Design premium. Telechargement instantane.
      </p>

      {/* CTA Button */}
      <button
        onClick={onStart}
        className="px-8 py-3.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-base transition-all shadow-[0_0_20px_rgba(124,58,237,0.4)] hover:shadow-[0_0_30px_rgba(124,58,237,0.6)] active:scale-[0.98] mb-4"
      >
        Creer mon QR code
      </button>

      {/* Free text */}
      <p className="text-xs text-gray-500 mb-6">
        3 QR codes gratuits pour essayer
      </p>

      {/* Google Sign-In / User info */}
      {user ? (
        <div className="flex flex-col items-center gap-3 mb-10">
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#141414] border border-white/5">
            {user.photoURL && (
              <img
                src={user.photoURL}
                alt=""
                className="w-8 h-8 rounded-full"
                referrerPolicy="no-referrer"
              />
            )}
            <span className="text-sm text-white">{user.displayName}</span>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onDashboard}
              className="px-4 py-2 rounded-lg bg-[#7C3AED]/10 border border-[#7C3AED]/30 text-sm text-[#7C3AED] hover:bg-[#7C3AED]/20 transition-all"
            >
              Mes QR codes
            </button>
            <button
              onClick={logout}
              className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-400 hover:text-white transition-all"
            >
              Deconnexion
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={handleGoogleSignIn}
          disabled={signingIn}
          className="flex items-center gap-3 px-5 py-3 rounded-xl bg-[#141414] border border-white/10 hover:border-white/20 transition-all mb-10 disabled:opacity-50"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          <span className="text-sm text-gray-300">
            {signingIn ? "Connexion..." : "Se connecter avec Google"}
          </span>
        </button>
      )}

      {/* Badges */}
      <div className="flex flex-wrap justify-center gap-2">
        {badges.map((badge) => (
          <span
            key={badge}
            className="px-3 py-1.5 rounded-full text-xs font-medium bg-white/5 text-gray-400 border border-white/10"
          >
            {badge}
          </span>
        ))}
      </div>
    </div>
  );
}
