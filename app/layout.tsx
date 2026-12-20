import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ShadeMatch — Temukan shade foundation yang cocok",
  description:
    "ShadeMatch membantu Anda menemukan shade foundation dan concealer yang sesuai dengan warna kulit, dalam hitungan detik.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
