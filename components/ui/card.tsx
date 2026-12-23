import type { HTMLAttributes } from "react";

// Kartu dasar: sudut besar, border tipis, bayangan halus, latar putih transparan.
type CardProps = HTMLAttributes<HTMLDivElement>;

export function Card({ className, children, ...props }: CardProps) {
  return (
    <div
      className={`rounded-[2rem] border border-ink/10 bg-white/80 shadow-soft backdrop-blur-sm ${className ?? ""}`}
      {...props}
    >
      {children}
    </div>
  );
}
