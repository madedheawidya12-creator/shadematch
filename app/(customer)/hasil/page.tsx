import { redirect } from "next/navigation";

// Route hasil kini berada di /hasil/[profileId] agar persisten dan dapat dibuka ulang.
export default function HasilIndexPage() {
  redirect("/dashboard");
}
