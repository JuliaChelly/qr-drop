"use client";

interface UsageProps {
  selected: string;
  onSelect: (category: string) => void;
  onContinue: () => void;
}

const categories = [
  { id: "medical", emoji: "\u2695\uFE0F", label: "Medical" },
  { id: "livre", emoji: "\uD83D\uDCD6", label: "Livre" },
  { id: "evenement", emoji: "\uD83C\uDF89", label: "Evenement" },
  { id: "restaurant", emoji: "\uD83C\uDF7D\uFE0F", label: "Restaurant" },
  { id: "musique", emoji: "\uD83C\uDFB5", label: "Musique" },
  { id: "business", emoji: "\uD83D\uDCBC", label: "Business" },
  { id: "personnel", emoji: "\uD83D\uDC64", label: "Personnel" },
  { id: "education", emoji: "\uD83C\uDF93", label: "Education" },
];

export default function Usage({ selected, onSelect, onContinue }: UsageProps) {
  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <h2 className="text-xl font-bold text-white mb-2">
          C&apos;est pour quel usage ?
        </h2>
        <p className="text-sm text-gray-500">
          Choisissez la categorie qui correspond le mieux
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-10">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.id)}
            className={`flex items-center gap-3 p-4 rounded-2xl border transition-all text-left ${
              selected === cat.id
                ? "bg-[#7C3AED]/15 border-[#7C3AED]/50 shadow-[0_0_15px_rgba(124,58,237,0.15)]"
                : "bg-[#141414] border-white/5 hover:border-white/10 hover:bg-[#1a1a1a]"
            }`}
          >
            <span className="text-2xl">{cat.emoji}</span>
            <span
              className={`text-sm font-medium ${
                selected === cat.id ? "text-white" : "text-gray-300"
              }`}
            >
              {cat.label}
            </span>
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
