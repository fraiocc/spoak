"use client";

import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ToolShell } from "@/components/tools/ToolShell";
import { CopyButton } from "@/components/tools/CopyButton";
import { Panel } from "@/components/ui/Panel";
import { Textarea } from "@/components/ui/Input";
import { Toggle } from "@/components/ui/Toggle";
import { toSmallText } from "@/lib/smalltext";

const PRESETS = ["Survival", "SkyBlock", "Season 3", "Admin", "Play Spoak"] as const;

export default function SmallTextPage() {
  const { t } = useTranslation();
  const [input, setInput] = useState("Welcome to Spoak");
  const [capitalizeFirst, setCapitalizeFirst] = useState(false);

  const output = useMemo(
    () => toSmallText(input, capitalizeFirst),
    [input, capitalizeFirst]
  );

  return (
    <ToolShell
      toolKey="smalltext"
      action={<CopyButton text={output} variant="primary" size="lg" />}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Panel className="rounded-[28px] p-5 sm:p-7 space-y-4">
            <Textarea
              id="smalltext-in"
              rows={5}
              label={t("smalltext.input")}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("smalltext.placeholder")}
              className="text-[16px] resize-none"
            />

            <Toggle
              label={t("smalltext.capitalizeFirst")}
              checked={capitalizeFirst}
              onChange={setCapitalizeFirst}
            />
          </Panel>

          <Panel className="rounded-[28px] p-5 sm:p-7 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                  {t("smalltext.output")}
                </p>
                <CopyButton text={output} variant="secondary" size="sm" />
              </div>
              <div className="min-h-[148px] rounded-[22px] bg-black/50 p-4 text-[18px] leading-relaxed text-[var(--label)] whitespace-pre-wrap break-words">
                {output || "—"}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[12px] font-medium text-[var(--label-tertiary)]">
                {t("smalltext.minecraftPreview")}
              </p>
              <div className="rounded-[18px] bg-black/55 px-4 py-3 font-mc text-[16px] text-[var(--label)] break-words">
                {output || "—"}
              </div>
            </div>
          </Panel>
        </div>

        <Panel className="rounded-[28px] p-5 sm:p-6 flex flex-wrap items-center gap-2.5">
          <span className="text-[13px] font-medium text-[var(--label-secondary)] mr-1">
            {t("smalltext.presets")}
          </span>
          {PRESETS.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setInput(sample)}
              className="rounded-full bg-white/[0.06] px-4 py-1.5 text-[13px] text-[var(--label)] transition-colors hover:bg-white/[0.12] cursor-pointer"
            >
              {sample} · {toSmallText(sample, false)}
            </button>
          ))}
        </Panel>
      </div>
    </ToolShell>
  );
}
