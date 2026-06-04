"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { CopyButton } from "@/components/ui/CopyButton";
import { Button } from "@/components/ui/Button";
import { SectionCard } from "@/components/ui/Card";
import { RamSlider } from "@/components/ui/RamSlider";

const SERVER_TYPES = ["Paper", "Purpur", "Folia", "Leaf", "Fabric", "Forge"] as const;
type ServerType = (typeof SERVER_TYPES)[number];

const OS_TYPES = ["Windows", "Linux"] as const;
type OSType = (typeof OS_TYPES)[number];

const JAR_NAMES: Record<ServerType, string> = {
  Paper: "paper.jar",
  Purpur: "purpur.jar",
  Folia: "folia.jar",
  Leaf: "leaf.jar",
  Fabric: "fabric.jar",
  Forge: "forge.jar",
};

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

  if (os === "Windows") {
    if (autoRestart) {
      return [
        "@echo off",
        ":loop",
        `java -Xms${ram}M -Xmx${ram}M ${flags} -jar ${jar} --nogui`,
        "echo Server is restarting in 5 seconds...",
        "timeout /t 5",
        "goto loop"
      ].join("\r\n");
    }
    return [
      "@echo off",
      `java -Xms${ram}M -Xmx${ram}M ${flags} -jar ${jar} --nogui`,
      "pause",
    ].join("\r\n");
  } else {
    if (autoRestart) {
      return [
        "#!/bin/bash",
        "while true; do",
        `    java -Xms${ram}M -Xmx${ram}M ${flags} -jar ${jar} --nogui`,
        "    echo \"Server is restarting in 5 seconds... Press Ctrl+C to stop.\"",
        "    sleep 5",
        "done"
      ].join("\n");
    }
    return [
      "#!/bin/bash",
      `java -Xms${ram}M -Xmx${ram}M ${flags} -jar ${jar} --nogui`,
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
  const [serverType, setServerType] = useState<ServerType>("Paper");
  const [os, setOs] = useState<OSType>("Windows");
  const [autoRestart, setAutoRestart] = useState(false);
  const [ram, setRam] = useState(2048);

  const jarName = JAR_NAMES[serverType];
  const scriptContent = generateScript(os, ram, jarName, autoRestart);

  return (
    <div className="min-h-screen px-6 py-10 md:py-12 max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            {t("bat.badge") || "Startup Generator"}
          </span>
          <h1 className="text-2xl font-bold text-white">{t("bat.title") || "BAT/SH Generator"}</h1>
          <p className="mt-1 text-sm text-zinc-500">{t("bat.description") || "Generate optimized startup scripts for your Minecraft server."}</p>
        </div>

        <SectionCard className="mt-0 mb-5" bodyClassName="p-6 space-y-6">

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-2">Operating System</label>
            <div className="flex gap-2">
              {OS_TYPES.map((type) => (
                <button
                  key={type}
                  onClick={() => setOs(type)}
                  className={`flex-1 rounded-[1.5rem] border px-4 py-3 text-sm font-medium transition-all duration-300 ${os === type
                      ? "border-primary bg-primary/80 text-white shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)]"
                      : "glass-button border-glass-border text-zinc-400 hover:text-white"
                    }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-2">{t("bat.serverType") || "Server Software"}</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {SERVER_TYPES.map((type) => (
                <button
                  key={type}
                  onClick={() => setServerType(type)}
                  className={`rounded-[1.5rem] border px-4 py-3 text-sm font-medium transition-all duration-300 ${serverType === type
                      ? "border-primary bg-primary/80 text-white shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)]"
                      : "glass-button border-glass-border text-zinc-400 hover:text-white"
                    }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-[1.5rem] border border-glass-border glass-panel">
            <div>
              <p className="text-sm font-medium text-white">Auto-Restart</p>
              <p className="text-xs text-zinc-400 mt-0.5">Automatically restart the server if it stops or crashes.</p>
            </div>
            <button
              onClick={() => setAutoRestart(!autoRestart)}
              className={`relative h-6 w-11 rounded-full transition-colors duration-300 ${autoRestart ? 'bg-primary' : 'bg-zinc-700'}`}
            >
              <span className={`absolute top-1 left-1 h-4 w-4 rounded-full bg-white transition-transform duration-300 ${autoRestart ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>

          <RamSlider
            value={ram}
            onChange={setRam}
            min={512}
            max={65536}
            step={512}
            label={t("bat.ram") || "Allocated RAM (MB)"}
          />
        </SectionCard>

        <SectionCard
          className="mt-5"
          header={
            <>
              <span className="text-xs text-zinc-500 font-mono">{t("bat.preview") || "Script Preview"}</span>
              <CopyButton textToCopy={scriptContent} className="text-xs text-zinc-500 hover:text-white transition-colors">
                {t("common.copy") || "Copy"}
              </CopyButton>
            </>
          }
          bodyClassName="p-0"
        >
          <pre className="px-5 py-5 text-xs text-zinc-300 font-mono whitespace-pre-wrap leading-relaxed overflow-x-auto selection:bg-primary/30">
            {scriptContent}
          </pre>
        </SectionCard>

        <Button
          variant="primaryNormal"
          onClick={() => downloadScript(scriptContent, os)}
          className="mt-6 w-full text-base py-3"
        >
          {t("bat.downloadBtn") || "Download Script"}
        </Button>
      </motion.div>
    </div>
  );
}
