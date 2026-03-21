"use client";

import type { ContentData } from "@/lib/types";

interface Props {
  data: ContentData;
  onChange: (d: Partial<ContentData>) => void;
}

const securityTypes = [
  { id: "WPA", label: "WPA2" },
  { id: "WPA3", label: "WPA3" },
  { id: "WEP", label: "WEP" },
  { id: "nopass", label: "Ouvert" },
];

const input = "w-full bg-[#141414] border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#7C3AED]/50 transition-all";

export default function WiFiForm({ data, onChange }: Props) {
  const security = data.wifiSecurity || "WPA";

  return (
    <div className="space-y-5">
      <input
        className={input}
        placeholder="Nom du reseau (SSID)"
        value={data.ssid || ""}
        onChange={(e) => onChange({ ssid: e.target.value })}
      />

      {security !== "nopass" && (
        <input
          className={input}
          type="password"
          placeholder="Mot de passe"
          value={data.wifiPassword || ""}
          onChange={(e) => onChange({ wifiPassword: e.target.value })}
        />
      )}

      <div>
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
          Securite
        </label>
        <div className="flex gap-2">
          {securityTypes.map((s) => (
            <button
              key={s.id}
              onClick={() => onChange({ wifiSecurity: s.id })}
              className={`flex-1 py-2.5 rounded-xl text-xs font-medium border transition-all ${
                security === s.id
                  ? "bg-[#7C3AED]/15 border-[#7C3AED]/50 text-white"
                  : "bg-[#141414] border-white/5 text-gray-400 hover:border-white/10"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-3 rounded-xl bg-[#7C3AED]/5 border border-[#7C3AED]/10">
        <p className="text-xs text-gray-400">
          <span className="text-[#7C3AED] font-medium">Apercu :</span>{" "}
          <span className="font-mono text-[10px] text-gray-500">
            WIFI:T:{security};S:{data.ssid || "..."};{security !== "nopass" ? `P:${data.wifiPassword ? "****" : "..."};` : ""};
          </span>
        </p>
      </div>
    </div>
  );
}
