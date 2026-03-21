"use client";

import { useRef, useCallback, useState } from "react";
import { Download, Pencil, Plus } from "lucide-react";
import QRRenderer from "@/components/QRRenderer";
import type { ModuleStyle, EyeStyle, GradientType } from "@/components/QRRenderer";

interface ResultProps {
  link: string;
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
  credits: number;
  animation: "none" | "shimmer" | "pulse" | "glow";
  onAnimationChange: (a: "none" | "shimmer" | "pulse" | "glow") => void;
  onDownload: () => void;
  onEdit: () => void;
  onNew: () => void;
}

const animations = [
  { id: "none" as const, label: "Aucun" },
  { id: "shimmer" as const, label: "Shimmer" },
  { id: "pulse" as const, label: "Pulse" },
  { id: "glow" as const, label: "Glow" },
];

export default function Result({
  link,
  fgColor,
  fgColor2,
  gradientType,
  moduleStyle,
  eyeStyle,
  eyeColor,
  centerEmoji,
  centerImage,
  bgImage,
  bgImageOpacity,
  title,
  subtitle,
  credits,
  animation,
  onAnimationChange,
  onDownload,
  onEdit,
  onNew,
}: ResultProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [downloading, setDownloading] = useState(false);

  const handleDownloadPNG = useCallback(() => {
    if (!svgRef.current || downloading) return;
    setDownloading(true);
    const canvas = document.createElement("canvas");
    const exportSize = 1024;
    canvas.width = exportSize;
    canvas.height = exportSize;
    const ctx = canvas.getContext("2d");
    if (!ctx) { setDownloading(false); return; }
    const data = new XMLSerializer().serializeToString(svgRef.current);
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, exportSize, exportSize);
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = "qr-drop.png";
      a.click();
      onDownload();
      setDownloading(false);
    };
    img.onerror = () => setDownloading(false);
    img.src =
      "data:image/svg+xml;base64," +
      btoa(unescape(encodeURIComponent(data)));
  }, [onDownload, downloading]);

  const animClass =
    animation === "shimmer" ? "qr-shimmer" :
    animation === "pulse" ? "qr-pulse" :
    animation === "glow" ? "qr-glow" : "";

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-white mb-2">Votre QR code</h2>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span className="text-xs font-medium text-emerald-400">
            {credits} telechargement{credits > 1 ? "s" : ""} gratuit
            {credits > 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* Premium glassmorphism card */}
      <div className="flex justify-center mb-6">
        <div className={`relative p-8 rounded-3xl overflow-hidden ${animClass}`}
          style={{
            background: "linear-gradient(145deg, rgba(124,58,237,0.08) 0%, rgba(20,20,20,0.95) 50%, rgba(124,58,237,0.05) 100%)",
            border: "1px solid rgba(124,58,237,0.15)",
            boxShadow: "0 25px 60px -12px rgba(0,0,0,0.5), 0 0 40px rgba(124,58,237,0.15), inset 0 1px 0 rgba(255,255,255,0.05)",
            backdropFilter: "blur(20px)",
          }}
        >
          {/* Glass reflection */}
          <div
            className="absolute top-0 left-0 right-0 h-1/3 pointer-events-none"
            style={{
              background: "linear-gradient(180deg, rgba(255,255,255,0.03) 0%, transparent 100%)",
              borderRadius: "1.5rem 1.5rem 0 0",
            }}
          />

          <div className="relative">
            <QRRenderer
              ref={svgRef}
              value={link || "https://qr-drop.com"}
              size={280}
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
          </div>

          {(title || subtitle) && (
            <div className="mt-5 text-center">
              {title && (
                <p className="text-sm font-semibold text-white">{title}</p>
              )}
              {subtitle && (
                <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
              )}
            </div>
          )}

          {/* Bottom reflection line */}
          <div
            className="absolute bottom-0 left-[10%] right-[10%] h-px"
            style={{
              background: "linear-gradient(90deg, transparent, rgba(124,58,237,0.3), transparent)",
            }}
          />
        </div>
      </div>

      {/* Animation selector */}
      <div className="mb-6">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Animation
        </p>
        <div className="flex gap-2">
          {animations.map((a) => (
            <button
              key={a.id}
              onClick={() => onAnimationChange(a.id)}
              className={`flex-1 py-2 rounded-xl text-xs font-medium border transition-all ${
                animation === a.id
                  ? "bg-[#7C3AED]/15 border-[#7C3AED]/50 text-white"
                  : "bg-[#141414] border-white/5 text-gray-400 hover:border-white/10"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      {/* Download button */}
      <button
        onClick={handleDownloadPNG}
        disabled={downloading}
        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold transition-all shadow-[0_0_20px_rgba(124,58,237,0.4)] mb-3 disabled:opacity-50"
      >
        <Download className="w-5 h-5" />
        {downloading ? "Export..." : "Telecharger PNG"}
      </button>

      {/* Secondary buttons */}
      <div className="flex gap-3">
        <button
          onClick={onEdit}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#141414] border border-white/5 text-gray-400 hover:text-white hover:border-white/10 transition-all"
        >
          <Pencil className="w-4 h-4" />
          Modifier
        </button>
        <button
          onClick={onNew}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#141414] border border-white/5 text-gray-400 hover:text-white hover:border-white/10 transition-all"
        >
          <Plus className="w-4 h-4" />
          Nouveau QR
        </button>
      </div>
    </div>
  );
}
