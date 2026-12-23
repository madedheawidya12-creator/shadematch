"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import { Card } from "@/components/ui/card";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export type SummaryCardItem = {
  label: string;
  value: number;
  icon: "quiz" | "sparkle" | "heart" | "bookmark";
};

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

function CardIcon({ name }: { name: SummaryCardItem["icon"] }) {
  if (name === "quiz") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="5" y="4" width="14" height="17" rx="3" stroke="currentColor" strokeWidth="1.5" />
        <path d="M9 9h6M9 13h6M9 17h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "sparkle") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M18.5 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2z" fill="currentColor" />
      </svg>
    );
  }
  if (name === "heart") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 20s-7-4.4-7-9.3A4.2 4.2 0 0112 7.8a4.2 4.2 0 017 2.9C19 15.6 12 20 12 20z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M7 4h10a2 2 0 012 2v14l-7-4-7 4V6a2 2 0 012-2z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Kartu ringkasan dashboard admin dengan count-up saat terlihat.
export function SummaryCards({ items }: { items: readonly SummaryCardItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const reduceMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!inView || reduceMotion) return;
    const controls = animate(0, 1, {
      duration: 0.6,
      ease: "easeOut",
      onUpdate: (value) => setProgress(value),
    });
    return () => controls.stop();
  }, [inView, reduceMotion]);

  // Reduced motion: angka langsung tampil final tanpa animasi.
  const displayedProgress = reduceMotion ? 1 : progress;

  return (
    <motion.section
      ref={ref}
      aria-label="Ringkasan statistik"
      variants={container}
      initial={reduceMotion ? false : "hidden"}
      animate={inView || reduceMotion ? "show" : "hidden"}
      className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
    >
      {items.map((card, index) => (
        <motion.div key={card.label} variants={item}>
          <motion.div
            whileHover={reduceMotion ? undefined : { y: -4 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="h-full"
          >
            <Card className="flex h-full flex-col gap-3 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-soft">
                  {card.label}
                </p>
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    index === 0
                      ? "bg-accent-soft text-accent-deep"
                      : "bg-ivory text-ink-soft"
                  }`}
                >
                  <CardIcon name={card.icon} />
                </span>
              </div>
              <p className="font-display text-3xl leading-none tracking-tight text-ink sm:text-4xl">
                {Math.round(card.value * displayedProgress).toLocaleString("id-ID")}
              </p>
            </Card>
          </motion.div>
        </motion.div>
      ))}
    </motion.section>
  );
}
