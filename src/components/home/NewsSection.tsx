"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui/Card";
import { IconTrophy } from "@/components/ui/Icons";

export default function NewsSection() {
  const { t } = useTranslation();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => { setMounted(true); }, []);

  return (
    <section className="py-16 px-6 relative">
      <div className="mx-auto max-w-[1000px]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        >
          <Card className="relative overflow-hidden rounded-3xl bg-white/[0.025] hover:bg-white/[0.035] transition-colors">
            <div className="grid gap-8 p-8 md:grid-cols-2 md:gap-12 md:p-12">

              <div className="flex flex-col justify-center">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-300 self-start">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                  {mounted ? t("news.badge") : ""}
                </div>

                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight mb-4">
                  {mounted ? t("news.advancementTitle") : "Advancement"}{" "}
                  <span className="text-indigo-400">
                    {mounted ? t("news.advancementHighlight") : "Generator"}
                  </span>
                </h2>

                <p className="text-zinc-400 text-sm sm:text-base mb-8 leading-relaxed">
                  {mounted ? t("advancement.description") : ""}
                </p>

                <div>
                  <Link
                    href="/tools/advancement"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 text-sm font-semibold transition-colors active:scale-[0.98]"
                  >
                    <IconTrophy className="h-4 w-4" />
                    <span>{mounted ? t("nav.advancement") : ""}</span>
                  </Link>
                </div>
              </div>

              <div className="flex items-center justify-center">
                <div className="w-full max-w-sm rounded-2xl bg-[#141419] p-6 text-left">
                  <div className="flex items-center gap-3.5 mb-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                      <IconTrophy className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {mounted ? t("news.advancementTitle") : "Advancement"}
                      </p>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        {mounted ? t("news.cardSubtitle") : ""}
                      </p>
                    </div>
                  </div>

                  <div className="h-px w-full bg-white/[0.04] mb-5" />

                  <div className="space-y-3 text-xs text-zinc-400">
                    <div className="flex items-center gap-2.5">
                      <div className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                      <span>{mounted ? t("news.featureVisual") : ""}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <div className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                      <span>{mounted ? t("news.featureZip") : ""}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <div className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                      <span>{mounted ? t("news.featureNoCoding") : ""}</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}
