"use client";

import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { IconCode, IconUsers, IconExternalLink, IconSparkle, IconGithub, IconDiscord, IconCpu } from "@/components/ui/Icons";
import { Button } from "@/components/ui/Button";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
});

export default function AboutPage() {
  const { t } = useTranslation();

  const techStack = [
    { name: "Next.js 16 App Router", desc: "React 19 & Turbopack", color: "bg-indigo-500/10 text-indigo-300" },
    { name: "TypeScript 5", desc: "Tip Güvenliği", color: "bg-blue-500/10 text-blue-300" },
    { name: "Tailwind CSS v4", desc: "Modern Stil Motoru", color: "bg-cyan-500/10 text-cyan-300" },
    { name: "Framer Motion", desc: "Akıcı Animasyonlar", color: "bg-purple-500/10 text-purple-300" },
    { name: "Node net.Socket", desc: "Doğrudan TCP SLP Ping", color: "bg-emerald-500/10 text-emerald-300" },
    { name: "i18next", desc: "Çoklu Dil Desteği (TR/EN/RU)", color: "bg-teal-500/10 text-teal-300" },
  ];

  return (
    <div className="min-h-screen px-4 sm:px-6 py-8 md:py-12 max-w-5xl mx-auto space-y-6">
      <motion.div {...fadeUp(0)} className="space-y-2 pb-2">
        <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-400">
          <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
          {t("about.badge")}
        </span>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          {t("about.title")}
        </h1>

        <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-2xl">
          {t("about.description")}
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          {...fadeUp(0.1)}
          className="rounded-3xl bg-[#111115] p-7 flex flex-col justify-between space-y-6 hover:bg-[#141419] transition-colors"
        >
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-white/[0.03] flex items-center justify-center text-indigo-400">
              <IconCode className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight">{t("about.openSource")}</h3>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              {t("about.openSourceDesc")}
            </p>
          </div>
          <a
            href="https://github.com/fraiocc/spoak"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors pt-2"
          >
            {t("about.viewGithub")}
            <IconExternalLink className="h-3.5 w-3.5" />
          </a>
        </motion.div>

        <motion.div
          {...fadeUp(0.2)}
          className="rounded-3xl bg-[#111115] p-7 flex flex-col justify-between space-y-6 hover:bg-[#141419] transition-colors"
        >
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-white/[0.03] flex items-center justify-center overflow-hidden p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://cdn.fraio.cc/fraio.png"
                alt="Fraio Logo"
                className="w-8 h-8 object-contain"
              />
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight">{t("about.heranw")}</h3>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              {t("about.heranwDesc")}
            </p>
          </div>
          <a
            href="https://fraio.cc"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors pt-2"
          >
            {t("about.visitHeraNW")}
            <IconExternalLink className="h-3.5 w-3.5" />
          </a>
        </motion.div>

        <motion.div
          {...fadeUp(0.3)}
          className="rounded-3xl bg-[#111115] p-7 flex flex-col justify-between space-y-6 hover:bg-[#141419] transition-colors"
        >
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-white/[0.03] flex items-center justify-center text-purple-400">
              <IconUsers className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight">{t("about.community")}</h3>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              {t("about.communityDesc")}
            </p>
          </div>
          <div className="text-xs text-zinc-300 font-normal pt-2">
            &copy; {new Date().getFullYear()} Spoak. {t("about.taglineSuffix")}
          </div>
        </motion.div>
      </div>

      <motion.div
        {...fadeUp(0.4)}
        className="rounded-3xl bg-[#111115] p-7 sm:p-8 space-y-5"
      >
        <div className="flex items-center gap-2.5">
          <IconCpu className="h-5 w-5 text-indigo-400" />
          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">{t("about.techStack")}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {techStack.map((tech) => (
            <div
              key={tech.name}
              className="rounded-2xl bg-white/[0.03] p-4 flex flex-col justify-between gap-1 hover:bg-white/[0.05] transition-colors"
            >
              <span className="text-xs font-bold text-white tracking-tight">{tech.name}</span>
              <span className="text-xs text-zinc-300 font-normal">{tech.desc}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
