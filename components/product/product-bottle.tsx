"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  BRAND_STYLES,
  type BottleShape,
  type BrandStyleKey,
} from "@/lib/brand-style";

export type BottleCategory = "foundation" | "concealer";

type ProductBottleProps = {
  hex: string;
  category: BottleCategory;
  brandStyle?: BrandStyleKey;
  className?: string;
  /** Animasi mengambang pelan; matikan untuk grid kartu agar tidak ramai. */
  floating?: boolean;
};

// Dimensi badan botol per bentuk (lebar & radius sudut) untuk kedua kategori.
const BODY_DIMS: Record<
  BottleShape,
  {
    foundation: { w: number; rx: number };
    concealer: { w: number; rx: number };
  }
> = {
  rounded: { foundation: { w: 128, rx: 42 }, concealer: { w: 92, rx: 36 } },
  classic: { foundation: { w: 116, rx: 28 }, concealer: { w: 92, rx: 28 } },
  cylinder: { foundation: { w: 108, rx: 20 }, concealer: { w: 88, rx: 18 } },
  cushion: { foundation: { w: 132, rx: 26 }, concealer: { w: 108, rx: 28 } },
  fluted: { foundation: { w: 124, rx: 34 }, concealer: { w: 96, rx: 30 } },
  angular: { foundation: { w: 128, rx: 0 }, concealer: { w: 96, rx: 0 } },
};

const SHINE_OPACITY: Record<string, number> = {
  dewy: 0.85,
  natural: 0.65,
  matte: 0.35,
  simple: 0.5,
  classic: 0.6,
};

// Bentuk badan "angular" (bahu miring) memakai path khusus.
function angularBodyPath(
  x: number,
  y: number,
  w: number,
  h: number,
): string {
  const bevel = Math.min(38, w * 0.3);
  const right = x + w;
  const bottom = y + h;
  const corner = 24;
  return [
    `M ${x + bevel} ${y}`,
    `H ${right - bevel}`,
    `L ${right} ${y + bevel + 6}`,
    `V ${bottom - corner}`,
    `Q ${right} ${bottom} ${right - corner} ${bottom}`,
    `H ${x + corner}`,
    `Q ${x} ${bottom} ${x} ${bottom - corner}`,
    `V ${y + bevel + 6}`,
    "Z",
  ].join(" ");
}

// Ilustrasi produk SVG (tanpa gambar eksternal): botol foundation atau
// tabung concealer dengan warna isi dari hex shade, highlight kaca, bayangan,
// dan gaya kemasan sesuai brand. Mengambang pelan bila `floating` aktif.
export function ProductBottle({
  hex,
  category,
  brandStyle = "default",
  className,
  floating = true,
}: ProductBottleProps) {
  const reduceMotion = useReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const style = BRAND_STYLES[brandStyle] ?? BRAND_STYLES.default;
  const isConcealer = category === "concealer";

  // ----- Geometri utama -----
  const capWidth = isConcealer
    ? style.capWidth === "narrow"
      ? 44
      : style.capWidth === "wide"
        ? 66
        : 54
    : style.capWidth === "narrow"
      ? 46
      : style.capWidth === "wide"
        ? 78
        : 62;
  const capHeight = isConcealer ? 102 : 58;
  const capX = 120 - capWidth / 2;
  const capY = 20;
  const neckY = capY + capHeight;

  const dims = BODY_DIMS[style.shape][isConcealer ? "concealer" : "foundation"];
  const bodyW = dims.w;
  const bodyRx = dims.rx;
  const bodyX = 120 - bodyW / 2;
  const bodyY = isConcealer
    ? neckY + 22
    : style.shape === "cushion"
      ? 112
      : 100;
  const bodyH = 388 - bodyY;

  // Isi produk (liquid) di dalam kaca, dengan inset dari dinding botol.
  const liquidX = bodyX + 8;
  const liquidW = bodyW - 16;
  const liquidY = bodyY + (isConcealer ? 44 : 52);
  const liquidH = bodyY + bodyH - liquidY - 8;
  const liquidRx = Math.max(bodyRx - 6, 10);

  // Highlight kaca di sisi kiri.
  const highlightX = bodyX + 14;
  const highlightY = bodyY + 22;
  const highlightW = style.glassFinish === "dewy" ? 15 : 10;
  const highlightH = bodyH - 76;

  const bodyPath =
    style.shape === "angular"
      ? angularBodyPath(bodyX, bodyY, bodyW, bodyH)
      : null;

  // ----- Label -----
  const labelW = isConcealer
    ? style.shape === "cushion"
      ? 74
      : 64
    : style.labelStyle === "editorial"
      ? 96
      : style.shape === "cushion"
        ? 92
        : 82;
  const labelH =
    style.labelStyle === "editorial"
      ? isConcealer
        ? 86
        : 104
      : style.labelStyle === "plain"
        ? isConcealer
          ? 62
          : 74
        : style.labelStyle === "minimal"
          ? isConcealer
            ? 70
            : 84
          : style.labelStyle === "luxe" || style.labelStyle === "ornate"
            ? isConcealer
              ? 80
              : 94
            : isConcealer
              ? 78
              : 92;
  const labelX = 120 - labelW / 2;
  const labelY = bodyY + (bodyH - labelH) / 2 + 8;

  const isEditorial = style.labelStyle === "editorial";
  const titleX = isEditorial ? labelX + 18 : 120;
  const titleY = isEditorial
    ? labelY + labelH / 2 - 6
    : style.labelStyle === "plain"
      ? labelY + 30
      : labelY + labelH / 2 - 4;
  const lineY = titleY + 8;
  const categoryY = titleY + (isConcealer ? 17 : 20);
  const dotCy = labelY + labelH - 14;
  const labelFont =
    style.labelStyle === "plain"
      ? "ui-sans-serif, system-ui, sans-serif"
      : "Georgia, 'Times New Roman', serif";
  const labelTitle =
    style.labelStyle === "minimal" ? "shadematch" : "ShadeMatch";
  const titleSize = isConcealer ? 11 : isEditorial ? 14 : 15;
  const categoryText = isConcealer ? "CONCEALER" : "FOUNDATION";

  // Garis alur vertikal untuk bentuk "fluted" (Aurea).
  const fluteXs: number[] = [];
  if (style.shape === "fluted") {
    for (let x = bodyX + 22; x <= bodyX + bodyW - 22; x += 18) {
      fluteXs.push(x);
    }
  }

  const capRadius = isConcealer ? 14 : 12;

  return (
    <motion.div
      className={className}
      animate={floating && !reduceMotion ? { y: [0, -10, 0] } : undefined}
      transition={{ duration: 5.6, repeat: Infinity, ease: "easeInOut" }}
      style={{ filter: "drop-shadow(0 24px 26px rgba(60, 40, 30, 0.22))" }}
    >
      <svg
        viewBox="0 0 240 420"
        role="img"
        aria-label={`Ilustrasi ${isConcealer ? "tabung concealer" : "botol foundation"} ${style.label} dengan warna shade ${hex}`}
        className="h-full w-full"
      >
        <defs>
          <linearGradient id={`glass-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#f6efe6" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#1c1917" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id={`liquid-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={hex} stopOpacity="0.97" />
            <stop offset="100%" stopColor={hex} stopOpacity="0.82" />
          </linearGradient>
          <linearGradient id={`liquidShade-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="55%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
          </linearGradient>
          <linearGradient id={`shine-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`capShade-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="55%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {/* Bayangan dasar */}
        <ellipse
          cx="120"
          cy="402"
          rx={bodyW / 2 + 4}
          ry="9"
          fill="#1c1917"
          opacity="0.12"
        />

        {/* Tutup botol / tutup wand */}
        <rect
          x={capX}
          y={capY}
          width={capWidth}
          height={capHeight}
          rx={capRadius}
          fill={style.capColor}
        />
        <rect
          x={capX + 6}
          y={capY + 8}
          width={10}
          height={capHeight - 18}
          rx={5}
          fill={`url(#shine-${uid})`}
          opacity={style.glassFinish === "matte" ? 0.35 : 0.6}
        />
        <rect
          x={capX}
          y={capY}
          width={capWidth}
          height={capHeight}
          rx={capRadius}
          fill={`url(#capShade-${uid})`}
        />
        {/* Aksen merek di bagian bawah tutup */}
        <rect
          x={capX}
          y={capY + capHeight - 9}
          width={capWidth}
          height="7"
          fill={style.accentColor}
        />

        {/* Leher botol */}
        <rect
          x="108"
          y={neckY - 2}
          width="24"
          height={bodyY - neckY + 6}
          rx="4"
          fill="#d9c7b8"
        />

        {/* Badan kaca */}
        {bodyPath ? (
          <path d={bodyPath} fill={`url(#glass-${uid})`} />
        ) : (
          <rect
            x={bodyX}
            y={bodyY}
            width={bodyW}
            height={bodyH}
            rx={bodyRx}
            fill={`url(#glass-${uid})`}
          />
        )}

        {/* Isi produk berwarna shade */}
        <rect
          x={liquidX}
          y={liquidY}
          width={liquidW}
          height={liquidH}
          rx={liquidRx}
          fill={`url(#liquid-${uid})`}
        />
        <rect
          x={liquidX}
          y={liquidY}
          width={liquidW}
          height={liquidH}
          rx={liquidRx}
          fill={`url(#liquidShade-${uid})`}
        />

        {/* Alur vertikal khas bentuk fluted */}
        {fluteXs.map((x) => (
          <line
            key={x}
            x1={x}
            x2={x}
            y1={bodyY + 22}
            y2={bodyY + bodyH - 22}
            stroke="#ffffff"
            strokeOpacity="0.28"
            strokeWidth="2"
          />
        ))}

        {/* Highlight kaca */}
        <rect
          x={highlightX}
          y={highlightY}
          width={highlightW}
          height={highlightH}
          rx={highlightW / 2}
          fill={`url(#shine-${uid})`}
          opacity={SHINE_OPACITY[style.glassFinish] ?? 0.5}
        />
        {style.glassFinish === "dewy" ? (
          <rect
            x={highlightX + 22}
            y={highlightY + 18}
            width="5"
            height={highlightH * 0.45}
            rx="2.5"
            fill={`url(#shine-${uid})`}
            opacity="0.55"
          />
        ) : null}

        {/* Sentuhan matte/simple: lapisan lembut agar tidak terlalu mengilap */}
        {(style.glassFinish === "matte" || style.glassFinish === "simple") &&
        !bodyPath ? (
          <rect
            x={bodyX}
            y={bodyY}
            width={bodyW}
            height={bodyH}
            rx={bodyRx}
            fill="#ffffff"
            opacity={style.glassFinish === "matte" ? 0.14 : 0.08}
          />
        ) : null}

        {/* Garis tepi badan */}
        {bodyPath ? (
          <path
            d={bodyPath}
            fill="none"
            stroke="#1c1917"
            strokeOpacity="0.14"
            strokeWidth="1"
          />
        ) : (
          <rect
            x={bodyX}
            y={bodyY}
            width={bodyW}
            height={bodyH}
            rx={bodyRx}
            fill="none"
            stroke="#1c1917"
            strokeOpacity="0.14"
            strokeWidth="1"
          />
        )}

        {/* Label produk dengan gaya per brand */}
        <g>
          <rect
            x={labelX}
            y={labelY}
            width={labelW}
            height={labelH}
            rx={isEditorial ? 6 : style.labelStyle === "plain" ? 12 : 16}
            fill={style.labelBackground}
            stroke={style.accentColor}
            strokeOpacity="0.45"
            strokeWidth="1"
          />

          {(style.labelStyle === "luxe" ||
            style.labelStyle === "ornate") && (
            <rect
              x={labelX + 5}
              y={labelY + 5}
              width={labelW - 10}
              height={labelH - 10}
              rx="12"
              fill="none"
              stroke={style.accentColor}
              strokeOpacity="0.5"
              strokeWidth="0.8"
            />
          )}

          {isEditorial ? (
            <rect
              x={labelX + 10}
              y={labelY + 14}
              width="3"
              height={labelH - 28}
              rx="1.5"
              fill={style.accentColor}
            />
          ) : null}

          {style.labelStyle === "luxe" || style.labelStyle === "ornate" ? (
            <circle
              cx="120"
              cy={labelY + 16}
              r="2.2"
              fill={style.accentColor}
            />
          ) : null}

          {style.labelStyle === "plain" ? (
            <rect
              x="108"
              y={labelY + 13}
              width="24"
              height="3"
              rx="1.5"
              fill={style.accentColor}
            />
          ) : null}

          <text
            x={titleX}
            y={titleY}
            textAnchor={isEditorial ? "start" : "middle"}
            fontFamily={labelFont}
            fontSize={titleSize}
            fontWeight="600"
            fontStyle={style.labelStyle === "minimal" ? "italic" : "normal"}
            fill={style.labelTextColor}
          >
            {labelTitle}
          </text>

          {style.labelStyle !== "plain" ? (
            <line
              x1={isEditorial ? labelX + 18 : 120 - 14}
              x2={isEditorial ? labelX + 42 : 120 + 14}
              y1={lineY}
              y2={lineY}
              stroke={style.accentColor}
              strokeWidth="1.2"
            />
          ) : null}

          <text
            x={titleX}
            y={categoryY}
            textAnchor={isEditorial ? "start" : "middle"}
            fontFamily="ui-sans-serif, system-ui, sans-serif"
            fontSize={isConcealer ? 6.5 : 7.5}
            letterSpacing="1.4"
            fill={style.labelTextColor}
            opacity="0.72"
          >
            {categoryText}
          </text>

          <circle
            cx={isEditorial ? labelX + 16 : 120}
            cy={dotCy}
            r="3.8"
            fill={hex}
          />
        </g>
      </svg>
    </motion.div>
  );
}
