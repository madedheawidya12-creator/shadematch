"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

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
      <div className="mt-3 flex justify-center gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() => handleFeedback(true)}
          className="rounded-sm bg-neutral-900 px-2 py-1 text-xs font-medium text-white hover:bg-neutral-700 disabled:opacity-60"
        >
          Cocok
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => handleFeedback(false)}
          className="rounded-sm border border-neutral-300 px-2 py-1 text-xs font-medium text-neutral-700 hover:border-neutral-900 disabled:opacity-60"
        >
          Tidak cocok
        </button>
      </div>
    );
  }

  return (
    <div className="mt-3 space-y-2">
      <p className="text-xs font-medium text-neutral-800">
        Terima kasih, feedback tersimpan.
      </p>
      <p className="text-[11px] text-neutral-500">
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
        className="w-full rounded-md border border-neutral-300 p-2 text-xs outline-none focus:border-neutral-900"
      />
      <button
        type="button"
        disabled={pending}
        onClick={handleSaveNote}
        className="w-full rounded-md border border-neutral-300 px-2 py-1 text-xs font-medium text-neutral-700 hover:border-neutral-900 disabled:opacity-60"
      >
        {noteSaved ? "Catatan tersimpan" : "Simpan Catatan"}
      </button>
    </div>
  );
}
