"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function FeedbackButtons({
  recommendationId,
  initialIsMatch,
}: {
  recommendationId: string;
  initialIsMatch: boolean | null;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<boolean | null>(initialIsMatch);
  const [pending, setPending] = useState(false);

  async function submit(isMatch: boolean) {
    setPending(true);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recommendationId, isMatch }),
      });
      if (!response.ok) return;
      setStatus(isMatch);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-3 flex justify-center gap-2">
      {status !== null ? (
        <p className="text-xs font-medium text-neutral-700">
          Feedback Anda: {status ? "Cocok" : "Tidak cocok"}
        </p>
      ) : (
        <>
          <button
            type="button"
            disabled={pending}
            onClick={() => submit(true)}
            className="rounded-sm bg-neutral-900 px-2 py-1 text-xs font-medium text-white hover:bg-neutral-700 disabled:opacity-60"
          >
            Cocok
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => submit(false)}
            className="rounded-sm border border-neutral-300 px-2 py-1 text-xs font-medium text-neutral-700 hover:border-neutral-900 disabled:opacity-60"
          >
            Tidak cocok
          </button>
        </>
      )}
    </div>
  );
}
