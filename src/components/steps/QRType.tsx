"use client";

import { ArrowLeft } from "lucide-react";
import type { QRTypeId } from "@/lib/types";

interface QRTypeProps {
  selected: QRTypeId;
  onSelect: (id: QRTypeId) => void;
  onBack: () => void;
  onContinue: () => void;
}

const qrTypes: { id: QRTypeId; emoji: string; label: string; isNew?: boolean }[] = [
  { id: "link", emoji: "\uD83D\uDD17", label: "Lien web" },
  { id: "vcard", emoji: "\uD83D\uDC64", label: "Carte de visite", isNew: true },
  { id: "music", emoji: "\uD83C\uDFB5", label: "Musique", isNew: true },
  { id: "video", emoji: "\uD83C\uDFAC", label: "Video" },
  { id: "links", emoji: "\uD83D\uDD00", label: "Mini page liens", isNew: true },
  { id: "wifi", emoji: "\uD83D\uDCF6", label: "WiFi", isNew: true },
  { id: "payment", emoji: "\uD83D\uDCB3", label: "Paiement", isNew: true },
  { id: "sms-email", emoji: "\uD83D\uDCAC", label: "SMS / Email" },
  { id: "app", emoji: "\uD83D\uDCF2", label: "Telecharger App", isNew: true },
  { id: "event", emoji: "\uD83D\uDCC5", label: "Evenement", isNew: true },
];

export default function QRType({ selected, onSelect, onBack, onContinue }: QRTypeProps) {
  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <h2 className="text-xl font-bold text-white mb-2">Type de QR code</h2>
        <p className="text-sm text-gray-500">Pre-selectionne selon votre usage, modifiable</p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 mb-10">
        {qrTypes.map((qt) => (
          <button
            key={qt.id}
            onClick={() => onSelect(qt.id)}
            className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all text-left relative ${
              selected === qt.id
                ? "bg-[#7C3AED]/15 border-[#7C3AED]/50"
                : "bg-[#141414] border-white/5 hover:border-white/10"
            }`}
          >
            <span className="text-xl">{qt.emoji}</span>
            <span className={`text-sm font-medium ${selected === qt.id ? "text-white" : "text-gray-300"}`}>
              {qt.label}
            </span>
            {qt.isNew && (
              <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 text-[8px] font-bold rounded-full bg-[#7C3AED]/20 text-[#A78BFA] uppercase">
                New
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#141414] border border-white/5 text-gray-400 hover:text-white hover:border-white/10 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour
        </button>
        <button
          onClick={onContinue}
          className="flex-1 py-3.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold transition-all shadow-[0_0_20px_rgba(124,58,237,0.3)]"
        >
          Continuer
        </button>
      </div>
    </div>
  );
}
