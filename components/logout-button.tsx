import { logoutAction } from "@/app/actions/auth";

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button
        type="submit"
        className="rounded-full border border-neutral-300 px-4 py-2 text-sm font-medium transition hover:border-neutral-900"
      >
        Keluar
      </button>
    </form>
  );
}
