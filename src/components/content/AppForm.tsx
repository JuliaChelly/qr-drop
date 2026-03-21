"use client";

import type { ContentData } from "@/lib/types";

interface Props {
  data: ContentData;
  onChange: (d: Partial<ContentData>) => void;
}

const input = "w-full bg-[#141414] border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#7C3AED]/50 transition-all";

export default function AppForm({ data, onChange }: Props) {
  return (
    <div className="space-y-5">
      <input
        className={input}
        placeholder="Nom de l'app"
        value={data.appName || ""}
        onChange={(e) => onChange({ appName: e.target.value })}
      />

      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className="text-lg">&#xF8FF;</span>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">App Store (iOS)</label>
        </div>
        <input
          className={input}
          type="url"
          placeholder="https://apps.apple.com/app/..."
          value={data.appStoreUrl || ""}
          onChange={(e) => onChange({ appStoreUrl: e.target.value })}
        />
      </div>

      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className="text-lg">{"\u25B6\uFE0F"}</span>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Play Store (Android)</label>
        </div>
        <input
          className={input}
          type="url"
          placeholder="https://play.google.com/store/apps/..."
          value={data.playStoreUrl || ""}
          onChange={(e) => onChange({ playStoreUrl: e.target.value })}
        />
      </div>

      <div className="p-3 rounded-xl bg-[#7C3AED]/5 border border-[#7C3AED]/10">
        <p className="text-xs text-gray-400">
          <span className="text-[#7C3AED] font-medium">Info :</span>{" "}
          En mode dynamique, le QR detecte automatiquement iOS/Android et redirige vers le bon store.
        </p>
      </div>
    </div>
  );
}
