"use client";

import type { ContentData } from "@/lib/types";

interface Props {
  data: ContentData;
  onChange: (d: Partial<ContentData>) => void;
}

const input = "w-full bg-[#141414] border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#7C3AED]/50 transition-all";

export default function EventForm({ data, onChange }: Props) {
  return (
    <div className="space-y-4">
      <input
        className={input}
        placeholder="Nom de l'evenement"
        value={data.eventName || ""}
        onChange={(e) => onChange({ eventName: e.target.value })}
      />

      <input
        className={input}
        placeholder="Lieu"
        value={data.eventLocation || ""}
        onChange={(e) => onChange({ eventLocation: e.target.value })}
      />

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs text-gray-500 block mb-1">Debut</label>
          <input
            className={input}
            type="datetime-local"
            value={data.eventStart || ""}
            onChange={(e) => onChange({ eventStart: e.target.value })}
          />
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-1">Fin</label>
          <input
            className={input}
            type="datetime-local"
            value={data.eventEnd || ""}
            onChange={(e) => onChange({ eventEnd: e.target.value })}
          />
        </div>
      </div>

      <textarea
        className={`${input} resize-none h-20`}
        placeholder="Description"
        value={data.eventDescription || ""}
        onChange={(e) => onChange({ eventDescription: e.target.value })}
      />

      <input
        className={input}
        type="url"
        placeholder="Lien visio (Zoom, Meet...)"
        value={data.eventLink || ""}
        onChange={(e) => onChange({ eventLink: e.target.value })}
      />

      <div className="p-3 rounded-xl bg-[#7C3AED]/5 border border-[#7C3AED]/10">
        <p className="text-xs text-gray-400">
          <span className="text-[#7C3AED] font-medium">Format :</span>{" "}
          Le QR generera un fichier iCalendar (.ics) compatible avec tous les calendriers.
        </p>
      </div>
    </div>
  );
}
