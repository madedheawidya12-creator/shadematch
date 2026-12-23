import { logoutAction } from "@/app/actions/auth";

export function LogoutButton({
  redirectTo = "/login",
}: {
  redirectTo?: "/login" | "/admin/login";
}) {
  return (
    <form action={logoutAction}>
      <input type="hidden" name="redirectTo" value={redirectTo} />
      <button
        type="submit"
        className="rounded-full border border-ink/15 bg-white/70 px-4 py-2 text-sm font-medium text-ink transition duration-300 hover:border-accent hover:text-accent-deep"
      >
        Keluar
      </button>
    </form>
  );
}
