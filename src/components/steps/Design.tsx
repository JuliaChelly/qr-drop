"use client";

import { useRef } from "react";
import { ArrowLeft, Upload } from "lucide-react";
import QRRenderer from "@/components/QRRenderer";

interface DesignProps {
  link: string;
  fgColor: string;
  onFgColorChange: (color: string) => void;
  moduleStyle: string;
  onModuleStyleChange: (style: string) => void;
  centerEmoji: string;
  onCenterEmojiChange: (emoji: string) => void;
  centerImage: string | null;
  onCenterImageChange: (img: string | null) => void;
  title: string;
  onTitleChange: (t: string) => void;
  subtitle: string;
  onSubtitleChange: (s: string) => void;
  onBack: () => void;
  onPreview: () => void;
}

const colors = [
  "#7C3AED", "#8B5CF6", "#A78BFA", "#6D28D9", "#5B21B6",
  "#EC4899", "#F472B6", "#EF4444", "#F59E0B", "#FBBF24",
  "#10B981", "#34D399", "#3B82F6", "#60A5FA", "#06B6D4",
  "#FFFFFF",
];

const moduleStyles = [
  { id: "square", label: "Carre" },
  { id: "rounded", label: "Arrondi" },
  { id: "circle", label: "Cercle" },
] as const;

const centerEmojis = [
  "", "\u2764\uFE0F", "\u2B50", "\uD83C\uDFB5", "\uD83D\uDCF7",
  "\uD83C\uDF89", "\uD83C\uDF7D\uFE0F", "\uD83D\uDCBC", "\uD83C\uDF93",
  "\u2695\uFE0F", "\uD83D\uDCD6",
];

export default function Design({
  link,
  fgColor,
  onFgColorChange,
  moduleStyle,
  onModuleStyleChange,
  centerEmoji,
  onCenterEmojiChange,
  centerImage,
  onCenterImageChange,
  title,
  onTitleChange,
  subtitle,
  onSubtitleChange,
  onBack,
  onPreview,
}: DesignProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <h2 className="text-xl font-bold text-white mb-2">
          Personnalisez votre QR code
        </h2>
        <p className="text-sm text-gray-500">
          Couleurs, forme et contenu central
        </p>
      </div>

      {/* QR Preview */}
      <div className="flex justify-center mb-8">
        <div className="p-6 rounded-2xl bg-[#141414] border border-white/5">
          <QRRenderer
            value={link || "https://qr-drop.com"}
            size={200}
            fgColor={fgColor}
            bgColor="#141414"
            moduleStyle={moduleStyle as "square" | "rounded" | "circle"}
            centerImage={centerImage}
            centerEmoji={centerEmoji}
            level="H"
          />
          {title && (
            <p className="text-center text-sm font-semibold text-white mt-3">
              {title}
            </p>
          )}
          {subtitle && (
            <p className="text-center text-xs text-gray-500 mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {/* COULEUR */}
      <div className="mb-6">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Couleur
        </h3>
        <div className="flex flex-wrap gap-2">
          {colors.map((color) => (
            <button
              key={color}
              onClick={() => onFgColorChange(color)}
              className={`w-8 h-8 rounded-lg border-2 transition-all ${
                fgColor === color
                  ? "border-white scale-110"
                  : "border-transparent hover:scale-105"
              }`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>

      {/* MODULES */}
      <div className="mb-6">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Modules
        </h3>
        <div className="flex gap-2">
          {moduleStyles.map((ms) => (
            <button
              key={ms.id}
              onClick={() => onModuleStyleChange(ms.id)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                moduleStyle === ms.id
                  ? "bg-[#7C3AED]/15 border-[#7C3AED]/50 text-white"
                  : "bg-[#141414] border-white/5 text-gray-400 hover:border-white/10"
              }`}
            >
              {ms.label}
            </button>
          ))}
        </div>
      </div>

      {/* CENTRE */}
      <div className="mb-6">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Centre
        </h3>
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
            onClick={() => fileInputRef.current?.click()}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all ${
              centerImage
                ? "bg-[#7C3AED]/15 border-[#7C3AED]/50"
                : "bg-[#141414] border-white/5 hover:border-white/10"
            }`}
          >
            <Upload className="w-4 h-4 text-gray-400" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageUpload}
          />
        </div>
      </div>

      {/* TITRE / SOUS-TITRE */}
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
