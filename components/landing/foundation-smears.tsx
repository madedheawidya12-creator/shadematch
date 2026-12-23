"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { labFromDepth, labToHex } from "@/lib/recommender/color";
import { DEPTH_OPTIONS } from "@/lib/quiz-options";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Bentuk olesan foundation organik buatan sendiri (bukan gambar/merek asli).
// Koordinat dalam viewBox 0 0 260 120; highlight dibatasi clipPath bentuk utama.
type SmearShape = {
  d: string;
  highlight: string;
  spec: { cx: number; cy: number; rx: number; ry: number };
};

const SMEAR_SHAPES: readonly SmearShape[] = [
  {
    d: "M12 64 C 18 36 52 24 96 20 C 148 15 210 24 244 44 C 258 53 254 74 234 84 C 204 99 150 100 104 96 C 62 92 24 96 12 82 C 7 76 9 70 12 64 Z",
    highlight:
      "M34 58 C 54 34 100 26 152 26 C 196 26 222 34 232 44 C 196 40 150 42 104 48 C 72 52 50 60 34 58 Z",
    spec: { cx: 68, cy: 44, rx: 20, ry: 5 },
  },
  {
    d: "M10 72 C 16 42 46 46 78 40 C 118 32 146 16 190 18 C 224 20 250 32 250 52 C 250 72 224 88 188 90 C 150 92 122 82 84 88 C 52 93 22 96 12 86 C 8 82 8 78 10 72 Z",
    highlight:
      "M30 62 C 52 48 84 48 118 42 C 152 36 186 26 214 30 C 180 34 148 46 112 52 C 80 57 50 62 30 62 Z",
    spec: { cx: 62, cy: 54, rx: 18, ry: 4.5 },
  },
  {
    d: "M16 78 C 28 44 62 24 108 18 C 154 12 206 22 238 40 C 256 50 252 72 230 84 C 198 102 146 102 100 94 C 58 87 16 98 16 78 Z",
    highlight:
      "M42 60 C 66 38 108 28 154 28 C 190 28 214 34 226 42 C 190 44 148 44 108 52 C 80 58 58 64 42 60 Z",
    spec: { cx: 80, cy: 42, rx: 18, ry: 4.5 },
  },
  {
    d: "M18 70 C 24 42 58 28 100 24 C 148 19 204 26 240 46 C 254 54 250 74 228 84 C 196 98 146 98 102 92 C 60 86 22 94 18 70 Z",
    highlight:
      "M44 58 C 66 40 104 32 148 32 C 184 32 210 38 222 46 C 190 46 150 48 110 54 C 82 58 58 62 44 58 Z",
    spec: { cx: 90, cy: 44, rx: 16, ry: 4 },
  },
];

// Warna olesan depth 1-10 memakai rumus LAB yang sama dengan recommender
// (labFromDepth + labToHex) — tidak ditulis ulang di sini.
const SMEAR_ITEMS = DEPTH_OPTIONS.map((option, index) => {
  const { L, a, b } = labFromDepth(option.depth, "neutral");
  return {
    depth: option.depth,
    name: option.name,
    hex: labToHex(L, a, b),
    shape: SMEAR_SHAPES[index % SMEAR_SHAPES.length],
  };
});

const ROTATIONS = [
  "-rotate-3",
  "rotate-2",
  "rotate-3",
  "-rotate-2",
  "-rotate-1",
  "rotate-1",
  "-rotate-2",
  "rotate-3",
  "-rotate-3",
  "rotate-2",
] as const;

export function FoundationSmears({ count }: { count: number }) {
  const reduceMotion = useReducedMotion();
  const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const items = SMEAR_ITEMS.slice(0, count);

  return (
    <div
      className="grid grid-cols-2 gap-x-2 gap-y-4 sm:grid-cols-3 lg:grid-cols-2 lg:gap-x-3 lg:gap-y-1"
      aria-label="Olesan foundation depth 1 sampai 10"
    >
      {items.map((item, index) => {
        // Reveal bergantian: genap "terolesi" dari kiri, ganjil dari kanan.
        const fromLeft = index % 2 === 0;
        const hiddenClip = fromLeft
          ? "inset(0% 100% 0% 0% round 42%)"
          : "inset(0% 0% 0% 100% round 42%)";
        const visibleClip = "inset(0% 0% 0% 0% round 42%)";
        const clipId = `smear-clip-${baseId}-${item.depth}`;
        const shineId = `smear-shine-${baseId}-${item.depth}`;
        const blurId = `smear-blur-${baseId}-${item.depth}`;
        const label = `Depth ${item.depth}, ${item.name}`;

        return (
          <div
            key={item.depth}
            className={`group relative flex flex-col items-center ${ROTATIONS[index % ROTATIONS.length]} ${
              index % 2 === 0 ? "" : "lg:translate-y-4"
            }`}
          >
            {/* Float pelan setelah reveal selesai */}
            <motion.div
              className="w-full"
              animate={reduceMotion ? undefined : { y: [0, -7, 0] }}
              transition={{
                duration: 6 + (index % 3),
                repeat: Infinity,
                ease: "easeInOut",
                delay: index * 0.18,
              }}
            >
              <motion.div
                role="img"
                tabIndex={0}
                aria-label={label}
                initial={
                  reduceMotion
                    ? false
                    : { clipPath: hiddenClip, opacity: 0 }
                }
                animate={{ clipPath: visibleClip, opacity: 1 }}
                transition={{
                  duration: 0.6,
                  ease: EASE,
                  delay: 0.12 + index * 0.09,
                }}
                whileHover={reduceMotion ? undefined : { scale: 1.035 }}
                className="w-full origin-center rounded-[42%] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-cream"
              >
                <svg
                  viewBox="0 0 260 120"
                  aria-hidden="true"
                  className="h-auto w-full overflow-visible"
                >
                  <defs>
                    <clipPath id={clipId}>
                      <path d={item.shape.d} />
                    </clipPath>
                    <linearGradient
                      id={shineId}
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.78" />
                      <stop offset="60%" stopColor="#ffffff" stopOpacity="0" />
                    </linearGradient>
                    <filter
                      id={blurId}
                      x="-20%"
                      y="-30%"
                      width="140%"
                      height="170%"
                    >
                      <feGaussianBlur stdDeviation="5" />
                    </filter>
                  </defs>

                  {/* Bayangan halus di bawah olesan */}
                  <g transform="translate(0 8)" opacity="0.3">
                    <path
                      d={item.shape.d}
                      fill="#6b3f2a"
                      filter={`url(#${blurId})`}
                    />
                  </g>

                  {/* Bentuk utama dengan warna shade depth */}
                  <path
                    d={item.shape.d}
                    fill={item.hex}
                    stroke="rgba(255,255,255,0.38)"
                    strokeWidth="1"
                  />

                  {/* Highlight kilap tipis dibatasi bentuk olesan */}
                  <g clipPath={`url(#${clipId})`}>
                    <path
                      d={item.shape.highlight}
                      fill={`url(#${shineId})`}
                      opacity="0.6"
                    />
                    <ellipse
                      cx={item.shape.spec.cx}
                      cy={item.shape.spec.cy}
                      rx={item.shape.spec.rx}
                      ry={item.shape.spec.ry}
                      fill="#ffffff"
                      opacity="0.35"
                      transform={`rotate(-12 ${item.shape.spec.cx} ${item.shape.spec.cy})`}
                    />
                  </g>
                </svg>
              </motion.div>
            </motion.div>

            {/* Label: tampil saat hover/focus di desktop, selalu tampil di mobile */}
            <span className="mt-1 text-center text-[10px] leading-tight text-ink-soft sm:absolute sm:bottom-0 sm:left-1/2 sm:mt-0 sm:-translate-x-1/2 sm:whitespace-nowrap sm:rounded-full sm:bg-cream/95 sm:px-2.5 sm:py-0.5 sm:text-[11px] sm:font-medium sm:text-ink sm:opacity-0 sm:shadow-card sm:transition-opacity sm:duration-300 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
