"use client";

import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ToolShell } from "@/components/tools/ToolShell";
import { CopyButton } from "@/components/tools/CopyButton";
import { Panel } from "@/components/ui/Panel";
import { Input } from "@/components/ui/Input";
import { Toggle } from "@/components/ui/Toggle";
import { ColorPalette } from "@/components/ui/ColorPicker";
import { CategoryTabs, type TabOption } from "@/components/ui/CategoryTabs";
import { BrandMark } from "@/components/ui/BrandMark";
import { MC_COLORS, renderMcText } from "@/lib/mcFormat";

type OutputFormat = "properties" | "ampersand";

const FORMAT_CODES = [
  { code: "l", label: "B" },
  { code: "o", label: "I" },
  { code: "n", label: "U" },
  { code: "m", label: "S" },
  { code: "r", label: "R" },
] as const;

function centerMotdLine(line: string, targetChars = 48): string {
  const plain = line.replace(/[&§](?:#[0-9a-fA-F]{6}|[0-9a-fklmnor])/gi, "");
  const pad = Math.max(0, Math.floor((targetChars - plain.length) / 2));
  return `${" ".repeat(pad)}${line}`;
}

export default function MotdBuilderPage() {
  const { t } = useTranslation();
  const [serverName, setServerName] = useState("play.spoak.dev");
  const [line1, setLine1] = useState("&f&lSPOAK &8| &7Java Survival Server");
  const [line2, setLine2] = useState("&a● &fSeason 3 live &8— &bJoin now");
  const [activeField, setActiveField] = useState<1 | 2>(1);
  const [centered, setCentered] = useState(false);
  const [format, setFormat] = useState<OutputFormat>("properties");

  const rendered1 = centered ? centerMotdLine(line1) : line1;
  const rendered2 = centered ? centerMotdLine(line2) : line2;

  const output = useMemo(() => {
    const joined = `${rendered1}\n${rendered2}`;
    if (format === "ampersand") return joined;
    return `motd=${joined.replace(/&([0-9a-fklmnor])/gi, "\\u00A7$1").replace(/\n/g, "\\n")}`;
  }, [rendered1, rendered2, format]);

  function insertCode(code: string) {
    const token = `&${code}`;
    if (activeField === 1) {
      setLine1((prev) => `${prev}${token}`);
    } else {
      setLine2((prev) => `${prev}${token}`);
    }
  }

  const formatTabs: TabOption<OutputFormat>[] = [
    { id: "properties", label: t("motd.formatLegacy") },
    { id: "ampersand", label: t("motd.formatAmp") },
  ];

  return (
    <ToolShell
      toolKey="motd"
      action={<CopyButton text={output} variant="primary" size="lg" />}
    >
      <div className="space-y-4">
        <Panel className="rounded-[28px] p-5 sm:p-7 space-y-3">
          <p className="text-[13px] font-medium text-[var(--label-secondary)]">
            {t("motd.preview")}
          </p>

          <div className="flex items-center gap-4 rounded-[22px] bg-black/60 p-4 sm:p-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[16px] bg-white/[0.06]">
              <BrandMark className="h-9 w-9" />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mc text-[15px] text-white truncate">
                  {serverName || "Minecraft Server"}
                </span>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="font-mc text-[13px] text-[var(--label-secondary)]">
                    <span className="text-white">128</span>/200
                  </span>
                  <span className="inline-flex items-end gap-[2.5px] h-3.5" aria-hidden="true">
                    <span className="w-[2.5px] h-[5px] rounded-full bg-emerald-400" />
                    <span className="w-[2.5px] h-[8px] rounded-full bg-emerald-400" />
                    <span className="w-[2.5px] h-[11px] rounded-full bg-emerald-400" />
                    <span className="w-[2.5px] h-[14px] rounded-full bg-emerald-400" />
                  </span>
                </div>
              </div>
              <div className="font-mc text-[15px] sm:text-[16px] leading-snug whitespace-pre overflow-x-auto no-scrollbar">
                {renderMcText(rendered1)}
              </div>
              <div className="font-mc text-[15px] sm:text-[16px] leading-snug whitespace-pre overflow-x-auto no-scrollbar">
                {renderMcText(rendered2)}
              </div>
            </div>
          </div>
        </Panel>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Panel className="rounded-[28px] p-5 sm:p-7 space-y-4 lg:col-span-7">
            <Input
              id="motd-name"
              label={t("motd.serverName")}
              value={serverName}
              onChange={(e) => setServerName(e.target.value)}
              className="font-mono"
            />

            <Input
              id="motd-line1"
              label={t("motd.line1")}
              value={line1}
              active={activeField === 1}
              onFocus={() => setActiveField(1)}
              onChange={(e) => setLine1(e.target.value)}
              className="font-mono"
            />

            <Input
              id="motd-line2"
              label={t("motd.line2")}
              value={line2}
              active={activeField === 2}
              onFocus={() => setActiveField(2)}
              onChange={(e) => setLine2(e.target.value)}
              className="font-mono"
            />

            <Toggle label={t("motd.center")} checked={centered} onChange={setCentered} />
          </Panel>

          <Panel className="rounded-[28px] p-5 sm:p-7 space-y-5 lg:col-span-5">
            <div className="space-y-3">
              <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                {t("motd.colors")}
              </p>

              <ColorPalette
                colors={MC_COLORS}
                prefix="&"
                onSelect={(code) => insertCode(code)}
              />

              <div className="flex flex-wrap gap-2 pt-1">
                {FORMAT_CODES.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => insertCode(item.code)}
                    className="rounded-full bg-white/[0.07] px-4 py-1.5 font-mono text-[13px] font-semibold text-[var(--label)] transition-colors hover:bg-white/[0.14] cursor-pointer"
                  >
                    &amp;{item.code} · {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-1">
              <CategoryTabs
                tabs={formatTabs}
                value={format}
                onChange={setFormat}
                layoutId="motd-format-pill"
              />
              <pre className="overflow-x-auto rounded-[20px] bg-black/50 p-4 font-mono text-[12px] text-[var(--label)] whitespace-pre-wrap break-all">
                {output}
              </pre>
            </div>
          </Panel>
        </div>
      </div>
    </ToolShell>
  );
}
