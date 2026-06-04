"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import {
  IconTerminal, IconDownload, IconServerJars,
  IconArrowRight, IconGithub, IconWifi, IconPlayerProfile, IconSparkle
} from "@/components/ui/Icons";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, scale: 0.95, y: 20 },
  animate: { opacity: 1, scale: 1, y: 0 },
  transition: { delay, duration: 0.6, type: "spring", stiffness: 55, damping: 16 },
});

function CliText() {
  const [hovered, setHovered] = React.useState(false);
  const letters = ["C", "L", "I"];

  return (
    <span
      className="relative inline-flex items-baseline gap-[0.02em] cursor-default select-none ml-2"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <motion.span
        className="pointer-events-none absolute inset-0 -z-10 rounded-full blur-2xl"
        animate={{
          background: hovered
            ? "radial-gradient(ellipse at center, rgba(124,90,243,0.5) 0%, transparent 70%)"
            : "radial-gradient(ellipse at center, rgba(124,90,243,0.2) 0%, transparent 70%)",
          scale: hovered ? 1.5 : 1,
        }}
        transition={{ duration: 0.5, type: "spring" }}
      />

      {letters.map((letter, i) => (
        <motion.span
          key={i}
          className="inline-block font-bold drop-shadow-[0_0_15px_rgba(124,90,243,0.5)]"
          initial={{ opacity: 0, y: 24, rotateX: -40 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{
            delay: 0.15 + i * 0.08,
            duration: 0.5,
            type: "spring",
            stiffness: 120,
            damping: 12,
          }}
          style={{
            background: "linear-gradient(135deg, #a78bfa, #7c5af3, #c4b5fd)",
            backgroundSize: "200% 200%",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            filter: hovered ? "drop-shadow(0 0 12px rgba(124,90,243,0.8))" : "none",
          }}
        >
          {letter}
        </motion.span>
      ))}

      <motion.span
        className="absolute -bottom-2 left-0 right-0 h-1.5 rounded-full bg-gradient-to-r from-violet-500/0 via-violet-400 to-violet-500/0"
        animate={{ opacity: hovered ? 1 : 0.4, scaleX: hovered ? 1 : 0.5 }}
        transition={{ duration: 0.4, type: "spring" }}
      />
    </span>
  );
}

export default function CliPage() {
  const { t: rawT } = useTranslation();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  const t = (k: string) => mounted ? rawT(k) : "";

  const installCmd = "iwr -useb https://raw.githubusercontent.com/Spoakk/cli/main/install.ps1 | iex";

  const features = [
    { icon: <IconServerJars className="h-6 w-6" />, key: "runtime" },
    { icon: <IconDownload className="h-6 w-6" />, key: "updates" },
  ];

  return (
    <main className="min-h-screen px-6 py-20 max-w-[1200px] mx-auto overflow-hidden">

      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute left-1/2 top-1/4 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/[0.08] blur-[150px] animate-pulse" style={{ animationDuration: "6s" }} />
        <div className="absolute right-[-10%] bottom-[-10%] h-[500px] w-[500px] rounded-full bg-cyan-500/[0.05] blur-[150px]" />
      </div>

      <div className="flex flex-col items-center text-center mb-20 mt-10">
        <motion.div {...fadeUp(0)} className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 glass-panel px-5 py-2 text-sm font-bold text-violet-300 shadow-[0_0_20px_rgba(124,90,243,0.2)] backdrop-blur-xl">
            <IconSparkle className="h-4 w-4 text-violet-400" />
            {t("cli.badge")}
          </span>
        </motion.div>

        <motion.h1 {...fadeUp(0.06)} className="text-5xl sm:text-7xl font-bold tracking-tight text-white mb-6">
          {t("cli.title")}
          <CliText />
        </motion.h1>

        <motion.p {...fadeUp(0.12)} className="text-lg text-zinc-400 leading-relaxed max-w-2xl">
          {t("cli.description")}
        </motion.p>
      </div>

      <motion.div {...fadeUp(0.18)} className="mb-20">
        <div className="rounded-[3rem] border border-glass-border glass-panel-heavy p-8 md:p-12 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none rotate-12 scale-150 transition-transform duration-1000 group-hover:scale-[1.8] group-hover:rotate-45">
            <IconTerminal className="w-96 h-96 text-violet-500" />
          </div>

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex-1 w-full">
              <p className="mb-4 text-sm font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                <IconDownload className="h-4 w-4" />
                {t("cli.installLabel")}
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-4 bg-black/40 backdrop-blur-xl border border-white/10 rounded-[2rem] p-3 shadow-inner">
                <span className="font-mono text-sm md:text-base text-violet-300 flex-1 px-4 truncate w-full select-all">
                  <span className="text-zinc-600 select-none mr-2">$</span>
                  {installCmd}
                </span>
                <CopyButton
                  textToCopy={installCmd}
                  successMessage={t("common.copied")}
                  className="rounded-full glass-button px-6 py-3 text-sm font-bold text-white shadow-md hover:scale-105 transition-all shrink-0 w-full sm:w-auto"
                >
                  {t("common.copy")}
                </CopyButton>
              </div>
              <p className="mt-4 text-sm text-zinc-500 ml-2">
                {t("cli.orDownload")}{" "}
                <a
                  href="https://github.com/Spoakk/cli/releases/latest"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-violet-400 hover:text-violet-300 font-bold transition-colors"
                >
                  {t("cli.githubReleases")}
                </a>
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div {...fadeUp(0.24)} className="mb-20 group relative perspective-1000">
        <div className="absolute inset-0 bg-violet-500/20 blur-[100px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
        <div className="relative overflow-hidden rounded-[2.5rem] border border-glass-border glass-panel p-2 md:p-4 shadow-[0_0_40px_rgba(124,90,243,0.15)] group-hover:shadow-[0_0_60px_rgba(124,90,243,0.3)] group-hover:-translate-y-2 transition-all duration-700">
          <Image
            src="/cli/cli.png"
            alt="Spoak CLI interactive mode"
            width={1110}
            height={588}
            className="w-full rounded-[2rem] border border-white/5"
            priority
          />
        </div>
      </motion.div>

      <motion.div {...fadeUp(0.3)} className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-20">
        {features.map(({ icon, key }) => (
          <div key={key} className="rounded-[2.5rem] border border-glass-border glass-panel p-8 hover:border-violet-500/40 hover:shadow-[0_0_30px_rgba(124,90,243,0.15)] transition-all duration-500 group">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-[1.5rem] bg-violet-500/10 border border-violet-500/20 text-violet-400 group-hover:scale-110 group-hover:bg-violet-500/20 transition-transform duration-500 shadow-inner">
              {icon}
            </div>
            <p className="text-xl font-bold text-white mb-3">{t(`cli.features.${key}.title`)}</p>
            <p className="text-zinc-400 leading-relaxed">{t(`cli.features.${key}.desc`)}</p>
          </div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-20">

        <motion.div {...fadeUp(0.36)} className="lg:col-span-12 rounded-[3rem] border border-glass-border glass-panel-heavy p-8 md:p-12 shadow-[0_0_40px_rgba(0,0,0,0.3)] flex flex-col md:flex-row items-center gap-10 hover:border-violet-500/30 transition-colors group">
          <div className="flex-1">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/10 border border-violet-500/20 text-violet-400 mb-6 shadow-inner group-hover:scale-110 transition-transform">
              <IconWifi className="h-6 w-6" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">{t("nav.mcping")}</h2>
            <p className="text-lg text-zinc-400 leading-relaxed">{t("cli.pingDesc")}</p>
          </div>
          <div className="flex-1 w-full overflow-hidden rounded-[2rem] border border-glass-border glass-panel p-2 shadow-2xl group-hover:shadow-[0_0_30px_rgba(124,90,243,0.2)] transition-shadow">
            <Image src="/cli/ping.png" alt="spoak ping" width={391} height={141} className="w-full rounded-[1.5rem]" />
          </div>
        </motion.div>

        <motion.div {...fadeUp(0.4)} className="lg:col-span-12 rounded-[3rem] border border-glass-border glass-panel-heavy p-8 md:p-12 shadow-[0_0_40px_rgba(0,0,0,0.3)] hover:border-violet-500/30 transition-colors group">
          <div className="flex flex-col md:flex-row items-center gap-10 mb-8">
            <div className="flex-1">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/10 border border-violet-500/20 text-violet-400 mb-6 shadow-inner group-hover:scale-110 transition-transform">
                <IconPlayerProfile className="h-6 w-6" />
              </div>
              <h2 className="text-3xl font-bold text-white mb-4">{t("nav.playerprofile")}</h2>
              <p className="text-lg text-zinc-400 leading-relaxed">{t("cli.playerDesc")}</p>
            </div>
          </div>
          <div className="overflow-hidden rounded-[2rem] border border-glass-border glass-panel p-2 shadow-2xl group-hover:shadow-[0_0_30px_rgba(124,90,243,0.2)] transition-shadow">
            <Image src="/cli/player.png" alt="spoak player" width={1009} height={121} className="w-full rounded-[1.5rem]" />
          </div>
        </motion.div>

        <motion.div {...fadeUp(0.44)} className="lg:col-span-6 rounded-[3rem] border border-glass-border glass-panel-heavy p-8 md:p-10 shadow-[0_0_40px_rgba(0,0,0,0.3)] hover:border-violet-500/30 transition-colors group flex flex-col justify-between">
          <div>
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/10 border border-violet-500/20 text-violet-400 mb-6 shadow-inner group-hover:scale-110 transition-transform">
              <IconServerJars className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-4">{t("nav.serverjars")}</h2>
            <p className="text-zinc-400 leading-relaxed mb-8">{t("cli.jarsDesc")}</p>
          </div>
          <div className="overflow-hidden rounded-[2rem] border border-glass-border glass-panel p-2 shadow-xl group-hover:shadow-[0_0_30px_rgba(124,90,243,0.2)] transition-shadow mt-auto">
            <Image src="/cli/jars-versions.png" alt="spoak jars versions" width={649} height={367} className="w-full rounded-[1.5rem]" />
          </div>
        </motion.div>

        <motion.div {...fadeUp(0.48)} className="lg:col-span-6 rounded-[3rem] border border-glass-border glass-panel-heavy p-8 md:p-10 shadow-[0_0_40px_rgba(0,0,0,0.3)] hover:border-violet-500/30 transition-colors group flex flex-col justify-between">
          <div>
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/10 border border-violet-500/20 text-violet-400 mb-6 shadow-inner group-hover:scale-110 transition-transform">
              <IconTerminal className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-4">{t("common.help") || "Help"}</h2>
            <p className="text-zinc-400 leading-relaxed mb-8">{t("cli.helpDesc").replace("{cmd}", "help")}</p>
          </div>
          <div className="overflow-hidden rounded-[2rem] border border-glass-border glass-panel p-2 shadow-xl group-hover:shadow-[0_0_30px_rgba(124,90,243,0.2)] transition-shadow mt-auto">
            <Image src="/cli/help.png" alt="spoak help" width={497} height={257} className="w-full rounded-[1.5rem]" />
          </div>
        </motion.div>

      </div>

      <motion.div {...fadeUp(0.5)} className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <Button
          variant="violet"
          href="https://github.com/Spoakk/cli/releases/latest"
          className="rounded-full px-8 py-4 text-lg w-full sm:w-auto shadow-[0_0_30px_rgba(124,90,243,0.3)] hover:scale-105 transition-transform"
        >
          <IconDownload className="h-5 w-5 mr-2" />
          {t("cli.downloadBinary")}
        </Button>
        <Button
          variant="secondary"
          href="https://github.com/Spoakk/cli"
          className="rounded-full px-8 py-4 text-lg w-full sm:w-auto hover:scale-105 transition-transform"
        >
          <IconGithub className="h-5 w-5 mr-2" />
          {t("cli.viewGithub")}
          <IconArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </motion.div>

    </main>
  );
}
