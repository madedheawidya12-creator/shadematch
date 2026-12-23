import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

// Tombol pill design system: hover lift + glow rose gold, fokus terlihat.
export type ButtonVariant = "primary" | "secondary" | "ghost";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cream";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-ink text-cream shadow-card hover:-translate-y-0.5 hover:bg-ink/90 hover:shadow-glow",
  secondary:
    "border border-ink/15 bg-white/70 text-ink backdrop-blur-sm hover:-translate-y-0.5 hover:border-accent hover:text-accent-deep hover:shadow-soft",
  ghost: "text-ink-soft hover:text-accent-deep",
};

export function buttonStyles({
  variant = "primary",
  className,
}: {
  variant?: ButtonVariant;
  className?: string;
} = {}): string {
  return `${BASE} ${VARIANTS[variant]} ${className ?? ""}`;
}

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: ButtonVariant;
  children: ReactNode;
};

export function ButtonLink({
  variant = "primary",
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={buttonStyles({ variant, className })} {...props}>
      {children}
    </Link>
  );
}
