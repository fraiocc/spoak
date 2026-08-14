"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { config } from "@/lib/config";
import { IconCpu, IconWifi, IconServerJars, IconPlayerProfile, IconPlay, IconTerminal } from "@/components/ui/Icons";
import { CopyButton } from "@/components/ui/CopyButton";

interface Param {
  name: string;
  type: string;
  required: boolean;
  desc: string;
}

interface EndpointDef {
  id: string;
  category: "serverjars" | "mcping" | "player";
  method: "GET" | "POST";
  path: string;
  summary: string;
  detail: string;
  params?: Param[];
  response: string;
}

const ENDPOINTS: EndpointDef[] = [
  {
    id: "versions",
    category: "serverjars",
    method: "GET",
    path: "/api/serverjars/versions",
    summary: "Tüm Minecraft Sürümleri",
    detail: "Mojang manifestosundan kararlı release sürümlerini listeler (2 saat önbellekli).",
    response: JSON.stringify({
      versions: ["26.2", "26.1.2", "1.21.11", "1.21.4", "1.20.4", "..."]
    }, null, 2),
  },
  {
    id: "paper-builds",
    category: "serverjars",
    method: "GET",
    path: "/api/serverjars/paper/:version/builds",
    summary: "Paper Sürüm Build'leri",
    detail: "Belirtilen Minecraft sürümü için tüm Paper build'lerini getirir.",
    params: [
      { name: ":version", type: "string", required: true, desc: "Minecraft sürümü (örn: 26.2)" }
    ],
    response: JSON.stringify({
      builds: [
        { version: "26.2", build: "1", channel: "stable", download_url: "https://..." }
      ]
    }, null, 2),
  },
  {
    id: "paper-latest",
    category: "serverjars",
    method: "GET",
    path: "/api/serverjars/paper/:version/latest",
    summary: "En Son Paper Build'i",
    detail: "Belirtilen sürümün en güncel kararlı Paper build'ini ve indirme linkini döndürür.",
    params: [
      { name: ":version", type: "string", required: true, desc: "Minecraft sürümü (örn: 26.2)" }
    ],
    response: JSON.stringify({
      version: "26.2",
      build: "1",
      channel: "stable",
      download_url: "https://api.papermc.io/v2/projects/paper/versions/26.2/builds/1/downloads/paper-26.2-1.jar"
    }, null, 2),
  },
  {
    id: "folia-builds",
    category: "serverjars",
    method: "GET",
    path: "/api/serverjars/folia/:version/builds",
    summary: "Folia Sürüm Build'leri",
    detail: "PaperMC v3 API üzerinden Folia'nın çok iş parçacıklı sunucu build'lerini listeler.",
    params: [
      { name: ":version", type: "string", required: true, desc: "Minecraft sürümü (örn: 26.2)" }
    ],
    response: JSON.stringify({
      builds: [
        { version: "26.2", build: "1", channel: "alpha", download_url: "https://fill-data.papermc.io/..." }
      ]
    }, null, 2),
  },
  {
    id: "purpur-builds",
    category: "serverjars",
    method: "GET",
    path: "/api/serverjars/purpur/:version/builds",
    summary: "Purpur Sürüm Build'leri",
    detail: "Purpur API üzerinden tüm optimize Purpur build'lerini ve indirme linklerini getirir.",
    params: [
      { name: ":version", type: "string", required: true, desc: "Minecraft sürümü (örn: 26.2)" }
    ],
    response: JSON.stringify({
      builds: [
        { version: "26.2", build: "2380", channel: "stable", download_url: "https://api.purpurmc.org/..." }
      ]
    }, null, 2),
  },
  {
    id: "leaf-builds",
    category: "serverjars",
    method: "GET",
    path: "/api/serverjars/leaf/:version/builds",
    summary: "Leaf Sürüm Build'leri",
    detail: "LeafMC API üzerinden performans odaklı Leaf build'lerini listeler.",
    params: [
      { name: ":version", type: "string", required: true, desc: "Minecraft sürümü (örn: 26.2)" }
    ],
    response: JSON.stringify({
      builds: [
        { version: "26.2", build: "550", channel: "default", download_url: "https://..." }
      ]
    }, null, 2),
  },
  {
    id: "mcping",
    category: "mcping",
    method: "GET",
    path: "/api/mcping?host=&port=",
    summary: "Minecraft Server List Ping (SLP)",
    detail: "Node net.Socket TCP & SRV çözünürlüğü ile sunucunun anlık durum, MOTD, oyuncu ve gecikme verisini çeker.",
    params: [
      { name: "host", type: "string", required: true, desc: "Sunucu IP adresi veya domaini (örn: mc.hypixel.net)" },
      { name: "port", type: "number", required: false, desc: "Sunucu portu (varsayılan: 25565)" }
    ],
    response: JSON.stringify({
      online: true,
      host: "mc.hypixel.net",
      port: 25565,
      version: "Requires MC 1.8 / 26.2",
      protocol: 47,
      software: null,
      description: "§aHypixel Network §c[1.8/26.2]\n§6§lSUMMER EVENT",
      players_online: 33327,
      players_max: 200000,
      players: [],
      favicon: "data:image/png;base64,...",
      latency_ms: 42
    }, null, 2),
  },
  {
    id: "player",
    category: "player",
    method: "GET",
    path: "/api/player/:username",
    summary: "Minecraft Oyuncu Profili",
    detail: "Kullanıcı adından Mojang UUID, Crafatar render'ları, skin URL'si ve model türünü getirir.",
    params: [
      { name: ":username", type: "string", required: true, desc: "Oyuncunun Minecraft adı (örn: Notch)" }
    ],
    response: JSON.stringify({
      uuid: "069a79f444e94726a5befca90e38aaf5",
      uuid_formatted: "069a79f4-44e9-4726-a5be-fca90e38aaf5",
      username: "Notch",
      skin_url: "http://textures.minecraft.net/texture/...",
      cape_url: null,
      skin_model: "classic",
      avatar_url: "https://crafatar.com/avatars/069a79f444e94726a5befca90e38aaf5?size=128&overlay",
      body_url: "https://crafatar.com/renders/body/069a79f444e94726a5befca90e38aaf5?scale=10&overlay"
    }, null, 2),
  },
];

const CATEGORIES = [
  { id: "all", label: "Tümü", icon: <IconTerminal className="h-4 w-4" /> },
  { id: "serverjars", label: "Sunucu Jar'ları", icon: <IconServerJars className="h-4 w-4" /> },
  { id: "mcping", label: "Sunucu Ping", icon: <IconWifi className="h-4 w-4" /> },
  { id: "player", label: "Oyuncu Profili", icon: <IconPlayerProfile className="h-4 w-4" /> },
];

export default function DocsPage() {
  const { t } = useTranslation();
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [selectedEndpointId, setSelectedEndpointId] = useState<string>("versions");

  const filteredEndpoints =
    activeCategory === "all"
      ? ENDPOINTS
      : ENDPOINTS.filter((e) => e.category === activeCategory);

  const selectedEndpoint =
    ENDPOINTS.find((e) => e.id === selectedEndpointId) || filteredEndpoints[0] || ENDPOINTS[0];

  return (
    <div className="min-h-screen px-4 sm:px-6 py-8 md:py-10 max-w-6xl mx-auto space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-white/[0.04]"
      >
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-400 mb-2">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
            {t("docs.badge")}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{t("docs.title")}</h1>
          <p className="mt-1 text-sm text-zinc-300 max-w-xl">{t("docs.description")}</p>
        </div>

        <div className="flex items-center gap-2 rounded-2xl bg-white/[0.04] px-3.5 py-2 w-fit shrink-0">
          <span className="text-xs text-zinc-400 font-medium">{t("docs.baseUrl")}:</span>
          <code className="text-xs text-indigo-300 font-mono font-bold">{process.env.NEXT_PUBLIC_API_URL || config.apiUrl}</code>
        </div>
      </motion.div>

      <div className="rounded-2xl bg-[#111115] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <IconCpu className="h-4 w-4 text-indigo-400 shrink-0" />
          <span className="text-xs text-zinc-200 font-medium">{t("docs.techDesc")}</span>
        </div>
        <div className="flex flex-wrap gap-1.5 shrink-0">
          {[
            "Next.js 16 Route Handlers",
            "TypeScript",
            "Node TCP SLP",
            "Mojang & PaperMC APIs",
          ].map((tag) => (
            <span
              key={tag}
              className="rounded-xl bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-zinc-300"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => {
                setActiveCategory(cat.id);
                const first = cat.id === "all" ? ENDPOINTS[0] : ENDPOINTS.find((e) => e.category === cat.id);
                if (first) setSelectedEndpointId(first.id);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold transition-all shrink-0 ${
                isActive
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                  : "bg-white/[0.03] text-zinc-300 hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              {cat.icon}
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-2">
          {filteredEndpoints.map((ep) => {
            const isSelected = ep.id === selectedEndpoint.id;
            return (
              <button
                key={ep.id}
                onClick={() => setSelectedEndpointId(ep.id)}
                className={`w-full text-left p-3.5 rounded-2xl transition-all flex flex-col gap-1.5 ${
                  isSelected
                    ? "bg-[#181820] text-white shadow-md shadow-black/20"
                    : "bg-[#111115] hover:bg-[#15151a] text-zinc-100"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="bg-emerald-500/20 text-emerald-400 font-mono text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0">
                    {ep.method}
                  </span>
                  <span className="text-xs font-bold text-white truncate">
                    {ep.summary}
                  </span>
                </div>
                <code className="text-xs font-mono text-zinc-300 truncate block">
                  {ep.path}
                </code>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7 sticky top-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedEndpoint.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="rounded-3xl bg-[#111115] p-5 sm:p-6 space-y-5 shadow-xl shadow-black/30"
            >
              <div className="space-y-3 pb-4 border-b border-white/[0.06]">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="bg-emerald-500/20 text-emerald-400 font-mono text-xs font-bold px-2.5 py-1 rounded-xl">
                      {selectedEndpoint.method}
                    </span>
                    <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                      {selectedEndpoint.summary}
                    </h2>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 bg-[#0a0a0d] px-4 py-3 rounded-2xl border border-white/[0.04]">
                  <code className="text-xs sm:text-sm font-mono text-indigo-300 font-bold truncate">
                    {selectedEndpoint.path}
                  </code>
                  <CopyButton textToCopy={selectedEndpoint.path} />
                </div>

                <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed pt-1">
                  {selectedEndpoint.detail}
                </p>
              </div>

              {selectedEndpoint.params && selectedEndpoint.params.length > 0 && (
                <div className="space-y-2.5">
                  <span className="text-xs font-bold text-zinc-200 block">Parametreler</span>
                  <div className="rounded-2xl bg-white/[0.02] p-3.5 space-y-2">
                    {selectedEndpoint.params.map((p) => (
                      <div
                        key={p.name}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs pb-2 border-b border-white/[0.04] last:border-0 last:pb-0"
                      >
                        <div className="flex items-center gap-2">
                          <code className="text-indigo-300 font-mono font-bold">{p.name}</code>
                          <span className="text-zinc-400 font-mono text-[10px] bg-white/[0.06] px-1.5 py-0.5 rounded-lg">
                            {p.type}
                          </span>
                          {!p.required && <span className="text-zinc-400 text-[10px] italic">isteğe bağlı</span>}
                        </div>
                        <span className="text-zinc-300">{p.desc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                    <IconPlay className="h-3.5 w-3.5 text-indigo-400" />
                    Örnek JSON Yanıtı
                  </span>
                  <span className="text-[11px] font-mono text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-lg font-semibold">
                    200 OK
                  </span>
                </div>

                <div className="rounded-2xl bg-[#08080a] p-4 relative overflow-hidden group">
                  <div className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <CopyButton textToCopy={selectedEndpoint.response} />
                  </div>
                  <pre className="text-xs font-mono text-zinc-200 overflow-x-auto leading-relaxed max-h-72 scrollbar-none">
                    {selectedEndpoint.response}
                  </pre>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
