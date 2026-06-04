"use client";

import React from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TOOLS, QUICK_LINK_KEYS } from "@/lib/tools";
import { IconStarFilled } from "@/components/ui/Icons";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.8, ease: [0.16, 1, 0.3, 1] },
});

const quickLinks = TOOLS.filter(t => (QUICK_LINK_KEYS as readonly string[]).includes(t.key));

function GitHubStars() {
  const [stars, setStars] = React.useState<number | null>(null);

  React.useEffect(() => {
    fetch("https://api.github.com/repos/Spoakk/frontend")
      .then(res => res.json())
      .then(data => { if (data.stargazers_count !== undefined) setStars(data.stargazers_count); })
      .catch(() => { });
  }, []);

  if (stars === null) return null;

  return (
    <motion.a
      href="https://github.com/Spoakk/frontend"
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="inline-flex items-center gap-2 rounded-full glass-button border border-glass-border px-4 py-1.5 text-xs font-medium text-zinc-300 hover:text-white hover:border-primary/50 transition-all shadow-sm"
    >
      <IconStarFilled className="h-3.5 w-3.5 text-emerald-400" />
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
    <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-24 pt-32 lg:pt-24">

      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/3 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.04] blur-[100px]" />
        <div className="absolute left-[30%] top-2/3 h-[300px] w-[300px] -translate-x-1/2 rounded-full bg-primary-light/[0.02] blur-[80px]" />
      </div>

      <div className="relative z-10 w-full max-w-[1000px] mx-auto flex flex-col items-center text-center">

        <motion.div {...fadeUp(0.1)} className="mb-10 flex justify-center gap-3 flex-wrap items-center">
          <span className="inline-flex items-center gap-2 rounded-full glass-panel border border-glass-border px-4 py-1.5 text-xs font-medium text-zinc-300 shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(111,81,218,0.8)]" />
            {t("hero.badge")}
          </span>
          <GitHubStars />
        </motion.div>

        <motion.h1
          {...fadeUp(0.2)}
          className="text-5xl sm:text-6xl lg:text-[4.5rem] font-bold tracking-tight text-white leading-[1.15] mb-6"
        >
          {t("hero.title")}{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary-light drop-shadow-[0_0_15px_rgba(111,81,218,0.2)]">
            {t("hero.titleHighlight")}
          </span>
        </motion.h1>

        <motion.p
          {...fadeUp(0.3)}
          className="max-w-2xl mx-auto text-lg sm:text-xl text-zinc-400 font-light leading-relaxed"
        >
          {t("hero.description")}
        </motion.p>

        <motion.div
          {...fadeUp(0.4)}
          className="mt-12 flex flex-wrap items-center justify-center gap-4"
        >
          <Button variant="primary" href="/tools/serverjars" className="rounded-full px-8 py-3.5 text-sm font-semibold shadow-[0_0_20px_rgba(111,81,218,0.3)] hover:shadow-[0_0_30px_rgba(111,81,218,0.5)] transition-all">
            {t("hero.cta")}
          </Button>
          <Button variant="secondary" href="/tools/mcping" className="rounded-full px-8 py-3.5 text-sm font-semibold glass-button border border-glass-border hover:text-white transition-all">
            {t("hero.ctaSecondary")}
          </Button>
        </motion.div>

        <motion.div
          {...fadeUp(0.5)}
          className="mt-20 w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {quickLinks.map((tool) => (
            <Card
              key={tool.key}
              href={tool.href}
              className="group relative flex flex-col p-6 rounded-[2rem] glass-panel border border-glass-border hover:border-primary/40 hover:shadow-[0_8px_32px_rgba(111,81,218,0.1)] transition-all duration-300 items-start text-left"
            >
              <div className="mb-4 h-12 w-12 flex items-center justify-center rounded-xl glass-panel-heavy border border-glass-border text-zinc-400 group-hover:text-primary transition-colors duration-300 shadow-inner">
                {React.cloneElement(tool.icon as React.ReactElement<{ className?: string }>, { className: 'w-6 h-6' })}
              </div>
              <p className="text-base font-semibold text-white mb-1.5 tracking-tight group-hover:text-primary-light transition-colors">
                {t(`nav.${tool.key}`)}
              </p>
              <p className="text-xs text-zinc-500 leading-relaxed font-medium">
                {t(`quickLinks.${tool.key}`)}
              </p>
            </Card>
          ))}
        </motion.div>

      </div>
    </section>
  );
}
