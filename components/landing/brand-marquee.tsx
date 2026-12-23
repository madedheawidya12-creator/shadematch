// Marquee horizontal nama brand mitra (CSS keyframe, transform saja).
// Salinan kedua aria-hidden agar pembaca layar tidak membacanya dua kali.
type BrandMarqueeProps = {
  brands: readonly string[];
};

export function BrandMarquee({ brands }: BrandMarqueeProps) {
  if (brands.length === 0) return null;

  return (
    <section
      aria-label="Brand mitra ShadeMatch"
      className="relative overflow-hidden border-y border-ink/10 bg-white/60 py-4 sm:py-5"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-cream to-transparent sm:w-28"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-cream to-transparent sm:w-28"
      />
      <div className="anim-marquee flex w-max">
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === 1}
            className="flex items-center gap-8 pr-8 sm:gap-12 sm:pr-12"
          >
            {brands.map((name) => (
              <li key={name} className="flex items-center gap-8 sm:gap-12">
                <span className="whitespace-nowrap font-display text-lg italic tracking-tight text-ink/70 sm:text-2xl">
                  {name}
                </span>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-accent"
                />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
