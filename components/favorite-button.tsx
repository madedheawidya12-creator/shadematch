"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function FavoriteButton({
  shadeId,
  initialFavorite,
}: {
  shadeId: string;
  initialFavorite: boolean;
}) {
  const router = useRouter();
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
    <button
      type="button"
      onClick={handleToggle}
      disabled={pending}
      className={`rounded-md px-3 py-1 text-xs font-medium transition ${
        isFavorite
          ? "bg-neutral-200 text-neutral-800"
          : "text-neutral-700 hover:bg-neutral-100"
      }`}
    >
      {isFavorite ? "♥ Tersimpan di Favorit" : "♡ Simpan ke Favorit"}
    </button>
  );
}
