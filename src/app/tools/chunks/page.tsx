"use client";

import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ToolShell } from "@/components/tools/ToolShell";
import { CopyButton } from "@/components/tools/CopyButton";
import { Panel } from "@/components/ui/Panel";
import { Slider } from "@/components/ui/Slider";
import { CategoryTabs, type TabOption } from "@/components/ui/CategoryTabs";
import { cn } from "@/lib/utils";

type PluginProfile = "vanilla" | "light" | "medium" | "heavy";

const PROFILE_WEIGHTS: Record<
  PluginProfile,
  { baseMb: number; perPlayerMb: number; worldMb: number }
> = {
  vanilla: { baseMb: 1200, perPlayerMb: 55, worldMb: 120 },
  light: { baseMb: 1800, perPlayerMb: 65, worldMb: 160 },
  medium: { baseMb: 3000, perPlayerMb: 85, worldMb: 220 },
  heavy: { baseMb: 4800, perPlayerMb: 110, worldMb: 300 },
};

export default function ChunksCalculatorPage() {
  const { t } = useTranslation();
  const [players, setPlayers] = useState(30);
  const [viewDist, setViewDist] = useState(10);
  const [simDist, setSimDist] = useState(6);
  const [worlds, setWorlds] = useState(3);
  const [profile, setProfile] = useState<PluginProfile>("medium");

  const effectiveSim = Math.min(simDist, viewDist);
  const chunksPerPlayer = (2 * viewDist + 1) ** 2;
  const simChunksPerPlayer = (2 * effectiveSim + 1) ** 2;
  const viewOnlyPerPlayer = Math.max(0, chunksPerPlayer - simChunksPerPlayer);

  const overlap = players <= 1 ? 1 : 0.68;
  const totalSimChunks = Math.round(players * simChunksPerPlayer * overlap);
  const totalViewOnlyChunks = Math.round(players * viewOnlyPerPlayer * overlap);
  const estimatedLoaded = totalSimChunks + totalViewOnlyChunks;

  const weights = PROFILE_WEIGHTS[profile];
  const rawMb =
    weights.baseMb +
    worlds * weights.worldMb +
    players * weights.perPlayerMb +
    totalSimChunks * 0.38 +
    totalViewOnlyChunks * 0.16;

  const minRamGb = Math.max(2, Math.ceil((rawMb * 1.15) / 1024));
  const maxRamGb = Math.max(minRamGb + 2, Math.ceil((rawMb * 1.32) / 1024));

  const loadLevel =
    totalSimChunks < 3500 && estimatedLoaded < 9000
      ? { label: t("chunks.loadLow"), color: "text-emerald-400" }
      : totalSimChunks < 8500 && estimatedLoaded < 22000
        ? { label: t("chunks.loadMedium"), color: "text-amber-400" }
        : { label: t("chunks.loadHigh"), color: "text-red-400" };

  const configSnippet = useMemo(
    () =>
      [
        `max-players=${players}`,
        `view-distance=${viewDist}`,
        `simulation-distance=${effectiveSim}`,
      ].join("\n"),
    [players, viewDist, effectiveSim]
  );

  const profileTabs: TabOption<PluginProfile>[] = [
    { id: "vanilla", label: t("chunks.profileVanilla") },
    { id: "light", label: t("chunks.profileLight") },
    { id: "medium", label: t("chunks.profileMedium") },
    { id: "heavy", label: t("chunks.profileHeavy") },
  ];

  const gridRadius = Math.min(viewDist, 12);
  const simGridRadius = Math.min(effectiveSim, gridRadius);
  const gridSize = gridRadius * 2 + 1;

  return (
    <ToolShell
      toolKey="chunks"
      action={<CopyButton text={configSnippet} variant="primary" size="lg" />}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          {[
            { label: t("chunks.perPlayer"), value: chunksPerPlayer.toLocaleString(), tone: "text-[var(--label)]" },
            { label: t("chunks.totalChunks"), value: estimatedLoaded.toLocaleString(), tone: "text-[var(--label)]" },
            { label: t("chunks.recommendedRam"), value: `${minRamGb}–${maxRamGb} GB`, tone: "text-[var(--label)]" },
            { label: t("chunks.loadLevel"), value: loadLevel.label, tone: loadLevel.color },
          ].map((stat) => (
            <Panel key={stat.label} className="rounded-[24px] p-5 space-y-1.5">
              <span className="text-[12px] font-medium text-[var(--label-tertiary)]">
                {stat.label}
              </span>
              <p className={cn("font-mono text-2xl font-semibold", stat.tone)}>
                {stat.value}
              </p>
            </Panel>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Panel className="rounded-[28px] p-5 sm:p-7 space-y-6 lg:col-span-7">
            <div className="space-y-2.5">
              <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                {t("chunks.pluginProfile")}
              </p>
              <CategoryTabs
                tabs={profileTabs}
                value={profile}
                onChange={setProfile}
                layoutId="chunks-profile-pill"
              />
            </div>

            <Slider
              label={t("chunks.players")}
              value={players}
              min={1}
              max={200}
              presets={[10, 30, 60, 100, 150]}
              onChange={setPlayers}
            />
            <Slider
              label={t("chunks.viewDistance")}
              value={viewDist}
              min={4}
              max={32}
              presets={[6, 8, 10, 12, 16]}
              onChange={setViewDist}
            />
            <Slider
              label={t("chunks.simDistance")}
              value={effectiveSim}
              min={4}
              max={Math.min(16, viewDist)}
              presets={[4, 6, 8, 10]}
              onChange={setSimDist}
            />
            <Slider
              label={t("chunks.worlds")}
              value={worlds}
              min={1}
              max={5}
              onChange={setWorlds}
            />
          </Panel>

          <Panel className="rounded-[28px] p-5 sm:p-7 flex flex-col justify-between gap-6 lg:col-span-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                  {t("chunks.visual")}
                </p>
                <div className="flex items-center gap-3 text-[12px] text-[var(--label-tertiary)]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#f5f5f7]" />
                    {t("chunks.simRadius")} ({simChunksPerPlayer})
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-white/25" />
                    {t("chunks.viewRadius")}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-center rounded-[22px] bg-black/55 p-5">
                <div
                  className="grid gap-[2px]"
                  style={{
                    gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
                    width: "min(240px, 100%)",
                    aspectRatio: "1 / 1",
                  }}
                >
                  {Array.from({ length: gridSize * gridSize }, (_, idx) => {
                    const row = Math.floor(idx / gridSize) - gridRadius;
                    const col = (idx % gridSize) - gridRadius;
                    const chebyshev = Math.max(Math.abs(row), Math.abs(col));
                    const isCenter = row === 0 && col === 0;
                    const isSim = chebyshev <= simGridRadius;
                    return (
                      <span
                        key={idx}
                        className={cn(
                          "rounded-[2px]",
                          isCenter
                            ? "bg-emerald-400"
                            : isSim
                              ? "bg-[#f5f5f7]/80"
                              : "bg-white/20"
                        )}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                  {t("chunks.configOutput")}
                </p>
                <CopyButton text={configSnippet} variant="secondary" size="sm" />
              </div>
              <pre className="rounded-[20px] bg-black/55 p-4 font-mono text-[13px] leading-relaxed text-[var(--label)]">
                {configSnippet}
              </pre>
            </div>
          </Panel>
        </div>
      </div>
    </ToolShell>
  );
}
