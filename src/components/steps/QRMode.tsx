"use client";

import { Zap, Lock } from "lucide-react";
import type { QRMode } from "@/lib/types";

interface QRModeProps {
  selected: QRMode | "";
  onSelect: (mode: QRMode) => void;
  shortCode: string;
  onContinue: () => void;
}

export default function QRModeStep({ selected, onSelect, shortCode, onContinue }: QRModeProps) {
  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <h2 className="text-xl font-bold text-white mb-2">Quel type de QR code ?</h2>
        <p className="text-sm text-gray-500">Choisissez entre statique et dynamique</p>
      </div>

      <div className="space-y-3 mb-6">
        {/* Static */}
        <button
          onClick={() => onSelect("static")}
          className={`w-full text-left p-5 rounded-2xl border transition-all ${
            selected === "static"
              ? "bg-emerald-500/10 border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.1)]"
              : "bg-[#141414] border-white/5 hover:border-white/10"
          }`}
        >
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-semibold text-white">Statique</span>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/20 text-emerald-400 uppercase">
                  Gratuit
                </span>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">
                Contenu grave dans le QR. Fonctionne hors-ligne, pas modifiable, pas d&apos;analytics.
              </p>
            </div>
          </div>
        </button>

        {/* Dynamic */}
        <button
          onClick={() => onSelect("dynamic")}
          className={`w-full text-left p-5 rounded-2xl border transition-all ${
            selected === "dynamic"
              ? "bg-[#7C3AED]/10 border-[#7C3AED]/40 shadow-[0_0_15px_rgba(124,58,237,0.15)]"
              : "bg-[#141414] border-white/5 hover:border-white/10"
          }`}
        >
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#7C3AED]/15 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5 text-[#7C3AED]" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-semibold text-white">Dynamique</span>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#7C3AED]/20 text-[#A78BFA] uppercase">
                  Pro
                </span>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">
                Modifiable depuis le dashboard. Analytics temps reel, A/B testing, redirection intelligente.
              </p>
            </div>
          </div>
        </button>
      </div>

      {/* Dynamic URL preview */}
      {selected === "dynamic" && (
        <div className="p-3 rounded-xl bg-[#7C3AED]/5 border border-[#7C3AED]/10 mb-6">
          <p className="text-xs text-gray-400">
            <span className="text-[#7C3AED] font-medium">URL dynamique :</span>{" "}
            <span className="text-white font-mono">dropmyqr.com/r/{shortCode}</span>
          </p>
        </div>
      )}

      <button
        onClick={onContinue}
        disabled={!selected}
        className="w-full py-3.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(124,58,237,0.3)]"
      >
        Continuer
      </button>
    </div>
  );
}
