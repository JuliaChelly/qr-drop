"use client";

import { useState } from "react";
import type { ContentData } from "@/lib/types";

interface Props {
  data: ContentData;
  onChange: (d: Partial<ContentData>) => void;
}

const input = "w-full bg-[#141414] border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#7C3AED]/50 transition-all";

export default function SmsEmailForm({ data, onChange }: Props) {
  const [tab, setTab] = useState<"sms" | "email">("sms");

  return (
    <div className="space-y-5">
      <div className="flex gap-1 p-1 bg-[#141414] rounded-xl">
        {(["sms", "email"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
              tab === t ? "bg-[#7C3AED] text-white" : "text-gray-400"
            }`}
          >
            {t === "sms" ? "SMS" : "Email"}
          </button>
        ))}
      </div>

      {tab === "sms" ? (
        <div className="space-y-3">
          <input
            className={input}
            type="tel"
            placeholder="Numero de telephone (+33...)"
            value={data.smsNumber || ""}
            onChange={(e) => onChange({ smsNumber: e.target.value })}
          />
          <textarea
            className={`${input} resize-none h-24`}
            placeholder="Message pre-rempli (optionnel)"
            value={data.smsMessage || ""}
            onChange={(e) => onChange({ smsMessage: e.target.value })}
          />
        </div>
      ) : (
        <div className="space-y-3">
          <input
            className={input}
            type="email"
            placeholder="Adresse email destinataire"
            value={data.emailTo || ""}
            onChange={(e) => onChange({ emailTo: e.target.value })}
          />
          <input
            className={input}
            placeholder="Objet"
            value={data.emailSubject || ""}
            onChange={(e) => onChange({ emailSubject: e.target.value })}
          />
          <textarea
            className={`${input} resize-none h-24`}
            placeholder="Corps du message"
            value={data.emailBody || ""}
            onChange={(e) => onChange({ emailBody: e.target.value })}
          />
        </div>
      )}
    </div>
  );
}
