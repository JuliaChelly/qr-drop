"use client";

import { Plus, GripVertical, Trash2 } from "lucide-react";
import type { ContentData, LinkItem } from "@/lib/types";

interface Props {
  data: ContentData;
  onChange: (d: Partial<ContentData>) => void;
}

const pageStyles = [
  { id: "dark", label: "Dark", bg: "#0A0A0A" },
  { id: "light", label: "Light", bg: "#F5F5F5" },
  { id: "gradient", label: "Gradient", bg: "linear-gradient(135deg, #7C3AED, #EC4899)" },
  { id: "photo", label: "Photo", bg: "#1a1a1a" },
];

const EMOJIS = ["\uD83D\uDD17", "\uD83C\uDF10", "\uD83D\uDCF1", "\uD83C\uDFAC", "\uD83C\uDFB5", "\uD83D\uDCDD", "\uD83D\uDED2", "\uD83D\uDCBC", "\u2764\uFE0F", "\u2B50"];

export default function LinksForm({ data, onChange }: Props) {
  const links = data.links || [];

  const updateLink = (index: number, update: Partial<LinkItem>) => {
    const copy = [...links];
    copy[index] = { ...copy[index], ...update };
    onChange({ links: copy });
  };

  const addLink = () => {
    onChange({ links: [...links, { emoji: "\uD83D\uDD17", title: "", url: "" }] });
  };

  const removeLink = (index: number) => {
    onChange({ links: links.filter((_, i) => i !== index) });
  };

  const moveLink = (from: number, to: number) => {
    if (to < 0 || to >= links.length) return;
    const copy = [...links];
    const [item] = copy.splice(from, 1);
    copy.splice(to, 0, item);
    onChange({ links: copy });
  };

  return (
    <div className="space-y-5">
      {/* Slug */}
      <div>
        <label className="text-xs text-gray-500 block mb-1">URL de votre page</label>
        <div className="flex items-center gap-0 bg-[#141414] border border-white/10 rounded-xl overflow-hidden">
          <span className="px-3 text-xs text-gray-500 shrink-0">dropmyqr.com/p/</span>
          <input
            className="flex-1 bg-transparent py-3 text-white text-sm focus:outline-none"
            placeholder="mon-username"
            value={data.linksSlug || ""}
            onChange={(e) => onChange({ linksSlug: e.target.value.replace(/[^a-z0-9-]/g, "") })}
          />
        </div>
      </div>

      {/* Page style */}
      <div>
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Style de page</label>
        <div className="flex gap-2">
          {pageStyles.map((s) => (
            <button
              key={s.id}
              onClick={() => onChange({ linksStyle: s.id })}
              className={`flex-1 py-2 rounded-xl text-xs font-medium border transition-all ${
                (data.linksStyle || "dark") === s.id
                  ? "bg-[#7C3AED]/15 border-[#7C3AED]/50 text-white"
                  : "bg-[#141414] border-white/5 text-gray-400"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Links list */}
      <div className="space-y-2">
        {links.map((link, i) => (
          <div key={i} className="flex items-center gap-2 p-3 rounded-xl bg-[#141414] border border-white/5">
            <button
              onClick={() => moveLink(i, i - 1)}
              className="text-gray-600 hover:text-gray-400 cursor-grab"
            >
              <GripVertical className="w-4 h-4" />
            </button>
            {/* Emoji picker */}
            <select
              value={link.emoji}
              onChange={(e) => updateLink(i, { emoji: e.target.value })}
              className="bg-transparent text-lg w-8 cursor-pointer focus:outline-none"
            >
              {EMOJIS.map((e) => (
                <option key={e} value={e}>{e}</option>
              ))}
            </select>
            <input
              className="flex-1 bg-transparent text-white text-sm focus:outline-none"
              placeholder="Titre"
              value={link.title}
              onChange={(e) => updateLink(i, { title: e.target.value })}
            />
            <input
              className="flex-1 bg-transparent text-gray-400 text-xs focus:outline-none"
              placeholder="https://..."
              value={link.url}
              onChange={(e) => updateLink(i, { url: e.target.value })}
            />
            <button onClick={() => removeLink(i)} className="text-gray-600 hover:text-red-400">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={addLink}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-dashed border-white/10 text-gray-400 hover:text-white hover:border-white/20 transition-all text-sm"
      >
        <Plus className="w-4 h-4" />
        Ajouter un lien
      </button>

      {/* Live preview */}
      {links.length > 0 && (
        <div className="p-4 rounded-2xl" style={{
          background: (data.linksStyle || "dark") === "light" ? "#F5F5F5" :
                     (data.linksStyle || "dark") === "gradient" ? "linear-gradient(135deg, #7C3AED, #EC4899)" :
                     "#0A0A0A"
        }}>
          <p className="text-xs text-center mb-3 opacity-50" style={{
            color: (data.linksStyle || "dark") === "light" ? "#000" : "#fff"
          }}>
            Apercu
          </p>
          <div className="space-y-2">
            {links.filter((l) => l.title || l.url).map((link, i) => (
              <div key={i} className="flex items-center gap-2 px-4 py-2.5 rounded-xl" style={{
                background: (data.linksStyle || "dark") === "light" ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.1)"
              }}>
                <span>{link.emoji}</span>
                <span className="text-sm" style={{
                  color: (data.linksStyle || "dark") === "light" ? "#000" : "#fff"
                }}>{link.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
