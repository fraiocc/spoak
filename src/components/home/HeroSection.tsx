"use client";

import { motion } from "motion/react";
import { useTranslation } from "react-i18next";
import { ButtonLink } from "@/components/ui/Button";
import { BrandMark } from "@/components/ui/BrandMark";

export function HeroSection() {
  const { t } = useTranslation();

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      className="pt-6 pb-4 sm:pt-12 sm:pb-8 2xl:pt-16 2xl:pb-10"
    >
      <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-3.5 py-1.5 text-[12px] font-medium text-[var(--label-secondary)]">
            <BrandMark className="h-4 w-4" />
            <span>{t("brand.name")}</span>
            <span className="text-[var(--label-tertiary)]">·</span>
            <span>{t("meta.tools")}</span>
          </div>

          <h1 className="font-display text-[34px] font-semibold tracking-[-0.035em] leading-[1.04] text-[var(--label)] sm:text-[54px] 2xl:text-[66px]">
            {t("hero.title")}
          </h1>

          <p className="max-w-xl text-[15px] sm:text-[17px] leading-relaxed text-[var(--label-secondary)] 2xl:text-[18px]">
            {t("hero.description")}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3 shrink-0">
          <ButtonLink
            href="/tools/serverjars"
            variant="primary"
            size="lg"
            className="w-full sm:w-auto px-5 sm:px-8"
          >
            {t("hero.cta")}
          </ButtonLink>
          <ButtonLink
            href="/tools/mcping"
            variant="secondary"
            size="lg"
            className="w-full sm:w-auto px-5 sm:px-8"
          >
            {t("hero.ctaSecondary")}
          </ButtonLink>
        </div>
      </div>
    </motion.section>
  );
}
