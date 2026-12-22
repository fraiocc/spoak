"use client";

import { useState, type FormEvent } from "react";
import { Download, ExternalLink, Loader2, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ToolShell } from "@/components/tools/ToolShell";
import { CopyButton } from "@/components/tools/CopyButton";
import { SkinCanvas } from "@/components/tools/SkinCanvas";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Panel } from "@/components/ui/Panel";
import { useToast } from "@/components/ui/Toast";
import { CategoryTabs, type TabOption } from "@/components/ui/CategoryTabs";
import { computeOfflineUuid } from "@/lib/offlineUuid";

interface PlayerProfileData {
  uuid: string;
  uuid_formatted: string;
  username: string;
  skin_url: string | null;
  cape_url: string | null;
  skin_model: string;
}

type SkinSide = "front" | "back";

const PRESETS = ["Notch", "jeb_", "Dinnerbone", "Technoblade"] as const;

export default function PlayerProfilePage() {
  const { t } = useTranslation();
  const toast = useToast();
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<PlayerProfileData | null>(null);
  const [side, setSide] = useState<SkinSide>("front");

  async function lookup(name: string) {
    const clean = name.trim();
    if (!clean) return;
    setUsername(clean);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/player/${encodeURIComponent(clean)}`);
      const data = (await res.json()) as PlayerProfileData & { error?: string };
      if (!res.ok) throw new Error(data.error || t("common.error"));
      setProfile(data);
    } catch (err) {
      const msg = (err as Error).message || t("common.error");
      setProfile(null);
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void lookup(username);
  }

  const headCommand = profile
    ? `/give @p minecraft:player_head[profile={name:"${profile.username}"}]`
    : "";
  const liveOfflineUuid = username.trim() ? computeOfflineUuid(username.trim()) : "";
  const profileOfflineUuid = profile ? computeOfflineUuid(profile.username) : "";

  const sideTabs: TabOption<SkinSide>[] = [
    { id: "front", label: t("playerprofile.front") },
    { id: "back", label: t("playerprofile.back") },
  ];

  return (
    <ToolShell toolKey="playerprofile">
      <div className="space-y-4">
        <Panel className="rounded-[28px] p-5 sm:p-7 space-y-4">
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
            <Input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t("playerprofile.placeholder")}
              icon={<Search className="h-4 w-4" />}
              className="font-mono"
            />
            <Button type="submit" variant="primary" size="lg" disabled={loading} className="shrink-0">
              <span className="inline-flex items-center gap-2">
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{loading ? t("playerprofile.searching") : t("playerprofile.lookup")}</span>
              </span>
            </Button>
          </form>

          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => void lookup(preset)}
                className="rounded-full bg-white/[0.06] px-3.5 py-1.5 font-mc text-[12px] text-[var(--label-secondary)] transition-colors hover:bg-white/[0.11] hover:text-[var(--label)] cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>

          {liveOfflineUuid && !profile && (
            <div className="flex flex-col gap-3 rounded-[22px] bg-black/45 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 space-y-0.5">
                <p className="text-[12px] font-medium text-[var(--label-tertiary)]">
                  {t("playerprofile.offlineCalc")}
                </p>
                <code className="block font-mono text-[13px] text-[var(--label)] break-all">
                  {liveOfflineUuid}
                </code>
              </div>
              <CopyButton text={liveOfflineUuid} variant="secondary" size="sm" className="shrink-0" />
            </div>
          )}
        </Panel>

        {error && (
          <Panel className="rounded-[24px] px-6 py-5 text-[14px] text-red-400">
            {error}
          </Panel>
        )}

        {profile && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Panel className="rounded-[28px] p-6 sm:p-8 flex flex-col items-center justify-between gap-5 lg:col-span-4">
              <CategoryTabs
                tabs={sideTabs}
                value={side}
                onChange={setSide}
                layoutId="skin-side-pill"
              />

              <div className="flex flex-col items-center gap-4">
                <div className="flex h-64 w-44 items-center justify-center rounded-[24px] bg-black/55 p-4">
                  <SkinCanvas
                    skinUrl={profile.skin_url}
                    capeUrl={profile.cape_url}
                    model={profile.skin_model}
                    mode="body"
                    side={side}
                    className="h-56 w-auto [image-rendering:pixelated]"
                  />
                </div>
                <div className="text-center space-y-1.5">
                  <h2 className="font-mc text-[22px] text-[var(--label)]">
                    {profile.username}
                  </h2>
                  <span className="inline-block rounded-full bg-white/[0.07] px-3 py-1 font-mono text-[12px] text-[var(--label-secondary)]">
                    {profile.skin_model}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-2.5 w-full">
                {profile.skin_url && (
                  <a
                    href={`/api/player/skin?url=${encodeURIComponent(profile.skin_url)}`}
                    download={`${profile.username}-skin.png`}
                    className="ui-button-primary inline-flex h-11 items-center gap-2 rounded-full px-5 text-[13px] font-semibold"
                  >
                    <Download className="h-4 w-4" />
                    <span>{t("playerprofile.downloadSkin")}</span>
                  </a>
                )}
                {profile.cape_url && (
                  <a
                    href={profile.cape_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ui-button inline-flex h-11 items-center gap-2 rounded-full px-5 text-[13px] font-semibold"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>{t("playerprofile.openCape")}</span>
                  </a>
                )}
              </div>
            </Panel>

            <Panel className="rounded-[28px] p-5 sm:p-7 space-y-5 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-[18px]">
                    <SkinCanvas
                      skinUrl={profile.skin_url}
                      model={profile.skin_model}
                      mode="head"
                      className="h-20 w-20 [image-rendering:pixelated]"
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="font-mc text-[22px] text-[var(--label)]">
                      {profile.username}
                    </p>
                    <p className="text-[13px] text-[var(--label-secondary)]">
                      {t("playerprofile.model")}:{" "}
                      <span className="font-mono text-[var(--label)]">{profile.skin_model}</span>
                    </p>
                  </div>
                </div>

                {profile.cape_url && (
                  <a
                    href={`/api/player/skin?url=${encodeURIComponent(profile.cape_url)}`}
                    download={`${profile.username}-cape.png`}
                    title={t("playerprofile.openCape")}
                    className="flex items-center gap-3 rounded-[20px] bg-black/50 px-3.5 py-2 transition-colors hover:bg-black/70"
                  >
                    <SkinCanvas
                      skinUrl={profile.skin_url}
                      capeUrl={profile.cape_url}
                      model={profile.skin_model}
                      mode="cape"
                      className="h-16 w-auto [image-rendering:pixelated]"
                    />
                    <span className="text-[12px] font-medium text-[var(--label-secondary)] pr-1">
                      {t("playerprofile.openCape")}
                    </span>
                  </a>
                )}
              </div>

              <div className="space-y-3">
                {[
                  { label: t("playerprofile.uuid"), value: profile.uuid_formatted },
                  { label: t("playerprofile.uuidTrimmed"), value: profile.uuid },
                  { label: t("playerprofile.offlineUuid"), value: profileOfflineUuid },
                  { label: t("playerprofile.headCommand"), value: headCommand },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex flex-col gap-3 rounded-[22px] bg-black/50 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-[12px] font-medium text-[var(--label-tertiary)]">
                        {row.label}
                      </p>
                      <code className="block font-mono text-[13px] text-[var(--label)] break-all">
                        {row.value}
                      </code>
                    </div>
                    <CopyButton text={row.value} variant="secondary" size="sm" className="shrink-0" />
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        )}
      </div>
    </ToolShell>
  );
}
