import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

// Tujuan netral setelah login: arahkan ke halaman awal sesuai role.
export default async function AfterLoginPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  redirect(session.user.role === "ADMIN" ? "/admin/dashboard" : "/dashboard");
}
