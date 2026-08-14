"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { api, JarVersion } from "@/lib/api";
import Select from "@/components/ui/Select";
import { IconDownload, IconSpinner } from "@/components/ui/Icons";
import { Button } from "@/components/ui/Button";
import { SectionCard } from "@/components/ui/Card";

import Image from "next/image";

const SERVER_TYPES = [
  { id: "Paper", name: "Paper", icon: "/paper.svg" },
  { id: "Purpur", name: "Purpur", icon: "/purpur.svg" },
  { id: "Folia", name: "Folia", icon: "/folia.png" },
  { id: "Leaf", name: "Leaf", icon: "/leaf.svg" },
] as const;

type ServerType = (typeof SERVER_TYPES)[number]["id"];

type ChannelFilter = "all" | "stable" | "beta";

const INITIAL_VISIBLE = 10;

function ChannelBadge({ channel }: { channel: string }) {
  const isStable = channel.toLowerCase() === "default" || channel.toLowerCase() === "stable" || channel.toLowerCase() === "release";
  const isBeta = channel.toLowerCase() === "beta" || channel.toLowerCase() === "alpha" || channel.toLowerCase() === "experimental";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-wide ${
        isStable
          ? "bg-emerald-500/10 text-emerald-400"
          : isBeta
          ? "bg-blue-500/10 text-blue-400"
          : "bg-amber-500/10 text-amber-400"
      }`}
    >
      <span
        className={`h-1 w-1 rounded-full ${
          isStable ? "bg-emerald-400" : isBeta ? "bg-blue-400" : "bg-amber-400"
        }`}
      />
      {channel}
    </span>
  );
}

export default function ServerJarsPage() {
  const { t } = useTranslation();
  const [serverType, setServerType] = useState<ServerType>("Paper");
  const [versions, setVersions] = useState<string[]>([]);
  const [selectedVersion, setSelectedVersion] = useState("");
  const [channelFilter, setChannelFilter] = useState<ChannelFilter>("all");
  const [builds, setBuilds] = useState<JarVersion[]>([]);
  const [loadingVersions, setLoadingVersions] = useState(false);
  const [loadingBuilds, setLoadingBuilds] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  const fetchVersions = useCallback(async () => {
    setLoadingVersions(true);
    setError(null);
    setVersions([]);
    setBuilds([]);
    setSelectedVersion("");
    setExpanded(false);
    try {
      const data = await api.versions();
      setVersions(data.versions);
      if (data.versions.length > 0) setSelectedVersion(data.versions[0]);
    } catch {
      setError(t("serverjars.errorVersions"));
    } finally {
      setLoadingVersions(false);
    }
  }, [t]);

  const fetchBuilds = useCallback(async (type: ServerType, version: string) => {
    if (!version) return;
    setLoadingBuilds(true);
    setError(null);
    setBuilds([]);
    setExpanded(false);
    try {
      let data: { builds: JarVersion[] };
      switch (type) {
        case "Paper": data = await api.paper.builds(version); break;
        case "Purpur": data = await api.purpur.builds(version); break;
        case "Folia": data = await api.folia.builds(version); break;
        case "Leaf": data = await api.leaf.builds(version); break;
        default: throw new Error("Unknown type");
      }
      setBuilds(data.builds);
    } catch {
      setError(t("serverjars.errorBuilds"));
    } finally {
      setLoadingBuilds(false);
    }
  }, [t]);

  useEffect(() => {
    fetchVersions();
  }, [fetchVersions]);

  useEffect(() => {
    setBuilds([]);
    setExpanded(false);
  }, [serverType]);

  useEffect(() => {
    if (selectedVersion) {
      fetchBuilds(serverType, selectedVersion);
    }
  }, [selectedVersion, serverType, fetchBuilds]);

  const filteredBuilds = useMemo(() => {
    if (channelFilter === "all") return builds;
    return builds.filter((b) => {
      const ch = (b.channel || "").toLowerCase();
      if (channelFilter === "stable") {
        return ch === "default" || ch === "stable" || ch === "release";
      }
      if (channelFilter === "beta") {
        return ch === "beta" || ch === "alpha" || ch === "experimental";
      }
      return true;
    });
  }, [builds, channelFilter]);

  const visibleBuilds = expanded ? filteredBuilds : filteredBuilds.slice(0, INITIAL_VISIBLE);
  const hasMore = filteredBuilds.length > INITIAL_VISIBLE;

  return (
    <div className="min-h-screen px-6 py-10 md:py-12 max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        
        <div className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-400 mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
            {t("serverjars.badge") || "Server Jars"}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{t("serverjars.title")}</h1>
          <p className="mt-1 text-sm text-zinc-400">{t("serverjars.description")}</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-6">
          {SERVER_TYPES.map((type) => (
            <button
              key={type.id}
              type="button"
              onClick={() => setServerType(type.id)}
              className={`flex items-center justify-center gap-2.5 rounded-2xl px-4 py-3.5 text-sm font-medium transition-all ${
                serverType === type.id
                  ? "bg-indigo-600 text-white font-semibold shadow-md shadow-indigo-600/20"
                  : "bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 hover:text-white"
              }`}
            >
              <div className="relative h-5 w-5 shrink-0 flex items-center justify-center">
                <Image
                  src={type.icon}
                  alt={type.name}
                  width={20}
                  height={20}
                  className="object-contain max-h-5 max-w-5"
                />
              </div>
              <span>{type.name}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-2">
              {t("serverjars.versionLabel") || "Minecraft Sürümü"}
            </label>
            {loadingVersions ? (
              <div className="flex items-center gap-2 text-sm text-zinc-400 py-2.5">
                <IconSpinner />
                <span>{t("serverjars.loadingVersions")}</span>
              </div>
            ) : (
              <Select
                value={selectedVersion}
                onChange={setSelectedVersion}
                options={versions.map((v) => ({ value: v, label: v }))}
                disabled={versions.length === 0}
                placeholder={t("serverjars.loadingVersions")}
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-2">
              {t("serverjars.channelLabel") || "Kanal"}
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-white/[0.03]">
              {[
                { id: "all", label: t("serverjars.allChannels") || "Tümü" },
                { id: "stable", label: "Release" },
                { id: "beta", label: "Beta" },
              ].map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setChannelFilter(ch.id as ChannelFilter)}
                  className={`py-2 px-2 rounded-xl text-xs font-medium transition-colors text-center truncate ${
                    channelFilter === ch.id
                      ? "bg-indigo-600 text-white font-semibold shadow-sm"
                      : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
                  }`}
                >
                  {ch.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-5 rounded-2xl bg-red-500/10 px-5 py-3.5 text-sm text-red-400 font-medium"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <SectionCard
          header={
            <>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-zinc-300">
                  {loadingBuilds
                    ? t("serverjars.loadingBuilds")
                    : `${filteredBuilds.length} ${filteredBuilds.length !== 1 ? t("serverjars.buildsPlural") : t("serverjars.builds")}`}
                </span>
                {channelFilter !== "all" && (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/[0.06] text-zinc-400 font-mono">
                    {channelFilter}
                  </span>
                )}
              </div>
              {selectedVersion && (
                <span className="text-xs text-zinc-500 font-mono">
                  {serverType} {selectedVersion}
                </span>
              )}
            </>
          }
          bodyClassName="p-0"
        >
          {loadingBuilds ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-zinc-400">
              <IconSpinner />
              <span>{t("serverjars.loadingBuilds")}</span>
            </div>
          ) : filteredBuilds.length === 0 && !error ? (
            <div className="py-12 text-center text-sm text-zinc-500">
              {t("serverjars.noBuilds")}
            </div>
          ) : (
            <div className="relative">
              <ul className="divide-y divide-white/[0.04]">
                {visibleBuilds.map((build, i) => (
                  <motion.li
                    key={`${build.version}-${build.build}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: Math.min(i, 9) * 0.025 }}
                    className="flex items-center justify-between px-6 py-4 hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-mono text-white font-medium">
                        Build #{build.build}
                      </span>
                      <ChannelBadge channel={build.channel} />
                    </div>
                    <a
                      href={build.download_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.05] hover:bg-indigo-600 hover:text-white px-3.5 py-1.5 text-xs font-semibold text-zinc-300 transition-colors"
                    >
                      <IconDownload className="h-3.5 w-3.5" />
                      <span>{t("common.download")}</span>
                    </a>
                  </motion.li>
                ))}
              </ul>

              {hasMore && !expanded && (
                <div className="absolute bottom-0 left-0 right-0 flex flex-col items-center justify-end pb-4 pt-16 bg-gradient-to-t from-[#111115] to-transparent">
                  <Button variant="secondary" onClick={() => setExpanded(true)} className="rounded-2xl text-xs px-5 py-2.5">
                    {t("serverjars.seeAll", { count: filteredBuilds.length })}
                    <svg className="h-3.5 w-3.5 ml-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </Button>
                </div>
              )}
            </div>
          )}
        </SectionCard>

        {expanded && hasMore && (
          <Button
            variant="secondary"
            onClick={() => {
              setExpanded(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="mt-3 w-full rounded-2xl"
          >
            {t("serverjars.showLess")}
          </Button>
        )}
      </motion.div>
    </div>
  );
}
