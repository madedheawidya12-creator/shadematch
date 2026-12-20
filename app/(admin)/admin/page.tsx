import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { LogoutButton } from "@/components/logout-button";

// Placeholder sampai dashboard admin (langkah 8) dikerjakan.
export default async function AdminHomePage() {
  const session = await auth();
  if (!session?.user) redirect("/masuk");
  if (session.user.role !== "ADMIN") redirect("/");

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center gap-6 px-6 py-16">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
        Area admin
      </p>
      <h1 className="text-3xl font-semibold tracking-tight">
        Selamat datang, {session.user.name}.
      </h1>
      <p className="text-sm text-neutral-600">
        Dashboard analitik dan katalog akan tersedia pada langkah berikutnya.
      </p>
      <div>
        <LogoutButton />
      </div>
    </main>
  );
}
