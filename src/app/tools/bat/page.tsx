"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ToolShell } from "@/components/tools/ToolShell";
import { CopyButton } from "@/components/tools/CopyButton";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { Slider } from "@/components/ui/Slider";
import { Toggle } from "@/components/ui/Toggle";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { CategoryTabs, type TabOption } from "@/components/ui/CategoryTabs";

type Platform = "windows" | "linux";

const RAM_PRESETS = [2, 4, 8, 12, 16, 24] as const;

function buildStartScript(opts: {
  platform: Platform;
  ram: number;
  jar: string;
  aikar: boolean;
  autoRestart: boolean;
  nogui: boolean;
}): string {
  const safeJar = opts.jar.trim() || "server.jar";
  const aikarFlags = opts.aikar
    ? [
        "-XX:+UseG1GC",
        "-XX:+ParallelRefProcEnabled",
        "-XX:MaxGCPauseMillis=200",
        "-XX:+UnlockExperimentalVMOptions",
        "-XX:+DisableExplicitGC",
        "-XX:+AlwaysPreTouch",
        opts.ram >= 12 ? "-XX:G1NewSizePercent=40" : "-XX:G1NewSizePercent=30",
        opts.ram >= 12 ? "-XX:G1MaxNewSizePercent=50" : "-XX:G1MaxNewSizePercent=40",
        opts.ram >= 12 ? "-XX:G1HeapRegionSize=16M" : "-XX:G1HeapRegionSize=8M",
        opts.ram >= 12 ? "-XX:G1ReservePercent=15" : "-XX:G1ReservePercent=20",
        "-XX:G1HeapWastePercent=5",
        "-XX:G1MixedGCCountTarget=4",
        opts.ram >= 12 ? "-XX:InitiatingHeapOccupancyPercent=20" : "-XX:InitiatingHeapOccupancyPercent=15",
        "-XX:G1MixedGCLiveThresholdPercent=90",
        "-XX:G1RSetUpdatingPauseTimePercent=5",
        "-XX:SurvivorRatio=32",
        "-XX:+PerfDisableSharedMem",
        "-XX:MaxTenuringThreshold=1",
      ].join(" ")
    : "";

  const cmd = [
    "java",
    `-Xms${opts.ram}G`,
    `-Xmx${opts.ram}G`,
    aikarFlags,
    `-jar ${safeJar}`,
    opts.nogui ? "--nogui" : "",
  ]
    .filter(Boolean)
    .join(" ");

  if (opts.platform === "windows") {
    if (opts.autoRestart) {
      return ["@echo off", ":start", cmd, "echo Restarting in 5 seconds...", "timeout /t 5", "goto start"].join("\r\n");
    }
    return ["@echo off", cmd, "pause"].join("\r\n");
  }

  if (opts.autoRestart) {
    return ["#!/usr/bin/env bash", "while true; do", `  ${cmd}`, '  echo "Restarting in 5 seconds..."', "  sleep 5", "done"].join("\n");
  }
  return ["#!/usr/bin/env bash", cmd].join("\n");
}

export default function StartScriptPage() {
  const { t } = useTranslation();
  const toast = useToast();
  const [platform, setPlatform] = useState<Platform>("windows");
  const [ram, setRam] = useState(8);
  const [jar, setJar] = useState("paper.jar");
  const [aikar, setAikar] = useState(true);
  const [autoRestart, setAutoRestart] = useState(false);
  const [nogui, setNogui] = useState(true);

  const fileName = platform === "windows" ? "start.bat" : "start.sh";

  const script = useMemo(
    () => buildStartScript({ platform, ram, jar, aikar, autoRestart, nogui }),
    [platform, ram, jar, aikar, autoRestart, nogui]
  );

  function downloadScript() {
    const blob = new Blob([script], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t("common.downloaded", { file: fileName }));
  }

  const platformTabs: TabOption<Platform>[] = [
    { id: "windows", label: t("bat.windows") },
    { id: "linux", label: t("bat.linux") },
  ];

  return (
    <ToolShell
      toolKey="bat"
      action={
        <Button variant="primary" size="lg" onClick={downloadScript}>
          <span className="inline-flex items-center gap-2">
            <Download className="h-4 w-4" />
            <span>{t("bat.downloadFile", { file: fileName })}</span>
          </span>
        </Button>
      }
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Panel className="rounded-[28px] p-5 sm:p-7 space-y-6 lg:col-span-6">
          <div className="space-y-2.5">
            <p className="text-[13px] font-medium text-[var(--label-secondary)]">
              {t("bat.platform")}
            </p>
            <CategoryTabs
              tabs={platformTabs}
              value={platform}
              onChange={setPlatform}
              layoutId="bat-platform-pill"
            />
          </div>

          <Slider
            label={t("bat.memory")}
            value={ram}
            min={1}
            max={32}
            unit=" GB"
            presets={RAM_PRESETS}
            onChange={setRam}
          />

          <Input
            id="jar-name"
            label={t("bat.jarName")}
            value={jar}
            onChange={(e) => setJar(e.target.value)}
            className="font-mono"
          />

          <div className="space-y-2">
            <Toggle
              label={t("bat.aikar")}
              hint={t("bat.aikarHint")}
              checked={aikar}
              onChange={setAikar}
            />
            <Toggle
              label={t("bat.autoRestart")}
              hint={t("bat.autoRestartHint")}
              checked={autoRestart}
              onChange={setAutoRestart}
            />
            <Toggle label={t("bat.nogui")} checked={nogui} onChange={setNogui} />
          </div>
        </Panel>

        <Panel className="rounded-[28px] p-5 sm:p-7 flex flex-col justify-between gap-5 lg:col-span-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[18px] font-semibold text-[var(--label)]">
                {t("bat.preview")}
              </h2>
              <span className="rounded-full bg-white/[0.06] px-3 py-1 font-mono text-[12px] text-[var(--label-secondary)]">
                {fileName}
              </span>
            </div>

            <pre className="overflow-x-auto rounded-[22px] bg-black/55 p-5 font-mono text-[13px] leading-relaxed text-[var(--label)] whitespace-pre-wrap break-all">
              {script}
            </pre>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <CopyButton text={script} variant="primary" size="lg" />
            <Button variant="secondary" size="lg" onClick={downloadScript}>
              <span className="inline-flex items-center gap-2">
                <Download className="h-4 w-4" />
                <span>{t("bat.downloadFile", { file: fileName })}</span>
              </span>
            </Button>
          </div>
        </Panel>
      </div>
    </ToolShell>
  );
}
