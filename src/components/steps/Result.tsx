"use client";

import { useRef, useCallback, useState, useEffect } from "react";
import { Download, Pencil, Plus, Copy, Share2, Printer, Zap, Code, Check, FileImage } from "lucide-react";
import QRRenderer from "@/components/QRRenderer";
import type { ModuleStyle, EyeStyle, GradientType } from "@/components/QRRenderer";
import type { QRMode } from "@/lib/types";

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

interface ResultProps {
  qrValue: string;
  qrMode: QRMode;
  dynamicUrl?: string;
  design: DesignState;
  credits: number;
  animation: "none" | "shimmer" | "pulse" | "glow";
  onAnimationChange: (a: "none" | "shimmer" | "pulse" | "glow") => void;
  onDownload: () => void;
  onEdit: () => void;
  onNew: () => void;
  ecl?: "L" | "M" | "Q" | "H";
}

const animations = [
  { id: "none" as const, label: "Aucun" },
  { id: "shimmer" as const, label: "Shimmer" },
  { id: "pulse" as const, label: "Pulse" },
  { id: "glow" as const, label: "Glow" },
];

function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent);
}

function getSvgDataUrl(svg: SVGSVGElement): string {
  const data = new XMLSerializer().serializeToString(svg);
  // Force UTF-8 encoding
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(data);
}

export default function Result({
  qrValue,
  qrMode,
  dynamicUrl,
  design,
  credits,
  animation,
  onAnimationChange,
  onDownload,
  onEdit,
  onNew,
  ecl = "L",
}: ResultProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [toast, setToast] = useState("");
  const [iosMode, setIosMode] = useState(false);
  const [pngDataUrl, setPngDataUrl] = useState<string | null>(null);

  useEffect(() => {
    setIosMode(isIOS());
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  // Generate PNG data URL for iOS long-press saving
  const generatePngDataUrl = useCallback(() => {
    if (!svgRef.current) return;
    const canvas = document.createElement("canvas");
    const exportSize = 1024;
    canvas.width = exportSize;
    canvas.height = exportSize;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, exportSize, exportSize);
      setPngDataUrl(canvas.toDataURL("image/png"));
    };
    // UTF-8 safe encoding
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgData);
  }, []);

  // Generate PNG on mount for iOS
  useEffect(() => {
    if (iosMode && svgRef.current) {
      const timer = setTimeout(generatePngDataUrl, 500);
      return () => clearTimeout(timer);
    }
  }, [iosMode, generatePngDataUrl, qrValue, design]);

  const handleDownloadPNG = useCallback(() => {
    if (!svgRef.current || downloading) return;

    // iOS: show long-press instruction
    if (iosMode) {
      generatePngDataUrl();
      showToast("Appuyez longtemps sur l'image ci-dessous pour enregistrer");
      return;
    }

    setDownloading(true);
    const canvas = document.createElement("canvas");
    const exportSize = 1024;
    canvas.width = exportSize;
    canvas.height = exportSize;
    const ctx = canvas.getContext("2d");
    if (!ctx) { setDownloading(false); return; }
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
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
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgData);
  }, [onDownload, downloading, iosMode, generatePngDataUrl]);

  const handleDownloadSVG = useCallback(() => {
    if (!svgRef.current) return;
    const url = getSvgDataUrl(svgRef.current);
    const a = document.createElement("a");
    a.href = url;
    a.download = "qr-drop.svg";
    a.click();
    showToast("SVG telecharge !");
  }, []);

  const shareUrl = dynamicUrl || qrValue;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("Lien copie !");
    } catch {
      showToast("Erreur de copie");
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: design.title || "QR Drop", url: shareUrl });
      } catch {
        // User cancelled
      }
    } else {
      await handleCopy();
    }
  };

  const handlePrint = () => window.print();

  const handleEmbed = async () => {
    const svg = svgRef.current;
    if (!svg) return;
    const data = new XMLSerializer().serializeToString(svg);
    const b64 = btoa(unescape(encodeURIComponent(data)));
    const embed = `<img src="data:image/svg+xml;base64,${b64}" width="200" height="200" alt="QR Code" />`;
    try {
      await navigator.clipboard.writeText(embed);
      showToast("Code embed copie !");
    } catch {
      showToast("Erreur de copie");
    }
  };

  const animClass =
    animation === "shimmer" ? "qr-shimmer" :
    animation === "pulse" ? "qr-pulse" :
    animation === "glow" ? "qr-glow" : "";

  const qrProps = {
    value: qrValue || "https://dropmyqr.com",
    fgColor: design.fgColor,
    fgColor2: design.fgColor2,
    gradientType: design.gradientType,
    bgColor: "#141414" as const,
    moduleStyle: design.moduleStyle as ModuleStyle,
    eyeStyle: design.eyeStyle,
    eyeColor: design.eyeColor,
    centerImage: design.centerImage,
    centerEmoji: design.centerEmoji,
    bgImage: design.bgImage,
    bgImageOpacity: design.bgImageOpacity,
    level: ecl,
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-10 relative">
      {/* Toast */}
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 backdrop-blur-md animate-fade-in">
          <Check className="w-4 h-4 text-emerald-400" />
          <span className="text-sm text-emerald-400 font-medium">{toast}</span>
        </div>
      )}

      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-white mb-2">Votre QR code</h2>
        <div className="flex items-center justify-center gap-2">
          {qrMode === "dynamic" && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#7C3AED]/10 border border-[#7C3AED]/20">
              <Zap className="w-3 h-3 text-[#7C3AED]" />
              <span className="text-xs font-medium text-[#A78BFA]">QR Dynamique</span>
            </div>
          )}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="text-xs font-medium text-emerald-400">
              {credits} credit{credits > 1 ? "s" : ""}
            </span>
          </div>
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
          <div className="absolute top-0 left-0 right-0 h-1/3 pointer-events-none"
            style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.03) 0%, transparent 100%)", borderRadius: "1.5rem 1.5rem 0 0" }} />
          <div className="relative">
            <div className="block sm:hidden">
              <QRRenderer ref={svgRef} size={280} {...qrProps} />
            </div>
            <div className="hidden sm:block">
              <QRRenderer ref={svgRef} size={320} {...qrProps} />
            </div>
          </div>
          {(design.title || design.subtitle) && (
            <div className="mt-5 text-center">
              {design.title && <p className="text-sm font-semibold text-white">{design.title}</p>}
              {design.subtitle && <p className="text-xs text-gray-500 mt-0.5">{design.subtitle}</p>}
            </div>
          )}
          <div className="absolute bottom-0 left-[10%] right-[10%] h-px"
            style={{ background: "linear-gradient(90deg, transparent, rgba(124,58,237,0.3), transparent)" }} />
        </div>
      </div>

      {/* iOS long-press save image */}
      {iosMode && pngDataUrl && (
        <div className="mb-4 p-4 rounded-2xl bg-[#141414] border border-[#7C3AED]/20 text-center">
          <p className="text-xs text-[#A78BFA] mb-3">Appuyez longtemps sur l&apos;image puis &quot;Enregistrer l&apos;image&quot;</p>
          <img
            src={pngDataUrl}
            alt="QR Code"
            className="w-48 h-48 mx-auto rounded-xl"
          />
        </div>
      )}

      {/* Animation selector */}
      <div className="mb-6">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Animation</p>
        <div className="flex gap-2">
          {animations.map((a) => (
            <button key={a.id} onClick={() => onAnimationChange(a.id)}
              className={`flex-1 py-2 rounded-xl text-xs font-medium border transition-all ${
                animation === a.id ? "bg-[#7C3AED]/15 border-[#7C3AED]/50 text-white" : "bg-[#141414] border-white/5 text-gray-400 hover:border-white/10"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      {/* Download buttons */}
      <div className="flex gap-2 mb-3">
        <button onClick={handleDownloadPNG} disabled={downloading}
          className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold transition-all shadow-[0_0_20px_rgba(124,58,237,0.4)] disabled:opacity-50">
          <Download className="w-5 h-5" />
          {downloading ? "Export..." : "PNG HD"}
        </button>
        <button onClick={handleDownloadSVG}
          className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#141414] border border-white/10 text-gray-300 hover:text-white hover:border-white/20 transition-all">
          <FileImage className="w-4 h-4" />
          SVG
        </button>
      </div>

      {/* Action grid */}
      <div className="grid grid-cols-4 gap-2 mb-3">
        <button onClick={handleCopy}
          className="flex flex-col items-center gap-1.5 py-3 rounded-xl bg-[#141414] border border-white/5 text-gray-400 hover:text-white hover:border-white/10 transition-all">
          <Copy className="w-4 h-4" />
          <span className="text-[10px]">Copier</span>
        </button>
        <button onClick={handleShare}
          className="flex flex-col items-center gap-1.5 py-3 rounded-xl bg-[#141414] border border-white/5 text-gray-400 hover:text-white hover:border-white/10 transition-all">
          <Share2 className="w-4 h-4" />
          <span className="text-[10px]">Partager</span>
        </button>
        <button onClick={handlePrint}
          className="flex flex-col items-center gap-1.5 py-3 rounded-xl bg-[#141414] border border-white/5 text-gray-400 hover:text-white hover:border-white/10 transition-all">
          <Printer className="w-4 h-4" />
          <span className="text-[10px]">Imprimer</span>
        </button>
        <button onClick={handleEmbed}
          className="flex flex-col items-center gap-1.5 py-3 rounded-xl bg-[#141414] border border-white/5 text-gray-400 hover:text-white hover:border-white/10 transition-all">
          <Code className="w-4 h-4" />
          <span className="text-[10px]">Embed</span>
        </button>
      </div>

      {/* Secondary buttons */}
      <div className="flex gap-3">
        <button onClick={onEdit}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#141414] border border-white/5 text-gray-400 hover:text-white hover:border-white/10 transition-all">
          <Pencil className="w-4 h-4" />Modifier
        </button>
        <button onClick={onNew}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#141414] border border-white/5 text-gray-400 hover:text-white hover:border-white/10 transition-all">
          <Plus className="w-4 h-4" />Nouveau QR
        </button>
      </div>
    </div>
  );
}
