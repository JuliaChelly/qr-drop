"use client";

import { QrCode } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

interface HeaderProps {
  step: number;
  totalSteps: number;
  credits: number;
}

export default function Header({ step, totalSteps, credits }: HeaderProps) {
  const { user } = useAuth();
  const progress = step === 0 ? 0 : (step / totalSteps) * 100;

  return (
    <header className="sticky top-0 z-50 bg-[#0A0A0A]/90 backdrop-blur-md border-b border-white/5">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#7C3AED] flex items-center justify-center shadow-[0_0_20px_rgba(124,58,237,0.4)]">
            <QrCode className="w-5 h-5 text-white" />
          </div>
          <span className="text-base font-bold gradient-text">QR Drop</span>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="text-xs font-medium text-emerald-400">
              {credits} credit{credits > 1 ? "s" : ""}
            </span>
          </div>
          {step > 0 && (
            <span className="text-xs text-gray-500">
              {step}/{totalSteps}
            </span>
          )}
          {user?.photoURL && (
            <img
              src={user.photoURL}
              alt=""
              className="w-7 h-7 rounded-full border border-white/10"
              referrerPolicy="no-referrer"
            />
          )}
        </div>
      </div>

      {/* Progress bar */}
      {step > 0 && (
        <div className="h-0.5 bg-white/5">
          <div
            className="h-full bg-[#7C3AED] transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </header>
  );
}
