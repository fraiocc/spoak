"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useTranslation();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[calc(100vh-120px)] flex-col items-center justify-center px-4 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        className="w-full max-w-md"
      >
        <div className="rounded-[2.5rem] bg-[#111115] p-8 sm:p-12 flex flex-col items-center text-center shadow-2xl shadow-black/40 relative overflow-hidden">
          <div className="mb-6 p-4 rounded-3xl bg-white/[0.03]">
            <Image src="/spoak.svg" alt="Spoak" width={56} height={56} className="shrink-0" />
          </div>

          <span className="inline-flex items-center gap-2 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-400 mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            500 Error
          </span>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-2">
            {mounted ? t("errors.serverError") : "Bir Şeyler Ters Gitti"}
          </h1>

          <p className="text-sm text-zinc-300 max-w-[280px] mb-8 leading-relaxed">
            {mounted ? t("errors.serverErrorDesc") : "Beklenmedik bir hata oluştu. Tekrar deneyebilir ya da ana sayfaya dönebilirsin."}
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
            <button
              type="button"
              onClick={reset}
              className="w-full rounded-2xl bg-white/[0.05] hover:bg-white/[0.1] text-zinc-200 hover:text-white py-3.5 text-xs font-bold transition-colors"
            >
              {mounted ? t("errors.retry") : "Tekrar Dene"}
            </button>
            <Link
              href="/"
              className="w-full rounded-2xl bg-[#6366f1] hover:bg-[#4f46e5] text-white py-3.5 text-xs font-bold transition-all text-center"
            >
              {mounted ? t("errors.goHome") : "Ana Sayfa"}
            </Link>
          </div>

          {error.digest && (
            <div className="mt-6 px-4 py-2.5 bg-[#0a0a0d] rounded-2xl w-full border border-white/[0.03]">
              <p className="text-[11px] text-zinc-400 font-mono break-all">
                {mounted ? t("errors.errorCode") : "Hata Kodu"}: {error.digest}
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
