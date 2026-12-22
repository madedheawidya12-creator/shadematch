"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import type { AdminActionState } from "@/lib/admin-action-state";

type DeleteAction = (
  state: AdminActionState,
  formData: FormData,
) => Promise<AdminActionState>;

export function DeleteButton({
  action,
  id,
  confirmMessage,
  label = "Hapus",
}: {
  action: DeleteAction;
  id: string;
  confirmMessage: string;
  label?: string;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<AdminActionState, FormData>(
    action,
    undefined,
  );

  useEffect(() => {
    if (state?.success) router.refresh();
  }, [state?.success, router]);

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm(confirmMessage)) {
          event.preventDefault();
        }
      }}
      className="flex flex-col items-start gap-1"
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full border border-neutral-300 px-3 py-1 text-xs font-medium text-neutral-700 transition hover:border-red-600 hover:text-red-700 disabled:opacity-60"
      >
        {pending ? "Menghapus..." : label}
      </button>
      {state?.error ? (
        <p role="alert" className="max-w-xs text-xs text-red-700">
          {state.error}
        </p>
      ) : null}
      {state?.success ? (
        <p role="status" className="max-w-xs text-xs text-green-700">
          {state.success}
        </p>
      ) : null}
    </form>
  );
}
