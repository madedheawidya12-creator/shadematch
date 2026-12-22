import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function AdminHomePage() {
  const session = await auth();
  if (!session?.user) redirect("/masuk");
  if (session.user.role !== "ADMIN") redirect("/");
  redirect("/admin/dashboard");
}
