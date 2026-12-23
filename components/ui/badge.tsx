import type { ReactNode } from "react";

export type BadgeTone = "accent" | "neutral" | "dark";

const TONES: Record<BadgeTone, string> = {
  accent:
    "border-accent/30 bg-accent-soft text-accent-deep",
  neutral:
    "border-ink/10 bg-white/70 text-ink-soft",
  dark: "border-ink bg-ink text-cream",
};

export function Badge({
  children,
  tone = "accent",
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] ${TONES[tone]} ${className ?? ""}`}
    >
      {children}
    </span>
  );
}
