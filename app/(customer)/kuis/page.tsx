import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { QuizForm } from "./quiz-form";

export default async function QuizPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <main className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-md flex-col justify-center gap-8 px-6 py-16">
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
          Kuis Profil Kulit
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          Temukan Shade Anda
        </h1>
      </div>

      <QuizForm />
    </main>
  );
}
