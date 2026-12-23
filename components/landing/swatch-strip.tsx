// Deretan swatch warna kulit depth 1-10 untuk hero landing.
// Setiap swatch selalu disertai nama dan kode, sesuai aturan UI.

export type SwatchItem = {
  depth: number;
  code: string;
  name: string;
  hex: string;
};

type SwatchStripProps = {
  items: readonly SwatchItem[];
};

export function SwatchStrip({ items }: SwatchStripProps) {
  return (
    <ul
      className="grid grid-cols-5 gap-x-2 gap-y-4 sm:grid-cols-10"
      aria-label="Contoh warna kulit depth 1 sampai 10"
    >
      {items.map((item, index) => (
        <li
          key={item.depth}
          className="anim-fade-up flex flex-col items-center gap-1.5 text-center"
          style={{ animationDelay: `${index * 70}ms` }}
        >
          <span
            className="h-12 w-12 rounded-full border border-black/10 shadow-sm sm:h-14 sm:w-14"
            style={{ backgroundColor: item.hex }}
            aria-hidden="true"
          />
          <span className="text-[11px] font-medium leading-tight text-neutral-800">
            {item.name}
          </span>
          <span className="text-[10px] leading-tight text-neutral-500">
            Depth {item.depth} · {item.code}
          </span>
        </li>
      ))}
    </ul>
  );
}
