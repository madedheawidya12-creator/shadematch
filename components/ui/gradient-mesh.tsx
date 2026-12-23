// Latar gradient mesh lembut (dekoratif, aria-hidden). Hanya blob blur
// statis berwarna peach/rose/accent di atas krem — tanpa gambar eksternal.
export function GradientMesh({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className ?? ""}`}
    >
      <div className="absolute -left-24 -top-28 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(circle,rgba(247,201,182,0.85),transparent_65%)] blur-3xl" />
      <div className="absolute -right-24 top-10 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,rgba(232,162,173,0.75),transparent_65%)] blur-3xl" />
      <div className="absolute bottom-[-10rem] left-1/3 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(217,138,154,0.55),transparent_65%)] blur-3xl" />
      <div className="absolute right-1/4 top-1/2 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(246,227,226,0.9),transparent_65%)] blur-2xl" />
    </div>
  );
}
