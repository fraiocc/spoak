"use client";

import { useEffect, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ToolShell } from "@/components/tools/ToolShell";
import { CategoryTabs, type TabOption } from "@/components/ui/CategoryTabs";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

type Software = "paper" | "folia" | "purpur" | "leaf";

interface JarBuild {
  version: string;
  build: string;
  channel: string;
  download_url: string;
}

const SOFTWARE_TABS: TabOption<Software>[] = [
  {
    id: "paper",
    label: "Paper",
    icon: (
      // eslint-disable-next-line @next/next/no-img-element
      <img src="/paper.svg" alt="" className="h-4 w-4 object-contain" />
    ),
  },
  {
    id: "folia",
    label: "Folia",
    icon: (
      // eslint-disable-next-line @next/next/no-img-element
      <img src="/folia.png" alt="" className="h-4 w-4 object-contain" />
    ),
  },
  {
    id: "purpur",
    label: "Purpur",
    icon: (
      // eslint-disable-next-line @next/next/no-img-element
      <img src="/purpur.svg" alt="" className="h-4 w-4 object-contain" />
    ),
  },
  {
    id: "leaf",
    label: "Leaf",
    icon: (
      // eslint-disable-next-line @next/next/no-img-element
      <img src="/leaf.svg" alt="" className="h-4 w-4 object-contain" />
    ),
  },
];

const FALLBACK_VERSIONS = ["26.4.1", "26.4", "26.3", "1.21.11", "1.21.8", "1.21.4"];

export default function ServerJarsPage() {
  const { t } = useTranslation();
  const toast = useToast();
  const [software, setSoftware] = useState<Software>("paper");
  const [versions, setVersions] = useState<string[]>([]);
  const [version, setVersion] = useState<string>("");
  const [builds, setBuilds] = useState<JarBuild[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/serverjars/versions")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { versions?: string[] } | null) => {
        if (!active) return;
        const list = data?.versions?.length ? data.versions.slice(0, 20) : FALLBACK_VERSIONS;
        setVersions(list);
        setVersion(list[0]);
      })
      .catch(() => {
        if (!active) return;
        setVersions(FALLBACK_VERSIONS);
        setVersion(FALLBACK_VERSIONS[0]);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!version) return;
    let active = true;
    const controller = new AbortController();

    async function loadBuilds() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/serverjars/${software}/${encodeURIComponent(version)}/builds`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as { builds?: JarBuild[] };
        if (active) setBuilds(data.builds ?? []);
      } catch (err) {
        if (active && (err as Error).name !== "AbortError") {
          setBuilds([]);
          setError(t("common.error"));
          toast.error(t("common.error"));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadBuilds();
    return () => {
      active = false;
      controller.abort();
    };
  }, [software, version, t, toast]);

  const latest = builds[0] ?? null;

  return (
    <ToolShell
      toolKey="serverjars"
      action={
        latest ? (
          <a
            href={latest.download_url}
            className="ui-button-primary inline-flex h-12 items-center gap-2 rounded-full px-7 text-[14px] font-semibold"
          >
            <Download className="h-4 w-4" />
            <span>{t("serverjars.downloadLatest")}</span>
          </a>
        ) : undefined
      }
    >
      <div className="space-y-4">
        <div className="rounded-[28px] bg-[var(--surface)] p-5 sm:p-7 space-y-6">
          <div className="space-y-2.5">
            <p className="text-[13px] font-medium text-[var(--label-secondary)]">
              {t("serverjars.software")}
            </p>
            <CategoryTabs
              tabs={SOFTWARE_TABS}
              value={software}
              onChange={setSoftware}
              layoutId="jars-software-pill"
            />
          </div>

          <div className="space-y-2.5">
            <p className="text-[13px] font-medium text-[var(--label-secondary)]">
              {t("serverjars.version")}
            </p>
            <div className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
              {(versions.length > 0 ? versions : FALLBACK_VERSIONS).map((ver) => {
                const active = ver === version;
                return (
                  <button
                    key={ver}
                    type="button"
                    onClick={() => setVersion(ver)}
                    className={cn(
                      "shrink-0 rounded-full px-4 py-2 font-mono text-[13px] font-medium transition-colors cursor-pointer",
                      active
                        ? "bg-[#f5f5f7] text-black"
                        : "bg-white/[0.06] text-[var(--label-secondary)] hover:bg-white/[0.11] hover:text-[var(--label)]"
                    )}
                  >
                    {ver}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="rounded-[28px] bg-[var(--surface)] p-5 sm:p-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[18px] font-semibold text-[var(--label)]">
              {t("serverjars.builds")}
            </h2>
            {version && (
              <span className="font-mono text-[12px] text-[var(--label-tertiary)]">
                {software} · {version}
              </span>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2.5 py-16 text-[14px] text-[var(--label-secondary)]">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{t("common.loading")}</span>
            </div>
          ) : error ? (
            <div className="rounded-[20px] bg-white/[0.04] px-5 py-10 text-center text-[14px] text-[var(--label-secondary)]">
              {error}
            </div>
          ) : builds.length === 0 ? (
            <div className="rounded-[20px] bg-white/[0.04] px-5 py-10 text-center text-[14px] text-[var(--label-secondary)]">
              {t("serverjars.noBuilds", { software, version })}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {builds.slice(0, 30).map((item, idx) => (
                <a
                  key={item.build}
                  href={item.download_url}
                  className="ui-card group flex items-center justify-between gap-3 rounded-[22px] p-4"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[15px] font-semibold text-[var(--label)]">
                        {t("serverjars.buildLabel", { id: item.build })}
                      </span>
                      {idx === 0 && (
                        <span className="rounded-full bg-[#f5f5f7] px-2.5 py-0.5 text-[11px] font-semibold text-black">
                          {t("serverjars.latest")}
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-[12px] text-[var(--label-tertiary)]">
                      {item.version} · {item.channel}
                    </p>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-[var(--label)] transition-colors group-hover:bg-[#f5f5f7] group-hover:text-black">
                    <Download className="h-4 w-4" />
                  </span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </ToolShell>
  );
}
