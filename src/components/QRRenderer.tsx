"use client";

import { useMemo, useEffect, useState, forwardRef } from "react";
import QRCodeLib from "qrcode";

export interface QRRendererProps {
  value: string;
  size?: number;
  fgColor?: string;
  bgColor?: string;
  moduleStyle?: "square" | "rounded" | "circle";
  centerImage?: string | null;
  centerEmoji?: string;
  level?: "L" | "M" | "Q" | "H";
}

function getMatrix(value: string, level: string): boolean[][] {
  try {
    const arr = QRCodeLib.create(value, {
      errorCorrectionLevel: level as "H",
    });
    const mSize = arr.modules.size;
    const data = arr.modules.data;
    const matrix: boolean[][] = [];
    for (let row = 0; row < mSize; row++) {
      const r: boolean[] = [];
      for (let col = 0; col < mSize; col++) {
        r.push(data[row * mSize + col] === 1);
      }
      matrix.push(r);
    }
    return matrix;
  } catch {
    return [];
  }
}

const QRRenderer = forwardRef<SVGSVGElement, QRRendererProps>(
  (
    {
      value,
      size = 200,
      fgColor = "#7C3AED",
      bgColor = "#141414",
      moduleStyle = "square",
      centerImage = null,
      centerEmoji = "",
      level = "H",
    },
    ref
  ) => {
    const [emojiDataUrl, setEmojiDataUrl] = useState<string | null>(null);

    const matrix = useMemo(
      () => getMatrix(value || " ", level),
      [value, level]
    );
    const moduleCount = matrix.length;
    const cellSize = moduleCount > 0 ? size / moduleCount : 1;

    const hasCenterContent = !!centerImage || !!centerEmoji;

    // ── Center zone: max 20% of total QR surface ──
    // area_ratio = (zoneModules / moduleCount)²
    // sqrt(0.20) ≈ 0.447, use 0.36 for safe margin (~13% area)
    const rawZone = Math.floor(moduleCount * 0.36);
    // Force odd number so the zone is perfectly centered on the grid
    const centerZoneModules = hasCenterContent
      ? rawZone % 2 === 1
        ? rawZone
        : rawZone - 1
      : 0;
    // Image/emoji fits inside 80% of the exclusion zone → well under 20% total
    const zonePx = centerZoneModules * cellSize;
    const imgDiameter = zonePx * 0.72;
    const borderWidth = zonePx * 0.06;
    const outerRadius = imgDiameter / 2 + borderWidth;
    const cx = size / 2;
    const cy = size / 2;

    // Convert emoji to data URL
    useEffect(() => {
      if (!centerEmoji) {
        setEmojiDataUrl(null);
        return;
      }
      const canvas = document.createElement("canvas");
      const s = 128;
      canvas.width = s;
      canvas.height = s;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, s, s);
      ctx.font = `${s * 0.65}px serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(centerEmoji, s / 2, s / 2 + s * 0.04);
      setEmojiDataUrl(canvas.toDataURL("image/png"));
    }, [centerEmoji]);

    const centerContentSrc = centerImage || emojiDataUrl;

    const renderModule = (row: number, col: number) => {
      const x = col * cellSize;
      const y = row * cellSize;
      const gap = cellSize * 0.05;
      const mSize = cellSize - gap * 2;

      switch (moduleStyle) {
        case "circle":
          return (
            <circle
              key={`${row}-${col}`}
              cx={x + cellSize / 2}
              cy={y + cellSize / 2}
              r={mSize / 2}
              fill={fgColor}
            />
          );
        case "rounded":
          return (
            <rect
              key={`${row}-${col}`}
              x={x + gap}
              y={y + gap}
              width={mSize}
              height={mSize}
              rx={mSize * 0.35}
              ry={mSize * 0.35}
              fill={fgColor}
            />
          );
        default:
          return (
            <rect
              key={`${row}-${col}`}
              x={x + gap}
              y={y + gap}
              width={mSize}
              height={mSize}
              fill={fgColor}
            />
          );
      }
    };

    // Check if a module is inside the circular exclusion zone
    const isInCenterCircle = (row: number, col: number): boolean => {
      if (!hasCenterContent) return false;
      const moduleCenterX = (col + 0.5) * cellSize;
      const moduleCenterY = (row + 0.5) * cellSize;
      const dx = moduleCenterX - cx;
      const dy = moduleCenterY - cy;
      // Exclude modules whose center falls inside the outer ring
      return Math.sqrt(dx * dx + dy * dy) <= outerRadius + cellSize * 0.3;
    };

    if (moduleCount === 0) return null;

    const clipId = `clip-center-${size}`;

    return (
      <svg
        ref={ref}
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <clipPath id={clipId}>
            <circle cx={cx} cy={cy} r={imgDiameter / 2} />
          </clipPath>
        </defs>

        {/* Background */}
        <rect x="0" y="0" width={size} height={size} fill={bgColor} />

        {/* QR modules */}
        {matrix.map((row, rowIdx) =>
          row.map((cell, colIdx) => {
            if (!cell) return null;
            // Use circular exclusion for cleaner result
            if (isInCenterCircle(rowIdx, colIdx)) return null;
            return renderModule(rowIdx, colIdx);
          })
        )}

        {/* Center: white border ring + clipped image */}
        {hasCenterContent && centerContentSrc && (
          <>
            {/* White circular border */}
            <circle
              cx={cx}
              cy={cy}
              r={outerRadius}
              fill="#FFFFFF"
            />
            {/* Background behind image (for transparent images/emojis) */}
            <circle
              cx={cx}
              cy={cy}
              r={imgDiameter / 2}
              fill={bgColor}
            />
            {/* Clipped circular image */}
            <image
              href={centerContentSrc}
              x={cx - imgDiameter / 2}
              y={cy - imgDiameter / 2}
              width={imgDiameter}
              height={imgDiameter}
              clipPath={`url(#${clipId})`}
              preserveAspectRatio="xMidYMid slice"
            />
          </>
        )}
      </svg>
    );
  }
);

QRRenderer.displayName = "QRRenderer";
export default QRRenderer;
