import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { QuizForm } from "./quiz-form";

export default async function QuizPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <main className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-3xl flex-col justify-center gap-6 px-4 py-10 sm:px-6 sm:py-14">
      <header className="space-y-3">
        <Badge>Kuis Profil Kulit</Badge>
        <h1 className="font-display text-3xl tracking-tight sm:text-4xl">
          Temukan Shade Anda
        </h1>
        <p className="text-sm leading-relaxed text-ink-soft">
          Lima langkah singkat untuk mendapatkan rekomendasi shade yang paling
          mendekati warna kulit Anda.
        </p>
      </header>

      <Card className="p-5 sm:p-7">
        <QuizForm />
      </Card>
    </main>
  );
}
