"use client";

import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ToolShell } from "@/components/tools/ToolShell";
import { CopyButton } from "@/components/tools/CopyButton";
import { Panel } from "@/components/ui/Panel";
import { Textarea } from "@/components/ui/Input";
import { ColorPalette } from "@/components/ui/ColorPicker";
import { GradientPicker } from "@/components/ui/GradientPicker";
import { NAMED_COLORS, parseMiniMessage, toLegacyHex } from "@/lib/minimessage";

const DEFAULT_VALUE =
  "<gradient:#60a5fa:#f472b6><bold>SPOAK</bold></gradient> <gray>·</gray> <white>Welcome to the server</white>";

export default function MiniMessagePage() {
  const { t } = useTranslation();
  const [input, setInput] = useState(DEFAULT_VALUE);
  const [gradStart, setGradStart] = useState("#60a5fa");
  const [gradEnd, setGradEnd] = useState("#f472b6");

  const lines = useMemo(
    () => input.split("\n").map((line) => parseMiniMessage(line)),
    [input]
  );

  const legacyOutput = useMemo(
    () => lines.map((spans) => toLegacyHex(spans)).join("\n"),
    [lines]
  );

  function insertTag(tag: string) {
    setInput((prev) => `${prev}${tag}`);
  }

  function applyGradient() {
    setInput((prev) => `${prev}<gradient:${gradStart}:${gradEnd}>Spoak</gradient>`);
  }

  const styleTags = [
    { label: t("minimessage.bold"), tag: "<bold></bold>" },
    { label: t("minimessage.italic"), tag: "<italic></italic>" },
    { label: t("minimessage.underline"), tag: "<underlined></underlined>" },
    { label: t("minimessage.strike"), tag: "<strikethrough></strikethrough>" },
    { label: t("minimessage.reset"), tag: "<reset>" },
  ];

  return (
    <ToolShell
      toolKey="minimessage"
      action={<CopyButton text={input} variant="primary" size="lg" />}
    >
      <div className="space-y-4">
        <Panel className="rounded-[28px] p-5 sm:p-7 space-y-3">
          <p className="text-[13px] font-medium text-[var(--label-secondary)]">
            {t("minimessage.preview")}
          </p>
          <div className="rounded-[22px] bg-black/60 p-6 min-h-[104px] flex flex-col justify-center gap-1">
            {lines.map((spans, lineIdx) => (
              <div
                key={lineIdx}
                className="font-mc text-[18px] sm:text-[22px] leading-snug break-words"
              >
                {spans.length === 0 ? (
                  <span className="opacity-0">.</span>
                ) : (
                  spans.map((span, i) => {
                    const decoration = [
                      span.underline && "underline",
                      span.strikethrough && "line-through",
                    ]
                      .filter(Boolean)
                      .join(" ");
                    return (
                      <span
                        key={i}
                        style={{
                          color: span.color ?? "#f5f5f7",
                          fontWeight: span.bold ? 700 : 400,
                          fontStyle: span.italic ? "italic" : "normal",
                          textDecoration: decoration || undefined,
                        }}
                      >
                        {span.text}
                      </span>
                    );
                  })
                )}
              </div>
            ))}
          </div>
        </Panel>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Panel className="rounded-[28px] p-5 sm:p-7 space-y-5 lg:col-span-7">
            <Textarea
              id="mm-input"
              rows={4}
              label={t("minimessage.input")}
              headerRight={<CopyButton text={input} variant="secondary" size="sm" />}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="font-mono text-[13px] resize-y"
            />

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                  {t("minimessage.legacyOutput")}
                </p>
                <CopyButton text={legacyOutput} variant="secondary" size="sm" />
              </div>
              <pre className="overflow-x-auto rounded-[20px] bg-black/45 p-4 font-mono text-[12px] text-[var(--label-secondary)] whitespace-pre-wrap break-all">
                {legacyOutput || "—"}
              </pre>
            </div>
          </Panel>

          <Panel className="rounded-[28px] p-5 sm:p-7 space-y-6 lg:col-span-5">
            <GradientPicker
              label={t("minimessage.gradient")}
              start={gradStart}
              end={gradEnd}
              onStartChange={setGradStart}
              onEndChange={setGradEnd}
              actionLabel={t("minimessage.applyGradient")}
              onApply={applyGradient}
            />

            <div className="space-y-3">
              <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                {t("minimessage.styles")}
              </p>
              <div className="flex flex-wrap gap-2">
                {styleTags.map((item) => (
                  <button
                    key={item.tag}
                    type="button"
                    onClick={() => insertTag(item.tag)}
                    className="rounded-full bg-white/[0.06] px-3.5 py-1.5 text-[13px] font-medium text-[var(--label)] transition-colors hover:bg-white/[0.12] cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <ColorPalette
                colors={NAMED_COLORS}
                onSelect={(name) => insertTag(`<${name}>`)}
                className="pt-1"
              />
            </div>
          </Panel>
        </div>
      </div>
    </ToolShell>
  );
}
