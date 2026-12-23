"use client";

import { motion, useReducedMotion } from "framer-motion";

export type BottleCategory = "FOUNDATION" | "CONCEALER";

type ProductBottleProps = {
  hex: string;
  category: BottleCategory;
  className?: string;
};

// Ilustrasi botol foundation/concealer berbasis SVG (tanpa gambar eksternal).
// Mengambang pelan memakai framer-motion; berhenti jika pengguna memilih
// reduced motion. Bentuk sederhana, akan disempurnakan di tahap berikutnya.
export function ProductBottle({ hex, category, className }: ProductBottleProps) {
  const reduceMotion = useReducedMotion();
  const isConcealer = category === "CONCEALER";

  return (
    <motion.div
      className={className}
      animate={reduceMotion ? undefined : { y: [0, -12, 0] }}
      transition={{
        duration: 6,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      style={{ filter: "drop-shadow(0 30px 30px rgba(60, 40, 30, 0.22))" }}
    >
      <svg
        viewBox="0 0 240 420"
        role="img"
        aria-label={`Ilustrasi botol ${isConcealer ? "concealer" : "foundation"} ShadeMatch dengan warna shade ${hex}`}
        className="h-full w-full"
      >
        <defs>
          <linearGradient id="sm-bottle-glass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#f6efe6" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#1c1917" stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="sm-bottle-liquid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={hex} stopOpacity="0.96" />
            <stop offset="100%" stopColor={hex} stopOpacity="0.78" />
          </linearGradient>
          <linearGradient id="sm-bottle-cap" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#3a3330" />
            <stop offset="45%" stopColor="#1c1917" />
            <stop offset="100%" stopColor="#0f0d0c" />
          </linearGradient>
          <linearGradient id="sm-bottle-shine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {isConcealer ? (
          <>
            {/* Concealer: tube ramping dengan tutup panjang */}
            <rect x="92" y="16" width="56" height="112" rx="14" fill="url(#sm-bottle-cap)" />
            <rect x="99" y="28" width="8" height="86" rx="4" fill="#ffffff" fillOpacity="0.16" />
            <rect x="102" y="124" width="36" height="22" rx="5" fill="#d9c7b8" />
            <rect
              x="72"
              y="142"
              width="96"
              height="252"
              rx="34"
              fill="url(#sm-bottle-glass)"
              stroke="#1c1917"
              strokeOpacity="0.12"
            />
            <rect x="80" y="196" width="80" height="188" rx="26" fill="url(#sm-bottle-liquid)" />
            <rect x="88" y="156" width="10" height="206" rx="5" fill="url(#sm-bottle-shine)" />
          </>
        ) : (
          <>
            {/* Foundation: botol kaca kokoh dengan tutup pendek */}
            <rect x="88" y="18" width="64" height="62" rx="12" fill="url(#sm-bottle-cap)" />
            <rect x="96" y="30" width="9" height="38" rx="4.5" fill="#ffffff" fillOpacity="0.16" />
            <rect x="100" y="76" width="40" height="26" rx="5" fill="#d9c7b8" />
            <rect
              x="56"
              y="98"
              width="128"
              height="292"
              rx="40"
              fill="url(#sm-bottle-glass)"
              stroke="#1c1917"
              strokeOpacity="0.12"
            />
            <rect x="64" y="152" width="112" height="230" rx="32" fill="url(#sm-bottle-liquid)" />
            <rect x="72" y="116" width="13" height="244" rx="6.5" fill="url(#sm-bottle-shine)" />
          </>
        )}

        {/* Label produk buatan sendiri */}
        <g>
          <rect
            x={isConcealer ? 86 : 76}
            y={isConcealer ? 222 : 210}
            width={isConcealer ? 68 : 88}
            height={isConcealer ? 92 : 104}
            rx="16"
            fill="#fbf7f2"
            fillOpacity="0.94"
          />
          <text
            x="120"
            y={isConcealer ? 252 : 248}
            textAnchor="middle"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontSize={isConcealer ? "13" : "16"}
            fontWeight="600"
            fill="#1c1917"
          >
            ShadeMatch
          </text>
          <line
            x1={isConcealer ? 98 : 94}
            x2={isConcealer ? 142 : 146}
            y1={isConcealer ? 262 : 262}
            y2={isConcealer ? 262 : 262}
            stroke="#b76e79"
            strokeWidth="1.5"
          />
          <text
            x="120"
            y={isConcealer ? 278 : 282}
            textAnchor="middle"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
            fontSize="8"
            letterSpacing="1.6"
            fill="#57534e"
          >
            {isConcealer ? "CONCEALER" : "FOUNDATION"}
          </text>
          <circle cx="120" cy={isConcealer ? 298 : 304} r="5" fill={hex} />
        </g>
      </svg>
    </motion.div>
  );
}
