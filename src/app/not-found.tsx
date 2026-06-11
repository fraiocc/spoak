"use client";

import React from "react";
import Image from "next/image";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  const { t } = useTranslation();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => { setMounted(true); }, []);

  return (
    <div className="relative flex min-h-[calc(100vh-80px)] flex-col items-center justify-center px-6 overflow-hidden">
      
      {/* Background Glow */}
      <div className="absolute inset-0 -z-10 pointer-events-none flex items-center justify-center">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] mix-blend-screen opacity-50" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-lg"
      >
        <div className="glass-panel-heavy border border-glass-border rounded-[2.5rem] p-10 sm:p-14 flex flex-col items-center text-center shadow-[0_8px_32px_rgba(111,81,218,0.15)] relative overflow-hidden">
          
          <motion.div
            initial={{ rotate: -10, scale: 0.8 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 100, delay: 0.2 }}
            className="mb-8"
          >
            <Image src="/spoak.svg" alt="Spoak" width={72} height={72} className="opacity-90 drop-shadow-[0_0_20px_rgba(111,81,218,0.5)]" />
          </motion.div>

          <div className="relative mb-6">
            <h1 className="text-[7rem] sm:text-[9rem] font-black text-transparent bg-clip-text bg-gradient-to-b from-white/10 to-white/0 select-none leading-none tracking-tighter mix-blend-overlay">
              404
            </h1>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none mt-2">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight drop-shadow-md">
                {mounted ? t("errors.notFound") : "Not found"}
              </h2>
            </div>
          </div>

          <p className="text-base text-zinc-400 max-w-[320px] mb-10 leading-relaxed font-light">
            {mounted ? t("errors.notFoundDesc") : "The page you are looking for does not exist."}
          </p>

          <Button
            href="/"
            variant="primary"
            className="rounded-full px-8 py-3.5 text-[15px] font-semibold shadow-[0_0_20px_rgba(111,81,218,0.3)] hover:shadow-[0_0_30px_rgba(111,81,218,0.5)] transition-all"
          >
            {mounted ? t("errors.goHome") : "Return Home"}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
