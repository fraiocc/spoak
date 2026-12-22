"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ToolShell } from "@/components/tools/ToolShell";
import { CopyButton } from "@/components/tools/CopyButton";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Panel } from "@/components/ui/Panel";
import { ColorPicker } from "@/components/ui/ColorPicker";
import { CategoryTabs, type TabOption } from "@/components/ui/CategoryTabs";
import { cn } from "@/lib/utils";

type DisplayMode = "tellraw" | "title" | "subtitle" | "actionbar";
type SyntaxMode = "snbt" | "json";
type ClickAction = "none" | "open_url" | "run_command" | "suggest_command" | "copy_to_clipboard";

interface Segment {
  id: number;
  text: string;
  color: string;
  bold: boolean;
  italic: boolean;
  underlined: boolean;
  clickAction: ClickAction;
  clickValue: string;
  hoverText: string;
}

function escapeSnbt(str: string): string {
  return str.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function segmentToSnbt(seg: Segment): string {
  const fields = [`text:"${escapeSnbt(seg.text)}"`];
  if (seg.color) fields.push(`color:"${seg.color}"`);
  if (seg.bold) fields.push("bold:true");
  if (seg.italic) fields.push("italic:true");
  if (seg.underlined) fields.push("underlined:true");

  if (seg.clickAction !== "none" && seg.clickValue.trim()) {
    const val = escapeSnbt(seg.clickValue.trim());
    if (seg.clickAction === "open_url") {
      fields.push(`click_event:{action:"open_url",url:"${val}"}`);
    } else if (seg.clickAction === "run_command") {
      fields.push(`click_event:{action:"run_command",command:"${val}"}`);
    } else if (seg.clickAction === "suggest_command") {
      fields.push(`click_event:{action:"suggest_command",command:"${val}"}`);
    } else if (seg.clickAction === "copy_to_clipboard") {
      fields.push(`click_event:{action:"copy_to_clipboard",value:"${val}"}`);
    }
  }

  if (seg.hoverText.trim()) {
    fields.push(`hover_event:{action:"show_text",value:"${escapeSnbt(seg.hoverText.trim())}"}`);
  }

  return `{${fields.join(",")}}`;
}

function segmentToJson(seg: Segment): Record<string, unknown> {
  const obj: Record<string, unknown> = { text: seg.text, color: seg.color };
  if (seg.bold) obj.bold = true;
  if (seg.italic) obj.italic = true;
  if (seg.underlined) obj.underlined = true;
  if (seg.clickAction !== "none" && seg.clickValue.trim()) {
    obj.clickEvent = { action: seg.clickAction, value: seg.clickValue.trim() };
  }
  if (seg.hoverText.trim()) {
    obj.hoverEvent = { action: "show_text", contents: seg.hoverText.trim() };
  }
  return obj;
}

export default function TellrawPage() {
  const { t } = useTranslation();
  const [mode, setMode] = useState<DisplayMode>("tellraw");
  const [syntax, setSyntax] = useState<SyntaxMode>("snbt");
  const [target, setTarget] = useState("@a");
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [segments, setSegments] = useState<Segment[]>([
    {
      id: 1,
      text: "[SPOAK] ",
      color: "#60a5fa",
      bold: true,
      italic: false,
      underlined: false,
      clickAction: "none",
      clickValue: "",
      hoverText: "",
    },
    {
      id: 2,
      text: "Click here to join Discord!",
      color: "#f5f5f7",
      bold: false,
      italic: false,
      underlined: true,
      clickAction: "open_url",
      clickValue: "https://fraio.cc/discord",
      hoverText: "Open Discord invite",
    },
  ]);
  const [selectedId, setSelectedId] = useState<number>(1);

  const selected = segments.find((s) => s.id === selectedId) ?? segments[0];

  function updateSelected(patch: Partial<Segment>) {
    if (!selected) return;
    setSegments((prev) =>
      prev.map((seg) => (seg.id === selected.id ? { ...seg, ...patch } : seg))
    );
  }

  function addSegment() {
    const nextId = Math.max(0, ...segments.map((s) => s.id)) + 1;
    const created: Segment = {
      id: nextId,
      text: " New text",
      color: "#f5f5f7",
      bold: false,
      italic: false,
      underlined: false,
      clickAction: "none",
      clickValue: "",
      hoverText: "",
    };
    setSegments((prev) => [...prev, created]);
    setSelectedId(nextId);
  }

  function removeSegment(id: number) {
    if (segments.length <= 1) return;
    const next = segments.filter((s) => s.id !== id);
    setSegments(next);
    if (selectedId === id) setSelectedId(next[0].id);
  }

  const command = useMemo(() => {
    const p = target.trim() || "@a";
    const prefix = mode === "tellraw" ? `/tellraw ${p}` : `/title ${p} ${mode}`;
    if (syntax === "snbt") {
      const payload =
        segments.length === 1
          ? segmentToSnbt(segments[0])
          : `[${segments.map(segmentToSnbt).join(",")}]`;
      return `${prefix} ${payload}`;
    }
    const payload =
      segments.length === 1
        ? JSON.stringify(segmentToJson(segments[0]))
        : JSON.stringify(segments.map(segmentToJson));
    return `${prefix} ${payload}`;
  }, [mode, syntax, target, segments]);

  const modeTabs: TabOption<DisplayMode>[] = [
    { id: "tellraw", label: "/tellraw" },
    { id: "title", label: "title" },
    { id: "subtitle", label: "subtitle" },
    { id: "actionbar", label: "actionbar" },
  ];

  const syntaxTabs: TabOption<SyntaxMode>[] = [
    { id: "snbt", label: "1.21.5+ / 26.x" },
    { id: "json", label: "JSON (Legacy)" },
  ];

  const clickActions: { id: ClickAction; label: string }[] = [
    { id: "none", label: t("tellraw.none") },
    { id: "open_url", label: t("tellraw.openUrl") },
    { id: "run_command", label: t("tellraw.runCmd") },
    { id: "suggest_command", label: t("tellraw.suggestCmd") },
    { id: "copy_to_clipboard", label: t("tellraw.copyClip") },
  ];

  const hoveredSeg = segments.find((s) => s.id === hoveredId && s.hoverText.trim());

  return (
    <ToolShell
      toolKey="tellraw"
      action={<CopyButton text={command} variant="primary" size="lg" />}
    >
      <div className="space-y-4">
        <Panel className="rounded-[28px] p-5 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[13px] font-medium text-[var(--label-secondary)]">
              {t("tellraw.preview")}
            </p>
            <CategoryTabs
              tabs={modeTabs}
              value={mode}
              onChange={setMode}
              layoutId="tellraw-mode-pill"
            />
          </div>

          <div className="relative flex min-h-[120px] flex-col items-center justify-center rounded-[22px] bg-black/60 p-6">
            {hoveredSeg && (
              <div className="pointer-events-none absolute top-3 left-1/2 z-10 -translate-x-1/2 rounded-[10px] bg-[#100010] px-3 py-1.5 ring-2 ring-[#2a0068] font-mc text-[13px] text-white whitespace-nowrap shadow-lg">
                {hoveredSeg.hoverText}
              </div>
            )}

            <div
              className={cn(
                "font-mc leading-snug break-words w-full",
                mode === "title" && "text-center text-3xl sm:text-4xl",
                mode === "subtitle" && "text-center text-xl sm:text-2xl",
                mode === "actionbar" && "text-center text-base",
                mode === "tellraw" && "text-left text-base sm:text-lg"
              )}
            >
              {segments.map((seg) => (
                <span
                  key={seg.id}
                  onMouseEnter={() => setHoveredId(seg.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => setSelectedId(seg.id)}
                  style={{
                    color: seg.color,
                    fontWeight: seg.bold ? 700 : 400,
                    fontStyle: seg.italic ? "italic" : "normal",
                    textDecoration: seg.underlined ? "underline" : undefined,
                  }}
                  className="cursor-pointer"
                >
                  {seg.text}
                </span>
              ))}
            </div>
          </div>
        </Panel>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Panel className="rounded-[28px] p-5 sm:p-7 space-y-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                {t("tellraw.segments")}
              </p>
              <Button variant="secondary" size="sm" onClick={addSegment}>
                <span className="inline-flex items-center gap-1.5">
                  <Plus className="h-3.5 w-3.5" />
                  <span>{t("tellraw.addSegment")}</span>
                </span>
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {segments.map((seg, i) => (
                <div
                  key={seg.id}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full pl-3.5 pr-1.5 py-1 text-[13px] transition-colors",
                    seg.id === selected?.id
                      ? "bg-[#f5f5f7] text-black font-medium"
                      : "bg-white/[0.06] text-[var(--label)]"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(seg.id)}
                    className="inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full ring-1 ring-black/20"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span className="max-w-[120px] truncate">
                      {seg.text.trim() || `#${i + 1}`}
                    </span>
                  </button>
                  {segments.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSegment(seg.id)}
                      className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-black/15 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {selected && (
              <div className="space-y-4 pt-1">
                <Input
                  id="seg-text"
                  label={t("tellraw.text")}
                  value={selected.text}
                  onChange={(e) => updateSelected({ text: e.target.value })}
                />

                <div className="flex flex-wrap items-center gap-2.5">
                  <ColorPicker
                    value={selected.color}
                    onChange={(hex) => updateSelected({ color: hex })}
                  />
                  {[
                    { key: "bold" as const, label: t("tellraw.bold") },
                    { key: "italic" as const, label: t("tellraw.italic") },
                    { key: "underlined" as const, label: t("tellraw.underlined") },
                  ].map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => updateSelected({ [opt.key]: !selected[opt.key] })}
                      className={cn(
                        "rounded-full px-4 py-2 text-[13px] font-medium transition-colors cursor-pointer",
                        selected[opt.key]
                          ? "bg-[#f5f5f7] text-black"
                          : "bg-white/[0.06] text-[var(--label-secondary)]"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-2.5">
                  <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                    {t("tellraw.clickAction")}
                  </p>
                  <div className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
                    {clickActions.map((act) => (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => updateSelected({ clickAction: act.id })}
                        className={cn(
                          "shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer",
                          selected.clickAction === act.id
                            ? "bg-[#f5f5f7] text-black"
                            : "bg-white/[0.06] text-[var(--label-secondary)] hover:bg-white/[0.11]"
                        )}
                      >
                        {act.label}
                      </button>
                    ))}
                  </div>
                </div>

                {selected.clickAction !== "none" && (
                  <Input
                    id="seg-click-val"
                    label={t("tellraw.clickValue")}
                    value={selected.clickValue}
                    onChange={(e) => updateSelected({ clickValue: e.target.value })}
                    placeholder={
                      selected.clickAction === "open_url" ? "https://..." : "/spawn"
                    }
                    className="font-mono"
                  />
                )}

                <Input
                  id="seg-hover"
                  label={t("tellraw.hoverText")}
                  value={selected.hoverText}
                  onChange={(e) => updateSelected({ hoverText: e.target.value })}
                />
              </div>
            )}
          </Panel>

          <Panel className="rounded-[28px] p-5 sm:p-7 flex flex-col justify-between gap-5 lg:col-span-5">
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 items-end">
                <Input
                  id="tellraw-target"
                  label={t("tellraw.target")}
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  className="font-mono"
                />
                <div className="space-y-2">
                  <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                    {t("tellraw.format")}
                  </p>
                  <CategoryTabs
                    tabs={syntaxTabs}
                    value={syntax}
                    onChange={setSyntax}
                    layoutId="tellraw-syntax-pill"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                  {t("tellraw.output")}
                </p>
                <pre className="overflow-x-auto rounded-[20px] bg-black/60 p-4 font-mono text-[12px] leading-relaxed text-[var(--label)] whitespace-pre-wrap break-all">
                  {command}
                </pre>
              </div>
            </div>

            <CopyButton text={command} variant="primary" size="lg" className="w-full" />
          </Panel>
        </div>
      </div>
    </ToolShell>
  );
}
