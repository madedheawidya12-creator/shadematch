import { labFromDepth, labToHex } from "@/lib/recommender/color";

// Logo ShadeMatch: ikon tiga lingkaran swatch (dihitung dari warna kulit
// depth 3/6/9) + wordmark. Bukan meniru logo merek mana pun.
const ICON_HEXES = ([3, 6, 9] as const).map((depth) => {
  const { L, a, b } = labFromDepth(depth, "neutral");
  return labToHex(L, a, b);
});

type LogoProps = {
  className?: string;
  iconSize?: number;
};

export function Logo({ className, iconSize = 28 }: LogoProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 ${className ?? ""}`}
      aria-label="ShadeMatch"
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="11" cy="12" r="8" fill={ICON_HEXES[0]} />
        <circle cx="21" cy="12" r="8" fill={ICON_HEXES[1]} fillOpacity="0.92" />
        <circle cx="16" cy="21" r="8" fill={ICON_HEXES[2]} fillOpacity="0.88" />
        {/* Titik aksen rose gold sebagai penanda "Match". */}
        <circle cx="26.5" cy="26.5" r="3" fill="#b76e79" />
      </svg>
      <span className="text-lg font-semibold tracking-tight">
        Shade<span className="font-normal">Match</span>
      </span>
    </span>
  );
}
