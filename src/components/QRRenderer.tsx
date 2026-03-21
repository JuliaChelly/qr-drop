"use client";

import { useMemo, useEffect, useState, forwardRef, useId } from "react";
import QRCodeLib from "qrcode";

export type ModuleStyle =
  | "square"
  | "rounded"
  | "circle"
  | "wave"
  | "diamond"
  | "star"
  | "cross"
  | "random";

export type EyeStyle = "square" | "round" | "flower" | "dot" | "diamond";

export type GradientType = "none" | "linear-tb" | "linear-lr" | "linear-diag" | "radial";

export interface QRRendererProps {
  value: string;
  size?: number;
  fgColor?: string;
  fgColor2?: string;
  gradientType?: GradientType;
  bgColor?: string;
  moduleStyle?: ModuleStyle;
  eyeStyle?: EyeStyle;
  eyeColor?: string;
  centerImage?: string | null;
  centerEmoji?: string;
  bgImage?: string | null;
  bgImageOpacity?: number;
  level?: "L" | "M" | "Q" | "H";
  quietZone?: number; // modules of quiet zone (default 4)
}

function getMatrix(value: string, level: string): boolean[][] {
  try {
    // Force UTF-8 byte encoding for non-ASCII content (vCard, WiFi, etc.)
    const encoder = new TextEncoder();
    const utf8Bytes = encoder.encode(value);
    const segments = [{ data: utf8Bytes, mode: "byte" as const }];
    const arr = QRCodeLib.create(segments, {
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

function isFinderModule(row: number, col: number, count: number): boolean {
  if (row < 7 && col < 7) return true;
  if (row < 7 && col >= count - 7) return true;
  if (row >= count - 7 && col < 7) return true;
  return false;
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 49297;
  return x - Math.floor(x);
}

const RANDOM_STYLES: ModuleStyle[] = ["square", "rounded", "circle", "diamond", "star", "cross"];

const QRRenderer = forwardRef<SVGSVGElement, QRRendererProps>(
  (
    {
      value,
      size = 200,
      fgColor = "#7C3AED",
      fgColor2 = "#EC4899",
      gradientType = "none",
      bgColor = "#141414",
      moduleStyle = "rounded",
      eyeStyle = "round",
      eyeColor = "",
      centerImage = null,
      centerEmoji = "",
      bgImage = null,
      bgImageOpacity = 0.2,
      level = "L",
      quietZone = 4,
    },
    ref
  ) => {
    const uid = useId().replace(/:/g, "");
    const [emojiDataUrl, setEmojiDataUrl] = useState<string | null>(null);

    const matrix = useMemo(
      () => getMatrix(value || " ", level),
      [value, level]
    );
    const moduleCount = matrix.length;
    // Total size includes quiet zone on all sides
    const totalModules = moduleCount + quietZone * 2;
    const cellSize = totalModules > 0 ? size / totalModules : 1;
    const qzOffset = quietZone * cellSize; // offset for quiet zone

    const hasCenterContent = !!centerImage || !!centerEmoji;

    const rawZone = Math.floor(moduleCount * 0.36);
    const centerZoneModules = hasCenterContent
      ? rawZone % 2 === 1 ? rawZone : rawZone - 1
      : 0;
    const zonePx = centerZoneModules * cellSize;
    const imgDiameter = zonePx * 0.72;
    const borderWidth = zonePx * 0.06;
    const outerRadius = imgDiameter / 2 + borderWidth;
    const cx = qzOffset + (moduleCount * cellSize) / 2;
    const cy = qzOffset + (moduleCount * cellSize) / 2;

    useEffect(() => {
      if (!centerEmoji) { setEmojiDataUrl(null); return; }
      const canvas = document.createElement("canvas");
      const s = 128;
      canvas.width = s; canvas.height = s;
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

    const fillRef = gradientType !== "none" ? `url(#grad-${uid})` : fgColor;
    const resolvedEyeColor = eyeColor || fgColor;

    const renderModuleShape = (
      row: number, col: number, style: ModuleStyle, fill: string
    ) => {
      const x = qzOffset + col * cellSize;
      const y = qzOffset + row * cellSize;
      const gap = cellSize * 0.05;
      const m = cellSize - gap * 2;
      const mcx = x + cellSize / 2;
      const mcy = y + cellSize / 2;
      const hr = m / 2;

      switch (style) {
        case "circle":
          return <circle key={`${row}-${col}`} cx={mcx} cy={mcy} r={hr} fill={fill} />;
        case "rounded":
          return (
            <rect key={`${row}-${col}`} x={x + gap} y={y + gap}
              width={m} height={m} rx={m * 0.35} ry={m * 0.35} fill={fill} />
          );
        case "wave": {
          const wobble = Math.sin(row * 0.8 + col * 0.6) * cellSize * 0.08;
          return (
            <rect key={`${row}-${col}`}
              x={x + gap + wobble} y={y + gap}
              width={m} height={m}
              rx={m * 0.5} ry={m * 0.3}
              fill={fill} />
          );
        }
        case "diamond": {
          const d = `M${mcx},${mcy - hr} L${mcx + hr},${mcy} L${mcx},${mcy + hr} L${mcx - hr},${mcy} Z`;
          return <path key={`${row}-${col}`} d={d} fill={fill} />;
        }
        case "star": {
          const pts = 5;
          const outerR = hr;
          const innerR = hr * 0.45;
          let d = "";
          for (let i = 0; i < pts * 2; i++) {
            const angle = (Math.PI / pts) * i - Math.PI / 2;
            const r = i % 2 === 0 ? outerR : innerR;
            const px = mcx + Math.cos(angle) * r;
            const py = mcy + Math.sin(angle) * r;
            d += (i === 0 ? "M" : "L") + px + "," + py;
          }
          d += "Z";
          return <path key={`${row}-${col}`} d={d} fill={fill} />;
        }
        case "cross": {
          const arm = m * 0.3;
          const d = `M${mcx - arm},${mcy - hr} L${mcx + arm},${mcy - hr} L${mcx + arm},${mcy - arm} L${mcx + hr},${mcy - arm} L${mcx + hr},${mcy + arm} L${mcx + arm},${mcy + arm} L${mcx + arm},${mcy + hr} L${mcx - arm},${mcy + hr} L${mcx - arm},${mcy + arm} L${mcx - hr},${mcy + arm} L${mcx - hr},${mcy - arm} L${mcx - arm},${mcy - arm} Z`;
          return <path key={`${row}-${col}`} d={d} fill={fill} />;
        }
        default:
          return (
            <rect key={`${row}-${col}`} x={x + gap} y={y + gap}
              width={m} height={m} fill={fill} />
          );
      }
    };

    const renderModule = (row: number, col: number) => {
      const style = moduleStyle === "random"
        ? RANDOM_STYLES[Math.floor(seededRandom(row * moduleCount + col) * RANDOM_STYLES.length)]
        : moduleStyle;
      return renderModuleShape(row, col, style, fillRef);
    };

    const renderEye = (startRow: number, startCol: number) => {
      const x = qzOffset + startCol * cellSize;
      const y = qzOffset + startRow * cellSize;
      const outerSize = 7 * cellSize;
      const innerSize = 3 * cellSize;
      const innerOffset = 2 * cellSize;
      const ec = resolvedEyeColor;
      const gap = cellSize * 0.3;

      switch (eyeStyle) {
        case "round":
          return (
            <g key={`eye-${startRow}-${startCol}`}>
              <rect x={x} y={y} width={outerSize} height={outerSize}
                rx={outerSize * 0.35} ry={outerSize * 0.35}
                fill="none" stroke={ec} strokeWidth={cellSize} />
              <rect x={x + innerOffset} y={y + innerOffset}
                width={innerSize} height={innerSize}
                rx={innerSize * 0.35} ry={innerSize * 0.35} fill={ec} />
            </g>
          );
        case "flower": {
          const ecx = x + outerSize / 2;
          const ecy = y + outerSize / 2;
          const petalR = outerSize * 0.28;
          const dist = outerSize * 0.22;
          const offsets = [
            [0, -dist], [dist, 0], [0, dist], [-dist, 0],
            [-dist * 0.7, -dist * 0.7], [dist * 0.7, -dist * 0.7],
            [dist * 0.7, dist * 0.7], [-dist * 0.7, dist * 0.7],
          ];
          return (
            <g key={`eye-${startRow}-${startCol}`}>
              {offsets.map(([dx, dy], i) => (
                <circle key={i} cx={ecx + dx} cy={ecy + dy} r={petalR}
                  fill="none" stroke={ec} strokeWidth={cellSize * 0.5} opacity={0.8} />
              ))}
              <circle cx={ecx} cy={ecy} r={innerSize / 2} fill={ec} />
            </g>
          );
        }
        case "dot":
          return (
            <g key={`eye-${startRow}-${startCol}`}>
              <circle cx={x + outerSize / 2} cy={y + outerSize / 2}
                r={outerSize / 2 - gap / 2}
                fill="none" stroke={ec} strokeWidth={cellSize} />
              <circle cx={x + outerSize / 2} cy={y + outerSize / 2}
                r={innerSize / 2} fill={ec} />
            </g>
          );
        case "diamond": {
          const ecx = x + outerSize / 2;
          const ecy = y + outerSize / 2;
          const oh = outerSize / 2 - gap / 2;
          const ih = innerSize / 2;
          return (
            <g key={`eye-${startRow}-${startCol}`}>
              <path d={`M${ecx},${ecy - oh} L${ecx + oh},${ecy} L${ecx},${ecy + oh} L${ecx - oh},${ecy} Z`}
                fill="none" stroke={ec} strokeWidth={cellSize} />
              <path d={`M${ecx},${ecy - ih} L${ecx + ih},${ecy} L${ecx},${ecy + ih} L${ecx - ih},${ecy} Z`}
                fill={ec} />
            </g>
          );
        }
        default:
          return (
            <g key={`eye-${startRow}-${startCol}`}>
              <rect x={x + gap / 2} y={y + gap / 2}
                width={outerSize - gap} height={outerSize - gap}
                fill="none" stroke={ec} strokeWidth={cellSize}
                rx={cellSize * 0.2} />
              <rect x={x + innerOffset} y={y + innerOffset}
                width={innerSize} height={innerSize} fill={ec}
                rx={cellSize * 0.2} />
            </g>
          );
      }
    };

    const isInCenterCircle = (row: number, col: number): boolean => {
      if (!hasCenterContent) return false;
      const moduleCenterX = qzOffset + (col + 0.5) * cellSize;
      const moduleCenterY = qzOffset + (row + 0.5) * cellSize;
      const dx = moduleCenterX - cx;
      const dy = moduleCenterY - cy;
      return Math.sqrt(dx * dx + dy * dy) <= outerRadius + cellSize * 0.3;
    };

    if (moduleCount === 0) return null;

    const clipId = `clip-${uid}`;
    const gradId = `grad-${uid}`;

    const renderGradient = () => {
      if (gradientType === "none") return null;
      if (gradientType === "radial") {
        return (
          <radialGradient id={gradId} cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor={fgColor} />
            <stop offset="100%" stopColor={fgColor2} />
          </radialGradient>
        );
      }
      const coords = {
        "linear-tb": { x1: "0%", y1: "0%", x2: "0%", y2: "100%" },
        "linear-lr": { x1: "0%", y1: "0%", x2: "100%", y2: "0%" },
        "linear-diag": { x1: "0%", y1: "0%", x2: "100%", y2: "100%" },
      }[gradientType]!;
      return (
        <linearGradient id={gradId} {...coords}>
          <stop offset="0%" stopColor={fgColor} />
          <stop offset="100%" stopColor={fgColor2} />
        </linearGradient>
      );
    };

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
          {renderGradient()}
        </defs>

        {/* Background with quiet zone */}
        <rect x="0" y="0" width={size} height={size} fill={bgColor} />

        {/* Background image */}
        {bgImage && (
          <image
            href={bgImage}
            x={qzOffset} y={qzOffset}
            width={moduleCount * cellSize} height={moduleCount * cellSize}
            preserveAspectRatio="xMidYMid slice"
            opacity={bgImageOpacity}
          />
        )}

        {/* QR modules (excluding finder patterns) */}
        {matrix.map((row, rowIdx) =>
          row.map((cell, colIdx) => {
            if (!cell) return null;
            if (isInCenterCircle(rowIdx, colIdx)) return null;
            if (isFinderModule(rowIdx, colIdx, moduleCount)) return null;
            return renderModule(rowIdx, colIdx);
          })
        )}

        {/* Finder pattern eyes */}
        {renderEye(0, 0)}
        {renderEye(0, moduleCount - 7)}
        {renderEye(moduleCount - 7, 0)}

        {/* Center content */}
        {hasCenterContent && centerContentSrc && (
          <>
            <circle cx={cx} cy={cy} r={outerRadius} fill="#FFFFFF" />
            <circle cx={cx} cy={cy} r={imgDiameter / 2} fill={bgColor} />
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
