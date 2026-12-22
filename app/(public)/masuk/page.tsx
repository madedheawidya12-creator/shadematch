import { redirect } from "next/navigation";

// Alias lama: halaman login customer kini di /login.
export default function MasukRedirectPage() {
  redirect("/login");
}
