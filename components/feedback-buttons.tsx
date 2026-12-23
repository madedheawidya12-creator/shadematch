"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

export function FeedbackButtons({
  recommendationId,
  initialIsMatch,
  initialNote = null,
}: {
  recommendationId: string;
  initialIsMatch: boolean | null;
  initialNote?: string | null;
}) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [status, setStatus] = useState<boolean | null>(initialIsMatch);
  const [saved, setSaved] = useState(initialIsMatch !== null);
  const [note, setNote] = useState(initialNote ?? "");
  const [noteSaved, setNoteSaved] = useState(false);
  const [pending, setPending] = useState(false);

  async function send(isMatch: boolean, noteValue: string): Promise<boolean> {
    const trimmedNote = noteValue.trim();
    const response = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recommendationId,
        isMatch,
        note: trimmedNote.length > 0 ? trimmedNote : undefined,
      }),
    });
    if (!response.ok) return false;
    setStatus(isMatch);
    setSaved(true);
    return true;
  }

  async function handleFeedback(isMatch: boolean) {
    setPending(true);
    setNoteSaved(false);
    try {
      await send(isMatch, note);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  async function handleSaveNote() {
    if (status === null) return;
    setPending(true);
    try {
      const ok = await send(status, note);
      if (ok) setNoteSaved(true);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  if (!saved) {
    return (
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-[11px] text-ink-soft">Menurut Anda:</span>
        <motion.button
          type="button"
          disabled={pending}
          onClick={() => handleFeedback(true)}
          whileTap={reduceMotion ? undefined : { scale: 0.96 }}
          className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-xs font-medium text-cream shadow-card transition duration-300 hover:bg-ink/90 hover:shadow-glow disabled:opacity-60"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path
              d="M2.5 6.2l2.3 2.3 4.7-5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Cocok
        </motion.button>
        <motion.button
          type="button"
          disabled={pending}
          onClick={() => handleFeedback(false)}
          whileTap={reduceMotion ? undefined : { scale: 0.96 }}
          className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white/70 px-3.5 py-1.5 text-xs font-medium text-ink transition duration-300 hover:border-accent hover:text-accent-deep disabled:opacity-60"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path
              d="M3 3l6 6M9 3l-6 6"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          Tidak cocok
        </motion.button>
      </div>
    );
  }

  return (
    <div className="mt-3 space-y-2 rounded-2xl border border-ink/10 bg-cream/60 p-3">
      <p className="flex items-center gap-1.5 text-xs font-medium text-ink">
        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-accent-soft text-accent-deep">
          <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path
              d="M2.5 6.2l2.3 2.3 4.7-5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        Terima kasih, feedback tersimpan.
      </p>
      <p className="text-[11px] text-ink-soft">
        Penilaian Anda: {status ? "Cocok" : "Tidak cocok"}
      </p>
      <textarea
        aria-label="Catatan opsional"
        value={note}
        onChange={(e) => {
          setNote(e.target.value);
          setNoteSaved(false);
        }}
        rows={2}
        placeholder="Catatan opsional (misal: terlalu gelap di cahaya alami)"
        className="w-full rounded-xl border border-ink/15 bg-white/80 p-2.5 text-xs text-ink outline-none transition duration-200 placeholder:text-ink-soft/60 focus:border-accent focus:ring-2 focus:ring-accent/20"
      />
      <button
        type="button"
        disabled={pending}
        onClick={handleSaveNote}
        className="w-full rounded-full border border-ink/15 bg-white/70 px-3 py-1.5 text-xs font-medium text-ink transition duration-300 hover:border-accent hover:text-accent-deep disabled:opacity-60"
      >
        {noteSaved ? "Catatan tersimpan" : "Simpan Catatan"}
      </button>
    </div>
  );
}
