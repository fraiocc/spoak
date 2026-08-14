"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { CopyButton } from "@/components/ui/CopyButton";
import { Button } from "@/components/ui/Button";
import { SectionCard } from "@/components/ui/Card";
import Slider from "@/components/ui/Slider";

const OS_TYPES = ["Windows", "Linux"] as const;
type OSType = (typeof OS_TYPES)[number];

const AIKAR_FLAGS = [
  "-XX:+UseG1GC", "-XX:+ParallelRefProcEnabled", "-XX:MaxGCPauseMillis=200",
  "-XX:+UnlockExperimentalVMOptions", "-XX:+DisableExplicitGC", "-XX:+AlwaysPreTouch",
  "-XX:G1NewSizePercent=30", "-XX:G1MaxNewSizePercent=40", "-XX:G1HeapRegionSize=8M",
  "-XX:G1ReservePercent=20", "-XX:G1HeapWastePercent=5", "-XX:G1MixedGCCountTarget=4",
  "-XX:InitiatingHeapOccupancyPercent=15", "-XX:G1MixedGCLiveThresholdPercent=90",
  "-XX:G1RSetUpdatingPauseTimePercent=5", "-XX:SurvivorRatio=32",
  "-XX:+PerfDisableSharedMem", "-XX:MaxTenuringThreshold=1",
  "-Dusing.aikars.flags=https://mcflags.emc.gs", "-Daikars.new.flags=true",
];

function generateScript(os: OSType, ram: number, jar: string, autoRestart: boolean): string {
  const flags = AIKAR_FLAGS.join(" ");
  const cleanJar = jar.trim() ? (jar.endsWith(".jar") ? jar.trim() : `${jar.trim()}.jar`) : "server.jar";

  if (os === "Windows") {
    if (autoRestart) {
      return [
        "@echo off",
        ":loop",
        `java -Xms${ram}M -Xmx${ram}M ${flags} -jar ${cleanJar} --nogui`,
        "echo Server is restarting in 5 seconds...",
        "timeout /t 5",
        "goto loop"
      ].join("\r\n");
    }
    return [
      "@echo off",
      `java -Xms${ram}M -Xmx${ram}M ${flags} -jar ${cleanJar} --nogui`,
      "pause",
    ].join("\r\n");
  } else {
    if (autoRestart) {
      return [
        "#!/bin/bash",
        "while true; do",
        `    java -Xms${ram}M -Xmx${ram}M ${flags} -jar ${cleanJar} --nogui`,
        "    echo \"Server is restarting in 5 seconds... Press Ctrl+C to stop.\"",
        "    sleep 5",
        "done"
      ].join("\n");
    }
    return [
      "#!/bin/bash",
      `java -Xms${ram}M -Xmx${ram}M ${flags} -jar ${cleanJar} --nogui`,
    ].join("\n");
  }
}

function downloadScript(content: string, os: OSType) {
  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = os === "Windows" ? "start.bat" : "start.sh";
  a.click();
  URL.revokeObjectURL(url);
}

export default function BatPage() {
  const { t } = useTranslation();
  const [jarName, setJarName] = useState<string>("server.jar");
  const [os, setOs] = useState<OSType>("Windows");
  const [autoRestart, setAutoRestart] = useState(false);
  const [ram, setRam] = useState(4096);

  const scriptContent = generateScript(os, ram, jarName, autoRestart);

  return (
    <div className="min-h-screen px-6 py-10 md:py-12 max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        
        <div className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-400 mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
            {os === "Windows" ? "start.bat" : "start.sh"}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {os === "Windows" ? (t("bat.title") || "Start Script Generator") : "Linux Start Script Generator"}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">{t("bat.description") || "Generate optimized startup scripts for your Minecraft server."}</p>
        </div>

        <SectionCard className="mb-5" bodyClassName="p-6 sm:p-7 space-y-6">

          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-2.5">
              {t("bat.osLabel") || "İşletim Sistemi"}
            </label>
            <div className="flex gap-2">
              {OS_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setOs(type)}
                  className={`flex-1 rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${
                    os === type
                      ? "bg-indigo-600 text-white"
                      : "bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-xs font-semibold text-zinc-400">
                {t("bat.jarNameLabel") || "Jar Dosya Adı"}
              </label>
              <span className="text-[11px] text-zinc-500 font-mono">
                {jarName.endsWith(".jar") ? jarName : `${jarName}.jar`}
              </span>
            </div>
            <div className="relative">
              <input
                type="text"
                value={jarName}
                onChange={(e) => setJarName(e.target.value)}
                placeholder={t("bat.jarNamePlaceholder") || "örn. server.jar veya paper.jar"}
                className="w-full rounded-2xl bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] px-4 py-3 text-sm text-white font-mono placeholder:text-zinc-500 outline-none transition-colors"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                {["server.jar", "paper.jar", "purpur.jar"].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setJarName(preset)}
                    className={`text-[11px] font-mono px-2.5 py-1 rounded-xl transition-colors ${
                      jarName === preset
                        ? "bg-indigo-600/30 text-indigo-400 font-semibold"
                        : "bg-white/[0.06] hover:bg-white/[0.1] text-zinc-400 hover:text-white"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.025]">
            <div>
              <p className="text-sm font-medium text-white">{t("bat.autoRestart") || "Otomatik Yeniden Başlatma"}</p>
              <p className="text-xs text-zinc-400 mt-0.5">{t("bat.autoRestartDesc") || "Sunucu kapandığında veya çöktüğünde otomatik olarak tekrar başlatır."}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={autoRestart}
              onClick={() => setAutoRestart(!autoRestart)}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out p-1 ${
                autoRestart ? "bg-indigo-600" : "bg-white/[0.1]"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-in-out ${
                  autoRestart ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <Slider
            value={ram}
            onChange={setRam}
            min={1024}
            max={32768}
            step={1024}
            label={t("bat.ram") || "RAM Tahsisi"}
            valueDisplay={`${(ram / 1024).toFixed(0)} GB (${ram} MB)`}
          />
        </SectionCard>

        <SectionCard
          className="mb-5"
          header={
            <>
              <span className="text-xs text-zinc-400 font-mono">{os === "Windows" ? "start.bat" : "start.sh"}</span>
              <CopyButton textToCopy={scriptContent} className="text-xs text-zinc-400 hover:text-white transition-colors">
                {t("common.copy") || "Kopyala"}
              </CopyButton>
            </>
          }
          bodyClassName="p-0"
        >
          <pre className="p-5 text-xs text-zinc-300 font-mono whitespace-pre-wrap leading-relaxed overflow-x-auto bg-[#0a0a0d]">
            {scriptContent}
          </pre>
        </SectionCard>

        <Button
          variant="primary"
          onClick={() => downloadScript(scriptContent, os)}
          className="w-full py-3.5 text-sm font-semibold rounded-2xl"
        >
          {os === "Windows" ? "start.bat İndir" : "start.sh İndir"}
        </Button>
      </motion.div>
    </div>
  );
}
