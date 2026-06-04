import type { Metadata } from "next";
import "./globals.css";
import I18nProvider from "@/components/providers/I18nProvider";
import PageTransition from "@/components/providers/PageTransition";
import Sidebar from "@/components/layout/Sidebar";
import { ToastProvider } from "@/components/ui/Toast";
import { ApiStatusProvider } from "@/components/providers/ApiStatusProvider";
import { QuickAccessProvider } from "@/components/providers/QuickAccessProvider";
import { DiscordButton } from "@/components/ui/DiscordButton";
import { ToolModal } from "@/components/ui/ToolModal";
import { MultiToolModal } from "@/components/ui/MultiToolModal";
import { CommandPaletteWrapper } from "@/components/ui/CommandPaletteWrapper";
import { config } from "@/lib/config";

export const metadata: Metadata = {
  title: `${config.siteName} — Minecraft Utility Tools`,
  description: "Powerful, free Minecraft utility tools for players and server admins.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <I18nProvider>
          <ApiStatusProvider>
            <QuickAccessProvider>
              <ToastProvider>
                <div className="fixed inset-0 z-[-1] bg-background">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80vw] h-[80vh] max-w-[1000px] rounded-full bg-primary/5 blur-[120px] opacity-60 pointer-events-none" />
                </div>
                
                <div className="flex min-h-screen relative z-0">
                  <Sidebar />
                  <div className="flex-1 flex flex-col overflow-auto pb-20 md:pb-0">
                    <PageTransition>{children}</PageTransition>
                  </div>
                </div>
                <DiscordButton />
                <ToolModal />
                <MultiToolModal />
                <CommandPaletteWrapper />
              </ToastProvider>
            </QuickAccessProvider>
          </ApiStatusProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
