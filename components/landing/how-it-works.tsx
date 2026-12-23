"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Badge } from "@/components/ui/badge";

// Section "Cara kerja": tiga langkah dengan scroll-reveal dan garis
// penghubung yang tumbuh saat section terlihat.
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

const STEPS: readonly {
  title: string;
  description: string;
  icon: "quiz" | "sparkle" | "heart";
}[] = [
  {
    title: "Isi kuis kulit",
    description:
      "Pilih depth, undertone, jenis kulit, budget, dan finish favorit Anda dalam lima langkah singkat.",
    icon: "quiz",
  },
  {
    title: "Lihat rekomendasi",
    description:
      "Sistem menghitung kemiripan warna CIELAB dan menampilkan top-5 shade beserta skor serta alasan kecocokan.",
    icon: "sparkle",
  },
  {
    title: "Beri feedback",
    description:
      "Tandai apakah shade cocok atau tidak, simpan favorit, dan bantu evaluasi kualitas model recommender.",
    icon: "heart",
  },
];

function StepIcon({ name }: { name: "quiz" | "sparkle" | "heart" }) {
  if (name === "quiz") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="5" y="4" width="14" height="17" rx="3" stroke="currentColor" strokeWidth="1.5" />
        <path d="M9 9h6M9 13h6M9 17h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M9 4V3h6v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "sparkle") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 20s-7-4.4-7-9.3A4.2 4.2 0 0112 7.8a4.2 4.2 0 017 2.9C19 15.6 12 20 12 20z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HowItWorks() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative border-y border-ink/10 bg-ivory/70">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="max-w-2xl"
        >
          <Badge>Cara Kerja</Badge>
          <h2 className="mt-4 font-display text-3xl tracking-tight sm:text-4xl lg:text-5xl">
            Tiga langkah menuju shade yang pas
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft sm:text-base">
            Dari kuis singkat sampai feedback, semuanya dirancang agar Anda
            memahami alasan di balik setiap rekomendasi.
          </p>
        </motion.div>

        <div className="relative mt-12">
          {/* Garis penghubung: vertikal di mobile, horizontal di desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-10 left-7 top-10 w-px overflow-hidden sm:hidden"
          >
            <motion.div
              className="h-full w-full origin-top bg-gradient-to-b from-peach via-accent to-rose"
              initial={reduceMotion ? false : { scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6, ease: EASE }}
            />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[16.667%] right-[16.667%] top-7 hidden h-px overflow-hidden sm:block"
          >
            <motion.div
              className="h-full w-full origin-left bg-gradient-to-r from-peach via-accent to-rose"
              initial={reduceMotion ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6, ease: EASE }}
            />
          </div>

          <motion.ol
            variants={container}
            initial={reduceMotion ? false : "hidden"}
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="relative grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-6"
          >
            {STEPS.map((step, index) => (
              <motion.li
                key={step.title}
                variants={item}
                className="relative flex gap-5 sm:flex-col sm:gap-5 sm:px-2"
              >
                <div className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-cream text-accent-deep shadow-card">
                  <StepIcon name={step.icon} />
                </div>
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-deep">
                    Langkah {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-2 font-display text-2xl tracking-tight">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
                    {step.description}
                  </p>
                </div>
              </motion.li>
            ))}
          </motion.ol>
        </div>
      </div>
    </section>
  );
}
