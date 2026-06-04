"use client";

import Link from "next/link";
import Image from "next/image";
import { useTranslation } from "react-i18next";

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6">
      <div className="glass-panel border border-glass-border rounded-[2rem] p-8 sm:p-12 max-w-lg w-full flex flex-col items-center text-center shadow-[0_0_40px_rgba(0,0,0,0.5)]">
        <Image src="/spoak.svg" alt="Spoak" width={56} height={56} className="mb-6 opacity-90 drop-shadow-[0_0_15px_rgba(255,255,255,0.15)]" />
        <p className="text-[6rem] font-black text-white/5 select-none mb-4 leading-none tracking-tighter">404</p>
        <h1 className="text-2xl font-bold text-white mb-3">{t("errors.notFound")}</h1>
        <p className="text-[14px] text-zinc-400 max-w-[280px] mb-8 leading-relaxed">{t("errors.notFoundDesc")}</p>
        <Link
          href="/"
          className="rounded-2xl border border-primary/40 bg-primary/20 px-8 py-3.5 text-[14px] font-semibold text-primary shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)] hover:bg-primary/30 hover:scale-[1.02] active:scale-95 transition-all duration-300 w-full sm:w-auto"
        >
          {t("errors.goHome")}
        </Link>
      </div>
    </div>
  );
}
