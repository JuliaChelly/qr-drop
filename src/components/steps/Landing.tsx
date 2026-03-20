"use client";

import { QrCode } from "lucide-react";

interface LandingProps {
  onStart: () => void;
}

const badges = ["Scannable", "Personnalisable", "Upload photo", "PNG HD"];

export default function Landing({ onStart }: LandingProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-56px)] px-4 py-12">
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
      <p className="text-xs text-gray-500 mb-10">
        3 QR codes gratuits pour essayer
      </p>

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
