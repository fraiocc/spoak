"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { api, ServerStatus } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { SectionCard } from "@/components/ui/Card";
import { MotdText } from "@/components/mcping/MotdText";

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl bg-white/[0.03] px-5 py-4">
      <p className="text-xs text-zinc-400 mb-1">{label}</p>
      <p className="text-sm font-semibold text-white truncate">{value}</p>
    </div>
  );
}

export default function McPingPage() {
  const { t } = useTranslation();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ServerStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const raw = input.trim();
    if (!raw) return;
    const lastColon = raw.lastIndexOf(":");
    let host = raw;
    let port: number | undefined;
    if (lastColon > 0 && lastColon < raw.length - 1) {
      const maybePort = parseInt(raw.slice(lastColon + 1), 10);
      if (!isNaN(maybePort)) { host = raw.slice(0, lastColon); port = maybePort; }
    }
    setLoading(true); setError(null); setResult(null);
    try {
      const data = await api.mcping(host, port);
      setResult(data);
    } catch (err) { 
      const message = err instanceof Error ? err.message : t("mcping.errorBackend");
      setError(message);
    }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen px-6 py-10 md:py-12 max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-400 mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
            {t("mcping.badge")}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{t("mcping.title")}</h1>
          <p className="mt-1 text-sm text-zinc-400">{t("mcping.description")}</p>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("mcping.placeholder")}
            className="flex-1 rounded-2xl bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] px-5 py-3 text-sm text-white placeholder-zinc-500 outline-none transition-colors"
          />
          <Button
            variant="primary"
            type="submit"
            loading={loading}
            disabled={!input.trim()}
            className="rounded-2xl px-6"
          >
            {t("mcping.pingBtn")}
          </Button>
        </form>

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

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-3"
            >
              <div className={`flex items-center gap-4 rounded-3xl p-6 transition-colors ${
                result.online ? "bg-white/[0.04]" : "bg-red-500/10"
              }`}>
                <span className={`h-3 w-3 rounded-full shrink-0 ${result.online ? "bg-emerald-400" : "bg-red-400"}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-base font-semibold text-white truncate">{result.online ? t("mcping.online") : t("mcping.offline")}</p>
                  <p className="text-xs text-zinc-400 font-mono mt-0.5">{result.host}:{result.port}</p>
                </div>
                {result.online && (
                  <span className="text-xs text-zinc-300 font-mono bg-white/[0.04] px-2.5 py-1 rounded-lg">
                    {result.latency_ms}ms
                  </span>
                )}
              </div>

              {result.online && (
                <>
                  {(result.favicon || result.description) && (
                    <SectionCard bodyClassName="p-5">
                      <div className="flex items-start gap-4 relative">
                        {result.favicon && (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={result.favicon}
                            alt="Server icon"
                            className="h-14 w-14 rounded-2xl shrink-0 bg-black/40"
                            style={{ imageRendering: "pixelated" }}
                          />
                        )}
                        {result.description && (
                          <div className="flex-1 pr-8 min-w-0">
                            <MotdText 
                              text={result.description} 
                              className="text-xs sm:text-sm font-mono whitespace-pre-wrap leading-relaxed" 
                            />
                          </div>
                        )}
                        {result.description && (
                          <div className="absolute top-0 right-0">
                            <CopyButton 
                              textToCopy={result.description.replace(/(§x(?:§[0-9a-fA-F]){6}|[§&]#[0-9a-fA-F]{6}|§[0-9a-fk-orxA-FK-ORX])/g, '')} 
                              className="rounded-xl bg-white/[0.04] hover:bg-white/[0.08] p-2 text-zinc-400 hover:text-white transition-colors"
                              title="Copy MOTD"
                            />
                          </div>
                        )}
                      </div>
                    </SectionCard>
                  )}

                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {result.players_online !== null && (
                      <StatCard label={t("mcping.players")} value={`${result.players_online} / ${result.players_max}`} />
                    )}
                    {result.version && <StatCard label={t("mcping.version")} value={result.version} />}
                    {result.software && <StatCard label={t("mcping.software")} value={result.software} />}
                    {result.protocol !== null && <StatCard label={t("mcping.protocol")} value={result.protocol!} />}
                    <StatCard label={t("mcping.latency")} value={`${result.latency_ms}ms`} />
                  </div>

                  {result.players.length > 0 && (
                    <SectionCard bodyClassName="p-5">
                      <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">
                        {t("mcping.onlinePlayers")}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {result.players.map((name) => (
                          <span key={name} className="rounded-xl bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-300">
                            {name}
                          </span>
                        ))}
                      </div>
                    </SectionCard>
                  )}
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
