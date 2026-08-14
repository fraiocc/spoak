"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { api, PlayerProfile } from "@/lib/api";
import { IconDownload } from "@/components/ui/Icons";
import { CopyButton } from "@/components/ui/CopyButton";
import { Button } from "@/components/ui/Button";
import { SectionCard, Card } from "@/components/ui/Card";

function InfoRow({ label, value, onCopy, copyLabel }: { label: string; value: string; onCopy?: () => void; copyLabel?: string }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-white/[0.04] last:border-0">
      <span className="text-xs text-zinc-400 shrink-0 w-28">{label}</span>
      <span className="text-sm text-white font-mono truncate flex-1 text-right">{value}</span>
      {onCopy && (
        <CopyButton onCopyAction={onCopy} className="ml-3 shrink-0 text-xs text-zinc-400 hover:text-white transition-colors">
          {copyLabel}
        </CopyButton>
      )}
    </div>
  );
}

function HeadCanvas({ skinUrl }: { skinUrl: string | null }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<import("@/lib/headRenderer").SkinHeadRenderer | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;
    let mounted = true;
    let renderer: import("@/lib/headRenderer").SkinHeadRenderer;

    import("@/lib/headRenderer")
      .then(({ SkinHeadRenderer }) => {
        if (!mounted || !containerRef.current) return;
        renderer = new SkinHeadRenderer(containerRef.current);
        rendererRef.current = renderer;
        setIsReady(true);
      })
      .catch((err) => {
        console.error("HeadCanvas load error:", err);
      });

    return () => {
      mounted = false;
      if (renderer) {
        renderer.dispose();
        rendererRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (isReady && skinUrl && rendererRef.current) {
      rendererRef.current.loadSkin(skinUrl);
    }
  }, [skinUrl, isReady]);

  return <div ref={containerRef} className="h-full w-full" />;
}

function BodyCanvas({ skinUrl, capeUrl, model }: { skinUrl: string | null; capeUrl: string | null; model: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<import("@/lib/skinRenderer").SkinRenderer | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;
    let mounted = true;
    let renderer: import("@/lib/skinRenderer").SkinRenderer;

    import("@/lib/skinRenderer")
      .then(({ SkinRenderer }) => {
        if (!mounted || !containerRef.current) return;
        renderer = new SkinRenderer(containerRef.current);
        rendererRef.current = renderer;
        setIsReady(true);
      })
      .catch((err) => {
        console.error("BodyCanvas load error:", err);
      });

    return () => {
      mounted = false;
      if (renderer) {
        renderer.dispose();
        rendererRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!isReady || !rendererRef.current || !skinUrl) return;
    const renderer = rendererRef.current;
    
    renderer.setModelType(model === "slim" ? "alex" : "steve");
    renderer.loadSkin(skinUrl);
    
    if (capeUrl) {
      renderer.loadCape(capeUrl);
    }
  }, [skinUrl, capeUrl, model, isReady]);

  return <div ref={containerRef} className="h-full w-full" />;
}

export default function PlayerProfilePage() {
  const { t } = useTranslation();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = input.trim();
    if (!name) return;
    setLoading(true); setError(null); setProfile(null);
    try {
      const data = await api.player(name);
      setProfile(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      setError(
        msg.includes("404") || msg.includes("not found")
          ? t("playerprofile.notFound", { name })
          : t("playerprofile.errorBackend")
      );
    } finally {
      setLoading(false);
    }
  };

  const copyInfo = (val: string) => {
    navigator.clipboard.writeText(val);
  };

  const handleDownload = async (url: string, filename: string) => {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(url, "_blank");
    }
  };

  return (
    <div className="min-h-screen px-6 py-10 md:py-12 max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>

        <div className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-400 mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
            {t("playerprofile.badge")}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{t("playerprofile.title")}</h1>
          <p className="mt-1 text-sm text-zinc-300">{t("playerprofile.description")}</p>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("playerprofile.placeholder")}
            maxLength={16}
            className="flex-1 rounded-2xl bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] px-5 py-3 text-sm text-white placeholder-zinc-500 outline-none transition-colors"
          />
          <Button
            variant="primary"
            type="submit"
            loading={loading}
            disabled={!input.trim()}
            className="rounded-2xl px-6"
          >
            {t("playerprofile.lookupBtn")}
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
          {profile && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              <div className="flex items-stretch gap-4 p-5 rounded-[2.5rem] bg-[#111115] shadow-xl">
                <div className="h-32 w-32 shrink-0 bg-[#09090c] rounded-2xl overflow-hidden">
                  <HeadCanvas skinUrl={profile.skin_url} />
                </div>
                <div className="flex-1 flex flex-col justify-center min-w-0">
                  <p className="text-xl font-bold text-white tracking-tight">{profile.username}</p>
                  <p className="text-xs text-zinc-400 font-mono mt-0.5 truncate">{profile.uuid_formatted}</p>
                  <div className="flex gap-2 mt-3 flex-wrap">
                    <span className="rounded-xl bg-white/[0.05] px-2.5 py-1 text-xs text-zinc-300 capitalize font-medium">
                      {profile.skin_model}
                    </span>
                    {profile.cape_url && (
                      <span className="rounded-xl bg-indigo-500/10 px-2.5 py-1 text-xs text-indigo-400 font-medium">
                        {t("playerprofile.hasCape")}
                      </span>
                    )}
                  </div>
                </div>
                <div className="h-32 w-24 shrink-0 bg-[#09090c] rounded-2xl overflow-hidden">
                  <BodyCanvas skinUrl={profile.skin_url} capeUrl={profile.cape_url} model={profile.skin_model} />
                </div>
              </div>

              <div className="rounded-[2.5rem] bg-[#111115] p-6 shadow-xl space-y-1">
                <InfoRow label={t("playerprofile.labelUsername")}  value={profile.username}       onCopy={() => copyInfo(profile.username)} copyLabel={t("common.copy")} />
                <InfoRow label={t("playerprofile.labelUuid")}      value={profile.uuid_formatted} onCopy={() => copyInfo(profile.uuid_formatted)} copyLabel={t("common.copy")} />
                <InfoRow label={t("playerprofile.labelUuidRaw")}   value={profile.uuid}           onCopy={() => copyInfo(profile.uuid)} copyLabel={t("common.copy")} />
                <InfoRow label={t("playerprofile.labelSkinModel")} value={profile.skin_model} />
                <InfoRow label={t("playerprofile.labelCape")}      value={profile.cape_url ? t("playerprofile.capeYes") : t("playerprofile.capeNone")} />
              </div>

              <div className={`grid gap-3 ${profile.skin_url && profile.cape_url ? "grid-cols-2" : "grid-cols-1"}`}>
                {profile.skin_url && (
                  <button
                    type="button"
                    onClick={() => handleDownload(profile.skin_url!, `${profile.username}_skin.png`)}
                    className="flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-white/[0.05] hover:bg-white/[0.1] active:scale-95 text-xs font-semibold text-zinc-200 hover:text-white transition-all shadow-sm"
                  >
                    <IconDownload className="h-4 w-4 text-indigo-400" />
                    <span>{t("playerprofile.downloadSkin")}</span>
                  </button>
                )}
                {profile.cape_url && (
                  <button
                    type="button"
                    onClick={() => handleDownload(profile.cape_url!, `${profile.username}_cape.png`)}
                    className="flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-white/[0.05] hover:bg-white/[0.1] active:scale-95 text-xs font-semibold text-zinc-200 hover:text-white transition-all shadow-sm"
                  >
                    <IconDownload className="h-4 w-4 text-indigo-400" />
                    <span>{t("playerprofile.downloadCape")}</span>
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
