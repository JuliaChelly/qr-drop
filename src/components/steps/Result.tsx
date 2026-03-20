"use client";

import { useRef, useCallback } from "react";
import { Download, Pencil, Plus } from "lucide-react";
import QRRenderer from "@/components/QRRenderer";

interface ResultProps {
  link: string;
  fgColor: string;
  moduleStyle: string;
  centerEmoji: string;
  centerImage: string | null;
  title: string;
  subtitle: string;
  credits: number;
  onDownload: () => void;
  onEdit: () => void;
  onNew: () => void;
}

export default function Result({
  link,
  fgColor,
  moduleStyle,
  centerEmoji,
  centerImage,
  title,
  subtitle,
  credits,
  onDownload,
  onEdit,
  onNew,
}: ResultProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  const handleDownloadPNG = useCallback(() => {
    if (!svgRef.current) return;
    const canvas = document.createElement("canvas");
    const exportSize = 1024;
    canvas.width = exportSize;
    canvas.height = exportSize;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const data = new XMLSerializer().serializeToString(svgRef.current);
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, exportSize, exportSize);
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = "qr-drop.png";
      a.click();
    };
    img.src =
      "data:image/svg+xml;base64," +
      btoa(unescape(encodeURIComponent(data)));
    onDownload();
  }, [onDownload]);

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

      {/* QR Code display */}
      <div className="flex justify-center mb-8">
        <div className="p-8 rounded-2xl bg-[#141414] border border-white/5 shadow-[0_0_40px_rgba(124,58,237,0.15)]">
          <QRRenderer
            ref={svgRef}
            value={link || "https://qr-drop.com"}
            size={280}
            fgColor={fgColor}
            bgColor="#141414"
            moduleStyle={moduleStyle as "square" | "rounded" | "circle"}
            centerImage={centerImage}
            centerEmoji={centerEmoji}
            level="H"
          />
          {title && (
            <p className="text-center text-sm font-semibold text-white mt-4">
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

      {/* Download button */}
      <button
        onClick={handleDownloadPNG}
        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold transition-all shadow-[0_0_20px_rgba(124,58,237,0.4)] mb-3"
      >
        <Download className="w-5 h-5" />
        Telecharger PNG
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
