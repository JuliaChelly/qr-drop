"use client";

import { useRef } from "react";
import { ArrowLeft, Upload } from "lucide-react";
import QRRenderer from "@/components/QRRenderer";
import type { ModuleStyle, EyeStyle, GradientType } from "@/components/QRRenderer";

interface DesignProps {
  link: string;
  fgColor: string;
  onFgColorChange: (color: string) => void;
  fgColor2: string;
  onFgColor2Change: (color: string) => void;
  gradientType: GradientType;
  onGradientTypeChange: (g: GradientType) => void;
  moduleStyle: string;
  onModuleStyleChange: (style: string) => void;
  eyeStyle: EyeStyle;
  onEyeStyleChange: (s: EyeStyle) => void;
  eyeColor: string;
  onEyeColorChange: (c: string) => void;
  centerEmoji: string;
  onCenterEmojiChange: (emoji: string) => void;
  centerImage: string | null;
  onCenterImageChange: (img: string | null) => void;
  bgImage: string | null;
  onBgImageChange: (img: string | null) => void;
  bgImageOpacity: number;
  onBgImageOpacityChange: (o: number) => void;
  title: string;
  onTitleChange: (t: string) => void;
  subtitle: string;
  onSubtitleChange: (s: string) => void;
  onBack: () => void;
  onPreview: () => void;
}

const moduleStyles: { id: ModuleStyle; label: string }[] = [
  { id: "square", label: "Carre" },
  { id: "rounded", label: "Arrondi" },
  { id: "circle", label: "Cercle" },
  { id: "wave", label: "Vagues" },
  { id: "diamond", label: "Diamant" },
  { id: "star", label: "Etoile" },
  { id: "cross", label: "Croix" },
  { id: "random", label: "Aleatoire" },
];

const eyeStyles: { id: EyeStyle; label: string }[] = [
  { id: "square", label: "Carre" },
  { id: "round", label: "Rond" },
  { id: "flower", label: "Fleur" },
  { id: "dot", label: "Dot" },
  { id: "diamond", label: "Diamant" },
];

const gradientPresets: { label: string; from: string; to: string; type: GradientType }[] = [
  { label: "Aucun", from: "", to: "", type: "none" },
  { label: "Violet → Rose", from: "#7C3AED", to: "#EC4899", type: "linear-diag" },
  { label: "Bleu → Cyan", from: "#3B82F6", to: "#06B6D4", type: "linear-diag" },
  { label: "Or → Orange", from: "#F59E0B", to: "#EF4444", type: "linear-diag" },
  { label: "Vert → Teal", from: "#10B981", to: "#06B6D4", type: "linear-diag" },
  { label: "Rose → Violet", from: "#EC4899", to: "#8B5CF6", type: "radial" },
];

const gradientDirections: { id: GradientType; label: string }[] = [
  { id: "linear-tb", label: "↓" },
  { id: "linear-lr", label: "→" },
  { id: "linear-diag", label: "↘" },
  { id: "radial", label: "◎" },
];

const centerEmojis = [
  "", "\u2764\uFE0F", "\u2B50", "\uD83C\uDFB5", "\uD83D\uDCF7",
  "\uD83C\uDF89", "\uD83C\uDF7D\uFE0F", "\uD83D\uDCBC", "\uD83C\uDF93",
  "\u2695\uFE0F", "\uD83D\uDCD6",
];

export default function Design({
  link,
  fgColor,
  onFgColorChange,
  fgColor2,
  onFgColor2Change,
  gradientType,
  onGradientTypeChange,
  moduleStyle,
  onModuleStyleChange,
  eyeStyle,
  onEyeStyleChange,
  eyeColor,
  onEyeColorChange,
  centerEmoji,
  onCenterEmojiChange,
  centerImage,
  onCenterImageChange,
  bgImage,
  onBgImageChange,
  bgImageOpacity,
  onBgImageOpacityChange,
  title,
  onTitleChange,
  subtitle,
  onSubtitleChange,
  onBack,
  onPreview,
}: DesignProps) {
  const centerFileRef = useRef<HTMLInputElement>(null);
  const bgFileRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      onCenterImageChange(ev.target?.result as string);
      onCenterEmojiChange("");
    };
    reader.readAsDataURL(file);
  };

  const handleBgImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onBgImageChange(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const sectionTitle = (text: string) => (
    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
      {text}
    </h3>
  );

  const btnClass = (active: boolean) =>
    `py-2 px-3 rounded-xl text-xs font-medium border transition-all ${
      active
        ? "bg-[#7C3AED]/15 border-[#7C3AED]/50 text-white"
        : "bg-[#141414] border-white/5 text-gray-400 hover:border-white/10"
    }`;

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <h2 className="text-xl font-bold text-white mb-2">
          Personnalisez votre QR code
        </h2>
        <p className="text-sm text-gray-500">
          Couleurs, forme, degrades et plus
        </p>
      </div>

      {/* QR Preview */}
      <div className="flex justify-center mb-8">
        <div className="p-6 rounded-2xl bg-[#141414] border border-white/5">
          <QRRenderer
            value={link || "https://qr-drop.com"}
            size={200}
            fgColor={fgColor}
            fgColor2={fgColor2}
            gradientType={gradientType}
            bgColor="#141414"
            moduleStyle={moduleStyle as ModuleStyle}
            eyeStyle={eyeStyle}
            eyeColor={eyeColor}
            centerImage={centerImage}
            centerEmoji={centerEmoji}
            bgImage={bgImage}
            bgImageOpacity={bgImageOpacity}
            level="H"
          />
          {title && (
            <p className="text-center text-sm font-semibold text-white mt-3">{title}</p>
          )}
          {subtitle && (
            <p className="text-center text-xs text-gray-500 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>

      {/* ── COULEUR ── */}
      <div className="mb-6">
        {sectionTitle("Couleur")}
        <div className="flex items-center gap-3 mb-3">
          <label className="text-xs text-gray-400">Debut</label>
          <input
            type="color"
            value={fgColor}
            onChange={(e) => onFgColorChange(e.target.value)}
            className="w-8 h-8 rounded-lg border border-white/10 cursor-pointer bg-transparent"
          />
          {gradientType !== "none" && (
            <>
              <label className="text-xs text-gray-400">Fin</label>
              <input
                type="color"
                value={fgColor2}
                onChange={(e) => onFgColor2Change(e.target.value)}
                className="w-8 h-8 rounded-lg border border-white/10 cursor-pointer bg-transparent"
              />
            </>
          )}
        </div>
      </div>

      {/* ── DEGRADE ── */}
      <div className="mb-6">
        {sectionTitle("Degrade")}
        <div className="flex flex-wrap gap-2 mb-3">
          {gradientPresets.map((p) => (
            <button
              key={p.label}
              onClick={() => {
                onGradientTypeChange(p.type);
                if (p.from) { onFgColorChange(p.from); onFgColor2Change(p.to); }
              }}
              className={btnClass(
                gradientType === p.type && (p.type === "none" || (fgColor === p.from && fgColor2 === p.to))
              )}
            >
              {p.type !== "none" && (
                <span
                  className="inline-block w-3 h-3 rounded-full mr-1.5 align-middle"
                  style={{ background: `linear-gradient(135deg, ${p.from}, ${p.to})` }}
                />
              )}
              {p.label}
            </button>
          ))}
        </div>
        {gradientType !== "none" && (
          <div className="flex gap-2">
            {gradientDirections.map((d) => (
              <button
                key={d.id}
                onClick={() => onGradientTypeChange(d.id)}
                className={btnClass(gradientType === d.id)}
              >
                {d.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── MODULES ── */}
      <div className="mb-6">
        {sectionTitle("Modules")}
        <div className="flex flex-wrap gap-2">
          {moduleStyles.map((ms) => (
            <button
              key={ms.id}
              onClick={() => onModuleStyleChange(ms.id)}
              className={btnClass(moduleStyle === ms.id)}
            >
              {ms.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── YEUX (FINDER PATTERNS) ── */}
      <div className="mb-6">
        {sectionTitle("Coins (yeux)")}
        <div className="flex flex-wrap gap-2 mb-3">
          {eyeStyles.map((es) => (
            <button
              key={es.id}
              onClick={() => onEyeStyleChange(es.id)}
              className={btnClass(eyeStyle === es.id)}
            >
              {es.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <label className="text-xs text-gray-400">Couleur des yeux</label>
          <input
            type="color"
            value={eyeColor || fgColor}
            onChange={(e) => onEyeColorChange(e.target.value)}
            className="w-8 h-8 rounded-lg border border-white/10 cursor-pointer bg-transparent"
          />
          {eyeColor && (
            <button
              onClick={() => onEyeColorChange("")}
              className="text-xs text-gray-500 hover:text-white transition-all"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* ── IMAGE DE FOND ── */}
      <div className="mb-6">
        {sectionTitle("Image de fond")}
        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={() => bgFileRef.current?.click()}
            className={btnClass(!!bgImage)}
          >
            <Upload className="w-3.5 h-3.5 inline mr-1.5" />
            {bgImage ? "Changer" : "Uploader"}
          </button>
          {bgImage && (
            <button
              onClick={() => onBgImageChange(null)}
              className="text-xs text-gray-500 hover:text-white transition-all"
            >
              Supprimer
            </button>
          )}
          <input
            ref={bgFileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleBgImageUpload}
          />
        </div>
        {bgImage && (
          <div className="flex items-center gap-3">
            <label className="text-xs text-gray-400">Opacite</label>
            <input
              type="range"
              min={0.1}
              max={0.4}
              step={0.05}
              value={bgImageOpacity}
              onChange={(e) => onBgImageOpacityChange(parseFloat(e.target.value))}
              className="flex-1 accent-[#7C3AED]"
            />
            <span className="text-xs text-gray-500 w-8 text-right">
              {Math.round(bgImageOpacity * 100)}%
            </span>
          </div>
        )}
      </div>

      {/* ── CENTRE ── */}
      <div className="mb-6">
        {sectionTitle("Centre")}
        <div className="flex flex-wrap gap-2 items-center">
          {centerEmojis.map((emoji, i) => (
            <button
              key={i}
              onClick={() => {
                onCenterEmojiChange(emoji);
                onCenterImageChange(null);
              }}
              className={`w-10 h-10 rounded-xl border flex items-center justify-center text-lg transition-all ${
                centerEmoji === emoji && !centerImage
                  ? "bg-[#7C3AED]/15 border-[#7C3AED]/50"
                  : "bg-[#141414] border-white/5 hover:border-white/10"
              }`}
            >
              {emoji || "\u2716"}
            </button>
          ))}
          <button
            onClick={() => centerFileRef.current?.click()}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all ${
              centerImage
                ? "bg-[#7C3AED]/15 border-[#7C3AED]/50"
                : "bg-[#141414] border-white/5 hover:border-white/10"
            }`}
          >
            <Upload className="w-4 h-4 text-gray-400" />
          </button>
          <input
            ref={centerFileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageUpload}
          />
        </div>
      </div>

      {/* ── TITRE / SOUS-TITRE ── */}
      <div className="space-y-3 mb-8">
        <input
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Titre (optionnel)"
          className="w-full bg-[#141414] border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#7C3AED]/50 transition-all"
        />
        <input
          type="text"
          value={subtitle}
          onChange={(e) => onSubtitleChange(e.target.value)}
          placeholder="Sous-titre (optionnel)"
          className="w-full bg-[#141414] border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#7C3AED]/50 transition-all"
        />
      </div>

      {/* Buttons */}
      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#141414] border border-white/5 text-gray-400 hover:text-white hover:border-white/10 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour
        </button>
        <button
          onClick={onPreview}
          className="flex-1 py-3.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold transition-all shadow-[0_0_20px_rgba(124,58,237,0.3)]"
        >
          Apercu final
        </button>
      </div>
    </div>
  );
}
