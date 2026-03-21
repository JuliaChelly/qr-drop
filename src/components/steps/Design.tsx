"use client";

import { useRef, useEffect } from "react";
import { ArrowLeft, Upload } from "lucide-react";
import QRRenderer from "@/components/QRRenderer";
import type { ModuleStyle, EyeStyle, GradientType } from "@/components/QRRenderer";
import type { UsageId } from "@/lib/types";

interface DesignState {
  fgColor: string;
  fgColor2: string;
  gradientType: GradientType;
  moduleStyle: string;
  eyeStyle: EyeStyle;
  eyeColor: string;
  centerEmoji: string;
  centerImage: string | null;
  bgImage: string | null;
  bgImageOpacity: number;
  title: string;
  subtitle: string;
}

interface DesignProps {
  qrValue: string;
  usage: UsageId | "";
  design: DesignState;
  onChange: (d: Partial<DesignState>) => void;
  onBack: () => void;
  onPreview: () => void;
  ecl?: "L" | "M" | "Q" | "H";
}

// Usage-based design presets
const USAGE_PRESETS: Record<string, { label: string; d: Partial<DesignState> }[]> = {
  business: [
    { label: "Corporate", d: { fgColor: "#1E293B", gradientType: "none", moduleStyle: "square", eyeStyle: "square" } },
    { label: "Moderne", d: { fgColor: "#3B82F6", fgColor2: "#06B6D4", gradientType: "linear-diag", moduleStyle: "rounded", eyeStyle: "round" } },
    { label: "Elegant", d: { fgColor: "#7C3AED", gradientType: "none", moduleStyle: "circle", eyeStyle: "dot" } },
  ],
  music: [
    { label: "Neon", d: { fgColor: "#EC4899", fgColor2: "#8B5CF6", gradientType: "linear-diag", moduleStyle: "circle", eyeStyle: "round" } },
    { label: "Vinyl", d: { fgColor: "#FFFFFF", gradientType: "none", moduleStyle: "circle", eyeStyle: "dot" } },
    { label: "Festival", d: { fgColor: "#F59E0B", fgColor2: "#EF4444", gradientType: "radial", moduleStyle: "star", eyeStyle: "flower" } },
  ],
  event: [
    { label: "Festif", d: { fgColor: "#F59E0B", fgColor2: "#EC4899", gradientType: "linear-diag", moduleStyle: "star", eyeStyle: "flower" } },
    { label: "Chic", d: { fgColor: "#7C3AED", gradientType: "none", moduleStyle: "diamond", eyeStyle: "diamond" } },
    { label: "Fun", d: { fgColor: "#10B981", fgColor2: "#3B82F6", gradientType: "radial", moduleStyle: "random", eyeStyle: "round" } },
  ],
  restaurant: [
    { label: "Chaleureux", d: { fgColor: "#F59E0B", gradientType: "none", moduleStyle: "rounded", eyeStyle: "round" } },
    { label: "Bistro", d: { fgColor: "#92400E", gradientType: "none", moduleStyle: "square", eyeStyle: "square" } },
    { label: "Moderne", d: { fgColor: "#EF4444", fgColor2: "#F59E0B", gradientType: "linear-lr", moduleStyle: "circle", eyeStyle: "dot" } },
  ],
};

const moduleStyles: { id: ModuleStyle; label: string }[] = [
  { id: "square", label: "Carre" },
  { id: "rounded", label: "Arrondi" },
  { id: "circle", label: "Cercle" },
  { id: "diamond", label: "Diamant" },
  { id: "star", label: "Etoile" },
  { id: "wave", label: "Vague" },
];

const eyeStyles: { id: EyeStyle; label: string }[] = [
  { id: "square", label: "Carre" },
  { id: "round", label: "Rond" },
  { id: "flower", label: "Fleur" },
  { id: "diamond", label: "Diamant" },
];

const gradientPresets: { label: string; from: string; to: string; type: GradientType }[] = [
  { label: "Aucun", from: "", to: "", type: "none" },
  { label: "Violet-Rose", from: "#7C3AED", to: "#EC4899", type: "linear-diag" },
  { label: "Bleu-Cyan", from: "#3B82F6", to: "#06B6D4", type: "linear-diag" },
  { label: "Or-Orange", from: "#F59E0B", to: "#EF4444", type: "linear-diag" },
  { label: "Vert-Teal", from: "#10B981", to: "#06B6D4", type: "linear-diag" },
  { label: "Rose-Violet", from: "#EC4899", to: "#8B5CF6", type: "radial" },
];

const gradientDirs: { id: GradientType; label: string }[] = [
  { id: "linear-tb", label: "\u2193" },
  { id: "linear-lr", label: "\u2192" },
  { id: "linear-diag", label: "\u2198" },
  { id: "radial", label: "\u25CE" },
];

const solidColors = ["#7C3AED", "#3B82F6", "#EC4899", "#EF4444", "#F59E0B", "#10B981", "#1E293B", "#FFFFFF"];

const centerEmojis = [
  "", "\u2764\uFE0F", "\u2B50", "\uD83C\uDFB5", "\uD83D\uDCF7",
  "\uD83C\uDF89", "\uD83C\uDF7D\uFE0F", "\uD83D\uDCBC", "\uD83C\uDF93",
  "\u2695\uFE0F", "\uD83D\uDCD6",
];

export default function Design({ qrValue, usage, design, onChange, onBack, onPreview, ecl = "L" }: DesignProps) {
  const centerFileRef = useRef<HTMLInputElement>(null);
  const bgFileRef = useRef<HTMLInputElement>(null);
  const appliedPreset = useRef(false);

  // Auto-apply first preset on mount if no customization done
  useEffect(() => {
    if (!appliedPreset.current && usage && USAGE_PRESETS[usage]) {
      appliedPreset.current = true;
    }
  }, [usage]);

  const handleCenterImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      onChange({ centerImage: ev.target?.result as string, centerEmoji: "" });
    };
    reader.readAsDataURL(file);
  };

  const handleBgImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onChange({ bgImage: ev.target?.result as string });
    reader.readAsDataURL(file);
  };

  const section = (title: string) => (
    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">{title}</h3>
  );

  const btn = (active: boolean) =>
    `py-2 px-3 rounded-xl text-xs font-medium border transition-all ${
      active ? "bg-[#7C3AED]/15 border-[#7C3AED]/50 text-white" : "bg-[#141414] border-white/5 text-gray-400 hover:border-white/10"
    }`;

  const presets = usage && USAGE_PRESETS[usage] ? USAGE_PRESETS[usage] : null;

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <h2 className="text-xl font-bold text-white mb-2">Personnalisez votre QR</h2>
        <p className="text-sm text-gray-500">Apercu en temps reel</p>
      </div>

      {/* QR Preview */}
      <div className="flex justify-center mb-8">
        <div className="p-6 rounded-2xl bg-[#141414] border border-white/5">
          <QRRenderer
            value={qrValue || "https://dropmyqr.com"}
            size={200}
            fgColor={design.fgColor}
            fgColor2={design.fgColor2}
            gradientType={design.gradientType}
            bgColor="#141414"
            moduleStyle={design.moduleStyle as ModuleStyle}
            eyeStyle={design.eyeStyle}
            eyeColor={design.eyeColor}
            centerImage={design.centerImage}
            centerEmoji={design.centerEmoji}
            bgImage={design.bgImage}
            bgImageOpacity={design.bgImageOpacity}
            level={ecl}
          />
          {design.title && <p className="text-center text-sm font-semibold text-white mt-3">{design.title}</p>}
          {design.subtitle && <p className="text-center text-xs text-gray-500 mt-0.5">{design.subtitle}</p>}
        </div>
      </div>

      {/* Usage presets */}
      {presets && (
        <div className="mb-6">
          {section("Designs suggeres")}
          <div className="flex gap-2">
            {presets.map((p) => (
              <button
                key={p.label}
                onClick={() => onChange(p.d)}
                className="flex-1 py-2.5 rounded-xl text-xs font-medium border bg-[#141414] border-white/5 text-gray-400 hover:border-[#7C3AED]/30 hover:text-white transition-all"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Couleur */}
      <div className="mb-6">
        {section("Couleur")}
        <div className="flex items-center gap-2 mb-3">
          {solidColors.map((c) => (
            <button
              key={c}
              onClick={() => onChange({ fgColor: c, gradientType: "none" })}
              className={`w-7 h-7 rounded-lg border-2 transition-all ${
                design.fgColor === c && design.gradientType === "none" ? "border-white scale-110" : "border-transparent hover:scale-105"
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
          <input
            type="color"
            value={design.fgColor}
            onChange={(e) => onChange({ fgColor: e.target.value })}
            className="w-7 h-7 rounded-lg border border-white/10 cursor-pointer bg-transparent"
          />
        </div>
      </div>

      {/* Degrades */}
      <div className="mb-6">
        {section("Degrade")}
        <div className="flex flex-wrap gap-2 mb-3">
          {gradientPresets.map((p) => (
            <button
              key={p.label}
              onClick={() => {
                onChange({ gradientType: p.type });
                if (p.from) onChange({ fgColor: p.from, fgColor2: p.to, gradientType: p.type });
              }}
              className={btn(
                design.gradientType === p.type && (p.type === "none" || (design.fgColor === p.from && design.fgColor2 === p.to))
              )}
            >
              {p.type !== "none" && (
                <span className="inline-block w-3 h-3 rounded-full mr-1.5 align-middle"
                  style={{ background: `linear-gradient(135deg, ${p.from}, ${p.to})` }} />
              )}
              {p.label}
            </button>
          ))}
        </div>
        {design.gradientType !== "none" && (
          <div className="flex items-center gap-2">
            <input type="color" value={design.fgColor} onChange={(e) => onChange({ fgColor: e.target.value })} className="w-7 h-7 rounded-lg border border-white/10 cursor-pointer bg-transparent" />
            <span className="text-gray-600">{"\u2192"}</span>
            <input type="color" value={design.fgColor2} onChange={(e) => onChange({ fgColor2: e.target.value })} className="w-7 h-7 rounded-lg border border-white/10 cursor-pointer bg-transparent" />
            <div className="flex gap-1 ml-auto">
              {gradientDirs.map((d) => (
                <button key={d.id} onClick={() => onChange({ gradientType: d.id })} className={btn(design.gradientType === d.id)}>
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modules */}
      <div className="mb-6">
        {section("Modules")}
        <div className="flex flex-wrap gap-2">
          {moduleStyles.map((ms) => (
            <button key={ms.id} onClick={() => onChange({ moduleStyle: ms.id })} className={btn(design.moduleStyle === ms.id)}>
              {ms.label}
            </button>
          ))}
        </div>
      </div>

      {/* Yeux */}
      <div className="mb-6">
        {section("Coins (yeux)")}
        <div className="flex flex-wrap gap-2 mb-3">
          {eyeStyles.map((es) => (
            <button key={es.id} onClick={() => onChange({ eyeStyle: es.id })} className={btn(design.eyeStyle === es.id)}>
              {es.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <label className="text-xs text-gray-400">Couleur</label>
          <input type="color" value={design.eyeColor || design.fgColor} onChange={(e) => onChange({ eyeColor: e.target.value })}
            className="w-7 h-7 rounded-lg border border-white/10 cursor-pointer bg-transparent" />
          {design.eyeColor && (
            <button onClick={() => onChange({ eyeColor: "" })} className="text-xs text-gray-600 hover:text-white">Reset</button>
          )}
        </div>
      </div>

      {/* Image de fond */}
      <div className="mb-6">
        {section("Image de fond")}
        <div className="flex items-center gap-3 mb-2">
          <button onClick={() => bgFileRef.current?.click()} className={btn(!!design.bgImage)}>
            <Upload className="w-3.5 h-3.5 inline mr-1" />{design.bgImage ? "Changer" : "Uploader"}
          </button>
          {design.bgImage && (
            <button onClick={() => onChange({ bgImage: null })} className="text-xs text-gray-600 hover:text-white">Supprimer</button>
          )}
          <input ref={bgFileRef} type="file" accept="image/*" className="hidden" onChange={handleBgImage} />
        </div>
        {design.bgImage && (
          <div className="flex items-center gap-3">
            <label className="text-xs text-gray-400">Opacite</label>
            <input type="range" min={0.1} max={0.4} step={0.05} value={design.bgImageOpacity}
              onChange={(e) => onChange({ bgImageOpacity: parseFloat(e.target.value) })} className="flex-1 accent-[#7C3AED]" />
            <span className="text-xs text-gray-500 w-8 text-right">{Math.round(design.bgImageOpacity * 100)}%</span>
          </div>
        )}
      </div>

      {/* Centre */}
      <div className="mb-6">
        {section("Centre")}
        <div className="flex flex-wrap gap-2 items-center">
          {centerEmojis.map((emoji, i) => (
            <button key={i}
              onClick={() => onChange({ centerEmoji: emoji, centerImage: null })}
              className={`w-10 h-10 rounded-xl border flex items-center justify-center text-lg transition-all ${
                design.centerEmoji === emoji && !design.centerImage ? "bg-[#7C3AED]/15 border-[#7C3AED]/50" : "bg-[#141414] border-white/5 hover:border-white/10"
              }`}
            >
              {emoji || "\u2716"}
            </button>
          ))}
          <button onClick={() => centerFileRef.current?.click()}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all ${
              design.centerImage ? "bg-[#7C3AED]/15 border-[#7C3AED]/50" : "bg-[#141414] border-white/5 hover:border-white/10"
            }`}>
            <Upload className="w-4 h-4 text-gray-400" />
          </button>
          <input ref={centerFileRef} type="file" accept="image/*" className="hidden" onChange={handleCenterImage} />
        </div>
      </div>

      {/* Titre */}
      <div className="space-y-3 mb-8">
        <input type="text" value={design.title} onChange={(e) => onChange({ title: e.target.value })} placeholder="Titre (optionnel)"
          className="w-full bg-[#141414] border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#7C3AED]/50 transition-all" />
        <input type="text" value={design.subtitle} onChange={(e) => onChange({ subtitle: e.target.value })} placeholder="Sous-titre (optionnel)"
          className="w-full bg-[#141414] border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#7C3AED]/50 transition-all" />
      </div>

      {/* Buttons */}
      <div className="flex gap-3">
        <button onClick={onBack}
          className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#141414] border border-white/5 text-gray-400 hover:text-white hover:border-white/10 transition-all">
          <ArrowLeft className="w-4 h-4" />Retour
        </button>
        <button onClick={onPreview}
          className="flex-1 py-3.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold transition-all shadow-[0_0_20px_rgba(124,58,237,0.3)]">
          Apercu final
        </button>
      </div>
    </div>
  );
}
