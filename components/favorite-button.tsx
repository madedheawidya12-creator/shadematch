"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

export function FavoriteButton({
  shadeId,
  initialFavorite,
}: {
  shadeId: string;
  initialFavorite: boolean;
}) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [isFavorite, setIsFavorite] = useState(initialFavorite);
  const [pending, setPending] = useState(false);

  async function handleToggle() {
    setPending(true);
    try {
      const response = await fetch("/api/favorite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shadeId }),
      });
      if (!response.ok) return;
      const data: { success?: boolean } = await response.json();
      setIsFavorite(Boolean(data.success));
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <motion.button
      type="button"
      onClick={handleToggle}
      disabled={pending}
      aria-pressed={isFavorite}
      whileTap={reduceMotion ? undefined : { scale: 0.96 }}
      className={`inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cream disabled:opacity-60 ${
        isFavorite
          ? "border-accent/50 bg-accent-soft text-accent-deep shadow-card"
          : "border-ink/15 bg-white/70 text-ink hover:border-accent hover:text-accent-deep"
      }`}
    >
      {/* Animasi hati: pop transform saat status berubah */}
      <motion.span
        key={isFavorite ? "favorite-on" : "favorite-off"}
        initial={reduceMotion ? false : { scale: 0.65 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="inline-flex"
        aria-hidden="true"
      >
        <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
          <path
            d="M10 17s-6.2-3.7-6.2-8A3.7 3.7 0 0110 6.6 3.7 3.7 0 0116.2 9c0 4.3-6.2 8-6.2 8z"
            fill={isFavorite ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </motion.span>
      {isFavorite ? "Hapus dari Favorit" : "Simpan ke Favorit"}
    </motion.button>
  );
}
