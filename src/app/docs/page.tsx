"use client";

import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { config } from "@/lib/config";
import { IconRoute, IconCpu, IconWifi, IconServerJars, IconPlayerProfile, IconSeedMap } from "@/components/ui/Icons";
import { SectionCard } from "@/components/ui/Card";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] },
});

function Badge({ method }: { method: "GET" | "POST" }) {
  return (
    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-mono font-bold tracking-widest shadow-sm ${method === "GET" ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400" : "bg-blue-500/10 border border-blue-500/20 text-blue-400"
      }`}>
      {method}
    </span>
  );
}

function EndpointCard({
  method, path, summary, detail, params, response,
}: {
  method: "GET" | "POST";
  path: string;
  summary: string;
  detail: string;
  params?: { name: string; type: string; required: boolean; desc: string }[];
  response: string;
}) {
  return (
    <SectionCard
      header={
        <div className="flex items-center gap-3">
          <Badge method={method} />
          <code className="text-[13px] text-zinc-200 font-mono tracking-tight">{path}</code>
        </div>
      }
      bodyClassName="p-5 space-y-5"
    >
      <div>
        <p className="text-sm font-semibold text-white mb-1 tracking-tight">{summary}</p>
        <p className="text-[13px] text-zinc-400 font-light leading-relaxed">{detail}</p>
      </div>

      {params && params.length > 0 && (
        <div className="space-y-2.5 rounded-xl border border-white/5 bg-white/[0.015] p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-3">Parameters</p>
          {params.map((p) => (
            <div key={p.name} className="flex items-start gap-3 text-[13px] pb-2.5 border-b border-white/5 last:border-0 last:pb-0">
              <code className="text-primary font-mono shrink-0 w-24">{p.name}</code>
              <div className="flex-1 space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-zinc-500 font-mono text-[11px] bg-white/5 px-1.5 py-0.5 rounded">{p.type}</span>
                  {!p.required && <span className="text-zinc-600 text-[11px] italic">optional</span>}
                </div>
                <span className="text-zinc-400 font-light block">{p.desc}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-xl bg-[#09090b] border border-white/10 px-4 py-4 shadow-inner relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <p className="text-[12px] font-mono text-zinc-300 whitespace-pre-wrap leading-relaxed">{response}</p>
      </div>
    </SectionCard>
  );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2.5">
        <span className="text-primary">{icon}</span>
        <h2 className="text-base font-semibold text-white">{title}</h2>
      </div>
      {children}
    </div>
  );
}

export default function DocsPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen px-6 py-10 md:py-12 max-w-3xl mx-auto relative">

      <div className="pointer-events-none absolute inset-0 -z-10 flex justify-center">
        <div className="absolute top-0 h-[400px] w-[800px] rounded-[100%] bg-primary/[0.03] blur-[120px]" />
      </div>

      <motion.div {...fadeUp(0)}>
        <div className="mb-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            {t("docs.badge")}
          </span>
          <h1 className="text-2xl font-bold text-white">{t("docs.title")}</h1>
          <p className="mt-1 text-sm text-zinc-500">{t("docs.description")}</p>

          <div className="mt-4 flex items-center gap-2 rounded-full border border-glass-border glass-panel px-5 py-3 w-fit shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)]">
            <span className="text-xs text-zinc-500">{t("docs.baseUrl")}:</span>
            <code className="text-xs text-primary font-mono">{process.env.NEXT_PUBLIC_API_URL || config.apiUrl}</code>
          </div>
        </div>

        <div className="space-y-16">

          <motion.div {...fadeUp(0.1)}>
            <Section icon={<IconCpu className="h-5 w-5" />} title={t("docs.techStack")}>
              <p className="text-[15px] text-zinc-400 font-light leading-relaxed mb-6 max-w-3xl">{t("docs.techDesc")}</p>
              <div className="flex flex-wrap gap-2.5">
                {[
                  { name: "Rust", color: "border-orange-500/20 bg-orange-500/10 text-orange-400" },
                  { name: "Axum 0.7", color: "border-zinc-400/20 bg-zinc-400/10 text-zinc-300" },
                  { name: "Tokio 1", color: "border-primary/20 bg-primary/10 text-primary-light" },
                  { name: "Reqwest 0.12", color: "border-blue-500/20 bg-blue-500/10 text-blue-400" },
                  { name: "Serde 1", color: "border-purple-500/20 bg-purple-500/10 text-purple-400" },
                  { name: "Tower-HTTP 0.5", color: "border-cyan-500/20 bg-cyan-500/10 text-cyan-400" },
                  { name: "Moka 0.12", color: "border-yellow-500/20 bg-yellow-500/10 text-yellow-400" },
                  { name: "dotenvy 0.15", color: "border-teal-500/20 bg-teal-500/10 text-teal-400" },
                ].map((tech) => (
                  <span
                    key={tech.name}
                    className={`rounded-xl border px-4 py-2 text-[13px] font-medium transition-colors hover:bg-opacity-20 ${tech.color}`}
                  >
                    {tech.name}
                  </span>
                ))}
              </div>
            </Section>
          </motion.div>

          <motion.div {...fadeUp(0.2)}>
            <Section icon={<IconRoute className="h-5 w-5" />} title={t("docs.envTitle")}>
              <SectionCard bodyClassName="p-0 overflow-hidden rounded-2xl border border-glass-border glass-panel">
                <table className="w-full text-sm text-left">
                  <thead className="bg-white/[0.02] border-b border-white/5">
                    <tr>
                      <th className="px-5 py-3.5 font-medium text-zinc-400 w-1/4">Variable</th>
                      <th className="px-5 py-3.5 font-medium text-zinc-400 w-1/4">{t("docs.envDefault")}</th>
                      <th className="px-5 py-3.5 font-medium text-zinc-400">{t("docs.description_col")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    <tr className="hover:bg-white/[0.01] transition-colors">
                      <td className="px-5 py-4 font-mono text-primary text-[13px]">PORT</td>
                      <td className="px-5 py-4 font-mono text-zinc-400 text-[13px]">4000</td>
                      <td className="px-5 py-4 text-zinc-400 font-light text-[13px]">{t("docs.envPort")}</td>
                    </tr>
                  </tbody>
                </table>
              </SectionCard>
            </Section>
          </motion.div>

          <motion.div {...fadeUp(0.3)}>
            <Section icon={<IconServerJars className="h-5 w-5" />} title={t("docs.sections.serverjars")}>
              <div className="space-y-4">
                <EndpointCard
                  method="GET"
                  path="/api/serverjars/versions"
                  summary={t("docs.endpoints.versions.summary")}
                  detail={t("docs.endpoints.versions.detail")}
                  response={`{ "versions": ["1.21.4", "1.21.3", ...] }`}
                />
                <EndpointCard
                  method="GET"
                  path="/api/serverjars/paper/:version/builds"
                  summary={t("docs.endpoints.paperBuilds.summary")}
                  detail={t("docs.endpoints.paperBuilds.detail")}
                  params={[{ name: ":version", type: "string", required: true, desc: t("docs.paramVersion") }]}
                  response={`{ "builds": [{ "version": "1.21.4", "build": "232", "channel": "stable", "download_url": "..." }] }`}
                />
                <EndpointCard
                  method="GET"
                  path="/api/serverjars/paper/:version/latest"
                  summary={t("docs.endpoints.paperLatest.summary")}
                  detail={t("docs.endpoints.paperLatest.detail")}
                  params={[{ name: ":version", type: "string", required: true, desc: t("docs.paramVersion") }]}
                  response={`{ "version": "1.21.4", "build": "232", "channel": "stable", "download_url": "..." }`}
                />
                <EndpointCard
                  method="GET"
                  path="/api/serverjars/leaf/:version/builds"
                  summary={t("docs.endpoints.leafBuilds.summary")}
                  detail={t("docs.endpoints.leafBuilds.detail")}
                  params={[{ name: ":version", type: "string", required: true, desc: t("docs.paramVersion") }]}
                  response={`{ "builds": [{ "version": "1.21.4", "build": "525", "channel": "default", "download_url": "..." }] }`}
                />
              </div>
            </Section>
          </motion.div>

          <motion.div {...fadeUp(0.4)}>
            <Section icon={<IconWifi className="h-5 w-5" />} title={t("docs.sections.mcping")}>
              <EndpointCard
                method="GET"
                path="/api/mcping?host=&port="
                summary={t("docs.endpoints.mcping.summary")}
                detail={t("docs.endpoints.mcping.detail")}
                params={[
                  { name: "host", type: "string", required: true, desc: t("docs.paramHost") },
                  { name: "port", type: "u16", required: false, desc: t("docs.paramPort") },
                ]}
                response={`{
  "online": true,
  "host": "play.example.com",
  "port": 25565,
  "version": "Paper 1.21.4",
  "protocol": 769,
  "software": "Paper",
  "description": "A Minecraft Server",
  "players_online": 12,
  "players_max": 100,
  "players": ["Steve", "Alex"],
  "favicon": "data:image/png;base64,...",
  "latency_ms": 42
}`}
              />
            </Section>
          </motion.div>

          <motion.div {...fadeUp(0.5)}>
            <Section icon={<IconPlayerProfile className="h-5 w-5" />} title={t("docs.sections.player")}>
              <EndpointCard
                method="GET"
                path="/api/player/:username"
                summary={t("docs.endpoints.player.summary")}
                detail={t("docs.endpoints.player.detail")}
                params={[{ name: ":username", type: "string", required: true, desc: t("docs.paramUsername") }]}
                response={`{
  "uuid": "069a79f444e94726a5befca90e38aaf5",
  "uuid_formatted": "069a79f4-44e9-4726-a5be-fca90e38aaf5",
  "username": "Notch",
  "skin_url": "http://textures.minecraft.net/texture/...",
  "cape_url": null,
  "skin_model": "classic",
  "avatar_url": "https://crafatar.com/avatars/...",
  "body_url": "https://crafatar.com/renders/body/..."
}`}
              />
            </Section>
          </motion.div>

          <motion.div {...fadeUp(0.6)}>
            <Section icon={<IconSeedMap className="h-5 w-5" />} title={t("docs.sections.seedmap")}>
              <div className="space-y-4">
                <EndpointCard
                  method="GET"
                  path="/api/seedmap/versions"
                  summary={t("docs.endpoints.seedmapVersions.summary")}
                  detail={t("docs.endpoints.seedmapVersions.detail")}
                  response={`{ "versions": ["1.21", "1.20", "1.19", ...] }`}
                />
                <EndpointCard
                  method="GET"
                  path="/api/seedmap/tile?seed=&x=&z=&size=&version="
                  summary={t("docs.endpoints.seedmapTile.summary")}
                  detail={t("docs.endpoints.seedmapTile.detail")}
                  params={[
                    { name: "seed", type: "string", required: true, desc: t("docs.paramSeed") },
                    { name: "x", type: "i32", required: false, desc: t("docs.paramX") },
                    { name: "z", type: "i32", required: false, desc: t("docs.paramZ") },
                    { name: "size", type: "u32", required: false, desc: t("docs.paramSize") },
                    { name: "version", type: "string", required: false, desc: t("docs.paramVersion") },
                  ]}
                  response={`<binary> — size×size × 2 bytes (i16 LE per biome ID)`}
                />
                <EndpointCard
                  method="GET"
                  path="/api/seedmap/structures?seed=&x=&z=&radius=&version="
                  summary={t("docs.endpoints.seedmapStructures.summary")}
                  detail={t("docs.endpoints.seedmapStructures.detail")}
                  params={[
                    { name: "seed", type: "string", required: true, desc: t("docs.paramSeed") },
                    { name: "x", type: "i32", required: false, desc: t("docs.paramX") },
                    { name: "z", type: "i32", required: false, desc: t("docs.paramZ") },
                    { name: "radius", type: "i32", required: false, desc: t("docs.paramRadius") },
                    { name: "version", type: "string", required: false, desc: t("docs.paramVersion") },
                  ]}
                  response={`[
  { "kind": "village",  "label": "Village",  "color": "#4ade80", "x": 128,   "z": -256 },
  { "kind": "monument", "label": "Monument", "color": "#38bdf8", "x": 512,   "z": 768  },
  { "kind": "mansion",  "label": "Mansion",  "color": "#f87171", "x": -1024, "z": 320  }
]`}
                />
              </div>
            </Section>
          </motion.div>

        </div>
      </motion.div>
    </div>
  );
}
