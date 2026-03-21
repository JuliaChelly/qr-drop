"use client";

import type { ContentData } from "@/lib/types";

interface Props {
  data: ContentData;
  onChange: (d: Partial<ContentData>) => void;
}

const platforms = [
  { id: "lydia", label: "Lydia", color: "#0066FF" },
  { id: "paypal", label: "PayPal", color: "#003087" },
  { id: "stripe", label: "Stripe", color: "#635BFF" },
  { id: "sumeria", label: "Sumeria", color: "#00D4AA" },
  { id: "crypto", label: "Crypto", color: "#F7931A" },
  { id: "iban", label: "Virement IBAN", color: "#10B981" },
];

const input = "w-full bg-[#141414] border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#7C3AED]/50 transition-all";

export default function PaymentForm({ data, onChange }: Props) {
  const selected = data.paymentPlatform || "";

  return (
    <div className="space-y-5">
      <div>
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
          Plateforme
        </label>
        <div className="grid grid-cols-3 gap-2">
          {platforms.map((p) => (
            <button
              key={p.id}
              onClick={() => onChange({ paymentPlatform: p.id })}
              className={`py-2.5 rounded-xl text-xs font-medium border transition-all ${
                selected === p.id
                  ? "border-[#7C3AED]/50 text-white"
                  : "bg-[#141414] border-white/5 text-gray-400 hover:border-white/10"
              }`}
              style={selected === p.id ? { backgroundColor: p.color + "15" } : {}}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <input
        className={input}
        placeholder={selected === "iban" ? "FR76 XXXX XXXX XXXX" : selected === "crypto" ? "Adresse wallet" : "Lien ou username"}
        value={data.paymentLink || ""}
        onChange={(e) => onChange({ paymentLink: e.target.value })}
      />

      <div className="grid grid-cols-2 gap-2">
        <input
          className={input}
          placeholder="Montant suggere (opt.)"
          value={data.paymentAmount || ""}
          onChange={(e) => onChange({ paymentAmount: e.target.value })}
        />
        <input
          className={input}
          placeholder="Message (opt.)"
          value={data.paymentMessage || ""}
          onChange={(e) => onChange({ paymentMessage: e.target.value })}
        />
      </div>
    </div>
  );
}
