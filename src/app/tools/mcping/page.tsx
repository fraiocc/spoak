"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ToolShell } from "@/components/tools/ToolShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Panel } from "@/components/ui/Panel";
import { useToast } from "@/components/ui/Toast";
import { BrandMark } from "@/components/ui/BrandMark";
import { renderMcText } from "@/lib/mcFormat";
import type { ServerStatus } from "@/app/api/_utils/mcping";
import { cn } from "@/lib/utils";

const PRESETS = ["mc.hypixel.net", "play.wynncraft.com", "play.cubecraft.net", "2b2t.org"] as const;

export default function McPingPage() {
  const { t } = useTranslation();
  const toast = useToast();
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<ServerStatus | null>(null);

  async function runPing(target: string) {
    const clean = target.trim();
    if (!clean) return;
    setAddress(clean);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/mcping?host=${encodeURIComponent(clean)}`);
      const data = (await res.json()) as ServerStatus & { error?: string };
      if (!res.ok) throw new Error(data.error || t("common.error"));
      setStatus(data);
      if (!data.online) {
        toast.info(t("mcping.offline"));
      }
    } catch (err) {
      const msg = (err as Error).message || t("common.error");
      setStatus(null);
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void runPing(address);
  }

  const motdLines = (status?.description || "").split("\n").slice(0, 2);

  return (
    <ToolShell toolKey="mcping">
      <div className="space-y-4">
        <Panel className="rounded-[28px] p-5 sm:p-7 space-y-4">
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
            <Input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={t("mcping.placeholder")}
              icon={<Search className="h-4 w-4" />}
              className="font-mono"
            />
            <Button type="submit" variant="primary" size="lg" disabled={loading} className="shrink-0">
              <span className="inline-flex items-center gap-2">
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{loading ? t("mcping.pinging") : t("mcping.ping")}</span>
              </span>
            </Button>
          </form>

          <div className="flex flex-wrap gap-2">
            {PRESETS.map((host) => (
              <button
                key={host}
                type="button"
                onClick={() => void runPing(host)}
                className="rounded-full bg-white/[0.06] px-3.5 py-1.5 font-mono text-[12px] text-[var(--label-secondary)] transition-colors hover:bg-white/[0.11] hover:text-[var(--label)] cursor-pointer"
              >
                {host}
              </button>
            ))}
          </div>
        </Panel>

        {error && (
          <Panel className="rounded-[24px] px-6 py-5 text-[14px] text-red-400">
            {error}
          </Panel>
        )}

        {status && (
          <div className="space-y-4">
            <Panel className="rounded-[28px] p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[18px] bg-black/50">
                    {status.favicon ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={status.favicon}
                        alt={status.host}
                        className="h-16 w-16 object-cover [image-rendering:pixelated]"
                      />
                    ) : (
                      <BrandMark className="h-9 w-9" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-mono text-[18px] sm:text-[22px] font-semibold text-[var(--label)] truncate">
                      {status.host}
                      {status.port !== 25565 ? `:${status.port}` : ""}
                    </h2>
                    <div className="mt-1 inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-3 py-1 text-[12px] font-medium">
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full",
                          status.online ? "bg-emerald-400" : "bg-red-400"
                        )}
                      />
                      <span className="text-[var(--label)]">
                        {status.online ? t("mcping.online") : t("mcping.offline")}
                      </span>
                    </div>
                  </div>
                </div>

                {status.online && (
                  <div className="flex items-center gap-3 rounded-full bg-white/[0.06] px-4 py-2 font-mono text-[13px]">
                    <span className="text-[var(--label)]">{status.latency_ms} ms</span>
                    <span className="inline-flex items-end gap-[2.5px] h-3.5" aria-hidden="true">
                      <span className="w-[2.5px] h-[5px] rounded-full bg-emerald-400" />
                      <span className="w-[2.5px] h-[8px] rounded-full bg-emerald-400" />
                      <span className="w-[2.5px] h-[11px] rounded-full bg-emerald-400" />
                      <span className="w-[2.5px] h-[14px] rounded-full bg-emerald-400" />
                    </span>
                  </div>
                )}
              </div>

              {status.online ? (
                <div className="rounded-[22px] bg-black/55 p-5 space-y-1">
                  <p className="mb-2 text-[12px] font-medium text-[var(--label-tertiary)]">
                    {t("mcping.motd")}
                  </p>
                  {motdLines.map((line, i) => (
                    <div key={i} className="font-mc text-[15px] sm:text-[16px] leading-snug break-words">
                      {renderMcText(line)}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[14px] text-[var(--label-secondary)]">
                  {t("mcping.offlineDesc", { host: status.host, port: status.port })}
                </p>
              )}
            </Panel>

            {status.online && (
              <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
                {[
                  {
                    label: t("mcping.players"),
                    value:
                      status.players_online !== null && status.players_max !== null
                        ? `${status.players_online.toLocaleString()} / ${status.players_max.toLocaleString()}`
                        : "—",
                  },
                  { label: t("mcping.latency"), value: `${status.latency_ms} ms` },
                  { label: t("mcping.version"), value: status.version || "—" },
                  {
                    label: t("mcping.software"),
                    value: status.software || (status.protocol ? `Proto ${status.protocol}` : "—"),
                  },
                ].map((stat) => (
                  <Panel key={stat.label} className="rounded-[24px] p-5 space-y-1.5">
                    <span className="text-[12px] font-medium text-[var(--label-tertiary)]">
                      {stat.label}
                    </span>
                    <p className="font-mono text-[17px] font-semibold text-[var(--label)] truncate">
                      {stat.value}
                    </p>
                  </Panel>
                ))}
              </div>
            )}

            {status.online && status.players.length > 0 && (
              <Panel className="rounded-[28px] p-5 sm:p-7 space-y-3">
                <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                  {t("mcping.playerList")}
                </p>
                <div className="flex flex-wrap gap-2">
                  {status.players.map((player) => (
                    <span
                      key={player}
                      className="rounded-full bg-white/[0.06] px-3.5 py-1.5 font-mono text-[13px] text-[var(--label)]"
                    >
                      {player}
                    </span>
                  ))}
                </div>
              </Panel>
            )}
          </div>
        )}
      </div>
    </ToolShell>
  );
}
