import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

export const metadata: Metadata = {
  title: "SIAKAD Mini",
  description: "Sistem Informasi Akademik",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={jakarta.variable}>
      {/* Semua halaman bergantung pada sesi login (cookie), jadi dirender per request */}
      <body><Suspense>{children}</Suspense></body>
    </html>
  );
}
