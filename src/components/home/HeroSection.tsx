"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui/Card";
import { TOOLS, QUICK_LINK_KEYS } from "@/lib/tools";
import { IconStarFilled } from "@/components/ui/Icons";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
});

const quickLinks = TOOLS.filter(t => (QUICK_LINK_KEYS as readonly string[]).includes(t.key));

function GitHubStars() {
  const [stars, setStars] = React.useState<number | null>(null);

  React.useEffect(() => {
    fetch("https://api.github.com/repos/fraiocc/spoak")
      .then(res => res.json())
      .then(data => { if (data.stargazers_count !== undefined) setStars(data.stargazers_count); })
      .catch(() => { });
  }, []);

  if (stars === null) return null;

  return (
    <motion.a
      href="https://github.com/fraiocc/spoak"
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="inline-flex items-center gap-2 rounded-full bg-white/[0.04] hover:bg-white/[0.08] px-3.5 py-1.5 text-xs font-medium text-zinc-300 hover:text-white transition-colors"
    >
      <IconStarFilled className="h-3.5 w-3.5 text-amber-400" />
      <span>{stars.toLocaleString()}</span>
    </motion.a>
  );
}

export default function HeroSection() {
  const { t: rawT } = useTranslation();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => { setMounted(true); }, []);
  const t = (key: string) => mounted ? rawT(key) : "";

  return (
    <section className="relative flex min-h-[90vh] flex-col items-center justify-center px-6 py-20 lg:py-24">
      <div className="relative z-10 w-full max-w-[1000px] mx-auto flex flex-col items-center text-center">
        
        <motion.div {...fadeUp(0.05)} className="mb-8 flex justify-center gap-2.5 flex-wrap items-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-300">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
            {t("hero.badge")}
          </span>
          <GitHubStars />
        </motion.div>

        <motion.h1
          {...fadeUp(0.15)}
          className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.1] mb-6 max-w-3xl"
        >
          {t("hero.title")}{" "}
          <span className="text-indigo-400">
            {t("hero.titleHighlight")}
          </span>
        </motion.h1>

        <motion.p
          {...fadeUp(0.25)}
          className="max-w-xl mx-auto text-base sm:text-lg text-zinc-400 font-normal leading-relaxed"
        >
          {t("hero.description")}
        </motion.p>

        <motion.div
          {...fadeUp(0.35)}
          className="mt-10 flex flex-wrap items-center justify-center gap-3.5"
        >
          <Link
            href="/tools/serverjars"
            className="inline-flex items-center justify-center rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white px-7 py-3 text-sm font-semibold transition-colors active:scale-[0.98]"
          >
            {t("hero.cta")}
          </Link>
          <Link
            href="/tools/mcping"
            className="inline-flex items-center justify-center rounded-2xl bg-white/[0.05] hover:bg-white/[0.09] text-zinc-200 hover:text-white px-7 py-3 text-sm font-semibold transition-colors active:scale-[0.98]"
          >
            {t("hero.ctaSecondary")}
          </Link>
        </motion.div>

        <motion.div
          {...fadeUp(0.45)}
          className="mt-16 w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-left"
        >
          {quickLinks.map((tool) => (
            <Card
              key={tool.key}
              href={tool.href}
              className="group relative flex flex-col p-5 rounded-3xl bg-white/[0.025] hover:bg-white/[0.05] transition-colors items-start"
            >
              <div className="mb-4 h-10 w-10 flex items-center justify-center rounded-2xl bg-white/[0.04] text-zinc-400 group-hover:text-indigo-400 group-hover:bg-indigo-500/10 transition-colors">
                {React.cloneElement(tool.icon as React.ReactElement<{ className?: string }>, { className: 'w-5 h-5' })}
              </div>
              <p className="text-sm font-semibold text-white mb-1 tracking-tight group-hover:text-indigo-300 transition-colors">
                {t(`nav.${tool.key}`)}
              </p>
              <p className="text-xs text-zinc-500 leading-relaxed">
                {t(`quickLinks.${tool.key}`)}
              </p>
            </Card>
          ))}
        </motion.div>

      </div>
    </section>
  );
}
