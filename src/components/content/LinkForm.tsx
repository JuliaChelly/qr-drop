"use client";

import type { ContentData } from "@/lib/types";

interface Props {
  data: ContentData;
  onChange: (d: Partial<ContentData>) => void;
}

export default function LinkForm({ data, onChange }: Props) {
  return (
    <div>
      <input
        type="url"
        value={data.url || ""}
        onChange={(e) => onChange({ url: e.target.value })}
        placeholder="https://example.com"
        className="w-full bg-[#141414] border border-white/10 rounded-xl px-4 py-3.5 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#7C3AED]/50 transition-all"
      />
      <p className="text-xs text-gray-600 mt-2">Entrez l&apos;URL vers laquelle le QR code redirigera.</p>
    </div>
  );
}
