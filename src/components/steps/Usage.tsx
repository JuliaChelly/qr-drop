"use client";

import type { UsageId } from "@/lib/types";

interface UsageProps {
  selected: UsageId | "";
  onSelect: (id: UsageId) => void;
  onContinue: () => void;
}

const categories: { id: UsageId; emoji: string; label: string; desc: string }[] = [
  { id: "business", emoji: "\uD83C\uDFE2", label: "Business / Pro", desc: "Carte de visite, design sobre" },
  { id: "music", emoji: "\uD83C\uDFB5", label: "Musique / Artiste", desc: "Musique, design colore" },
  { id: "event", emoji: "\uD83C\uDF89", label: "Evenement / Soiree", desc: "Evenement, design festif" },
  { id: "restaurant", emoji: "\uD83C\uDF7D\uFE0F", label: "Restaurant / Menu", desc: "Lien web, design chaleureux" },
  { id: "ecommerce", emoji: "\uD83D\uDED2", label: "E-commerce", desc: "Lien + dynamique recommande" },
  { id: "hotel", emoji: "\uD83D\uDCF6", label: "Hotel / Espace", desc: "WiFi, design epure" },
  { id: "personal", emoji: "\uD83D\uDC64", label: "Perso / Createur", desc: "Mini page liens, design creatif" },
  { id: "education", emoji: "\uD83C\uDF93", label: "Education", desc: "Lien web, design academique" },
];

export default function Usage({ selected, onSelect, onContinue }: UsageProps) {
  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <h2 className="text-xl font-bold text-white mb-2">
          C&apos;est pour quel usage ?
        </h2>
        <p className="text-sm text-gray-500">
          Cela adaptera les options suivantes
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-10">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.id)}
            className={`flex items-start gap-3 p-4 rounded-2xl border transition-all text-left ${
              selected === cat.id
                ? "bg-[#7C3AED]/15 border-[#7C3AED]/50 shadow-[0_0_15px_rgba(124,58,237,0.15)]"
                : "bg-[#141414] border-white/5 hover:border-white/10 hover:bg-[#1a1a1a]"
            }`}
          >
            <span className="text-2xl mt-0.5">{cat.emoji}</span>
            <div>
              <span className={`text-sm font-medium block ${selected === cat.id ? "text-white" : "text-gray-300"}`}>
                {cat.label}
              </span>
              <span className="text-[10px] text-gray-600">{cat.desc}</span>
            </div>
          </button>
        ))}
      </div>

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
