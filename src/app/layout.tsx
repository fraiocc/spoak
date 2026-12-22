import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import { I18nProvider } from "@/components/providers/I18nProvider";
import { AppShell } from "@/components/layout/AppShell";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Spoak — Minecraft Utility Tools",
  description: "Powerful, free Minecraft utility tools for players and server admins.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={`${geistMono.variable} h-full dark antialiased`}>
      <body className="min-h-full bg-[var(--bg)] text-[var(--label)]">
        <I18nProvider>
          <ToastProvider>
            <AppShell>{children}</AppShell>
          </ToastProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
