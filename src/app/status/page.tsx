"use client";

import { useState, useEffect, useCallback, startTransition } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { config } from "@/lib/config";
import { useApiStatus } from "@/components/providers/ApiStatusProvider";
import { SectionCard } from "@/components/ui/Card";

type Status = "checking" | "ok" | "error";

interface ServiceCheck {
  key: string;
  url: string;
  validate?: (data: unknown, res?: Response) => boolean;
}

const SERVICES: ServiceCheck[] = [
  {
    key: "health",
    url: "/health",
    validate: (d) => (d as { status?: string })?.status === "ok",
  },
  {
    key: "versions",
    url: "/serverjars/versions",
    validate: (d) => Array.isArray((d as { versions?: unknown[] })?.versions) && ((d as { versions?: unknown[] })?.versions?.length ?? 0) > 0,
  },
  {
    key: "paper",
    url: "/serverjars/paper/26.2/builds",
    validate: (d) => Array.isArray((d as { builds?: unknown[] })?.builds),
  },
  {
    key: "folia",
    url: "/serverjars/folia/26.2/builds",
    validate: (d) => Array.isArray((d as { builds?: unknown[] })?.builds),
  },
  {
    key: "purpur",
    url: "/serverjars/purpur/26.2/builds",
    validate: (d) => Array.isArray((d as { builds?: unknown[] })?.builds),
  },
  {
    key: "leaf",
    url: "/serverjars/leaf/26.2/builds",
    validate: (d) => Array.isArray((d as { builds?: unknown[] })?.builds),
  },
  {
    key: "mcping",
    url: "/mcping?host=mc.hypixel.net&port=25565",
    validate: (d) => typeof (d as { online?: unknown })?.online === "boolean",
  },
];

interface CheckResult {
  status: Status;
  latency: number | null;
  error?: string;
}

async function checkService(svc: ServiceCheck): Promise<CheckResult> {
  const start = Date.now();
  try {
    const res = await fetch(`${config.apiUrl}${svc.url}`, {
      signal: AbortSignal.timeout(8000),
    });
    const latency = Date.now() - start;
    if (!res.ok) return { status: "error", latency, error: `HTTP ${res.status}` };

    if (svc.validate) {
      let data: unknown = null;
      if ((res.headers.get("content-type") ?? "").includes("json")) {
        data = await res.json();
      }
      const ok = svc.validate(data, res);
      return { status: ok ? "ok" : "error", latency, error: ok ? undefined : "Beklenmeyen yanıt" };
    }
    return { status: "ok", latency };
  } catch (e) {
    return { status: "error", latency: Date.now() - start, error: (e as Error)?.message ?? "Zaman aşımı" };
  }
}

function StatusDot({ status }: { status: Status }) {
  return (
    <span
      className={`inline-block h-2.5 w-2.5 rounded-full shrink-0 ${status === "ok"
        ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.4)]"
        : status === "error"
          ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]"
          : "bg-zinc-600 animate-pulse"
        }`}
    />
  );
}

function LatencyBadge({ ms }: { ms: number | null }) {
  if (ms === null) return null;
  const color =
    ms < 300
      ? "text-emerald-400 bg-emerald-500/10"
      : ms < 800
        ? "text-amber-400 bg-amber-500/10"
        : "text-red-400 bg-red-500/10";

  return (
    <span className={`text-[11px] font-mono font-medium px-2 py-0.5 rounded-lg ${color}`}>
      {ms}ms
    </span>
  );
}

const STATUS_CACHE_KEY = "spoak_status_cache";
const STATUS_CACHE_TTL = 5 * 60 * 1000; // 5 dakika

export default function StatusPage() {
  const { t } = useTranslation();
  const { refresh: refreshHealth } = useApiStatus();
  const [results, setResults] = useState<Record<string, CheckResult>>({});
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const runChecks = useCallback(async (force = false) => {
    // If not forced, check localStorage cache first
    if (!force && typeof window !== "undefined") {
      try {
        const cachedStr = localStorage.getItem(STATUS_CACHE_KEY);
        if (cachedStr) {
          const cached = JSON.parse(cachedStr);
          if (cached && cached.timestamp && Date.now() - cached.timestamp < STATUS_CACHE_TTL) {
            setResults(cached.results);
            setLastChecked(new Date(cached.timestamp));
            return;
          }
        }
      } catch {
        // Continue to fresh check
      }
    }

    setIsRefreshing(true);
    const init: Record<string, CheckResult> = {};
    SERVICES.forEach((s) => {
      init[s.key] = { status: "checking", latency: null };
    });
    setResults(init);

    const entries = await Promise.all(
      SERVICES.map(async (svc) => [svc.key, await checkService(svc)] as const)
    );
    const freshResults = Object.fromEntries(entries);
    const now = new Date();
    setResults(freshResults);
    setLastChecked(now);
    setIsRefreshing(false);
    refreshHealth();

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(
          STATUS_CACHE_KEY,
          JSON.stringify({ timestamp: now.getTime(), results: freshResults })
        );
      } catch {
        // Storage quota or private mode
      }
    }
  }, [refreshHealth]);

  useEffect(() => {
    startTransition(() => {
      runChecks(false);
    });
    const interval = setInterval(() => {
      startTransition(() => {
        runChecks(true);
      });
    }, STATUS_CACHE_TTL);
    return () => clearInterval(interval);
  }, [runChecks]);

  const values = Object.values(results);
  const allOk = values.length > 0 && values.every((r) => r.status === "ok");
  const anyError = values.some((r) => r.status === "error");
  const overallStatus: Status =
    values.length === 0
      ? "checking"
      : anyError
        ? "error"
        : allOk
          ? "ok"
          : "checking";

  return (
    <div className="min-h-screen px-6 py-10 md:py-12 max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>

        <div className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-400 mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
            {t("status.badge")}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{t("status.title")}</h1>
          <p className="mt-1 text-sm text-zinc-400">{t("status.description")}</p>
        </div>

        <div
          className={`rounded-2xl px-6 py-4.5 mb-6 flex items-center gap-4 transition-colors border ${overallStatus === "ok"
            ? "bg-[#0e1612] border-emerald-500/20"
            : overallStatus === "error"
              ? "bg-[#180e10] border-red-500/20"
              : "bg-[#111115] border-white/[0.04]"
            }`}
        >
          <StatusDot status={overallStatus} />
          <div className="flex-1 min-w-0">
            <p
              className={`text-sm font-semibold ${overallStatus === "ok"
                ? "text-emerald-300"
                : overallStatus === "error"
                  ? "text-red-300"
                  : "text-zinc-300"
                }`}
            >
              {overallStatus === "ok"
                ? t("status.allOperational")
                : overallStatus === "error"
                  ? t("status.degraded")
                  : t("status.checking")}
            </p>
            {lastChecked && (
              <p className="text-xs text-zinc-500 mt-0.5">
                {t("status.lastChecked")} {lastChecked.toLocaleTimeString()}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2.5">
          {SERVICES.map((svc, i) => {
            const result = results[svc.key];
            return (
              <motion.div
                key={svc.key}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03, duration: 0.3 }}
              >
                <SectionCard bodyClassName="px-5 py-4">
                  <div className="flex items-center gap-4">
                    <StatusDot status={result?.status ?? "checking"} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white">
                        {t(`status.services.${svc.key}.label`)}
                      </p>
                      <p className="text-xs text-zinc-400 truncate mt-0.5">
                        {t(`status.services.${svc.key}.description`)}
                      </p>
                      {result?.error && (
                        <p className="text-xs text-red-400 mt-1 font-mono">{result.error}</p>
                      )}
                    </div>
                    <LatencyBadge ms={result?.latency ?? null} />
                  </div>
                </SectionCard>
              </motion.div>
            );
          })}
        </div>

        <p className="mt-8 text-center text-xs text-zinc-500">
          {t("status.autoRefresh")}
        </p>
      </motion.div>
    </div>
  );
}
