import { labFromDepth, labToHex } from "@/lib/recommender/color";

// Logo ShadeMatch buatan sendiri: ikon lingkaran swatch (warna kulit depth
// 3/6/9 dari rumus LAB yang sama dengan recommender) + wordmark serif.
// Bukan meniru logo, tipografi, atau identitas merek asli mana pun.
const ICON_HEXES = ([3, 6, 9] as const).map((depth) => {
  const { L, a, b } = labFromDepth(depth, "neutral");
  return labToHex(L, a, b);
});

type LogoProps = {
  className?: string;
  iconSize?: number;
};

export function Logo({ className, iconSize = 32 }: LogoProps) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 ${className ?? ""}`}
      aria-label="ShadeMatch"
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle
          cx="20"
          cy="20"
          r="19"
          fill="var(--color-accent-soft)"
          stroke="var(--color-accent)"
          strokeWidth="1"
        />
        <circle cx="15" cy="16" r="8.5" fill={ICON_HEXES[0]} />
        <circle
          cx="25"
          cy="16"
          r="8.5"
          fill={ICON_HEXES[1]}
          fillOpacity="0.94"
        />
        <circle
          cx="20"
          cy="25"
          r="8.5"
          fill={ICON_HEXES[2]}
          fillOpacity="0.9"
        />
        <circle cx="32" cy="8" r="3.2" fill="var(--color-accent)" />
      </svg>
      <span className="font-display text-xl font-semibold leading-none tracking-tight">
        Shade<span className="font-normal italic">Match</span>
      </span>
    </span>
  );
}
