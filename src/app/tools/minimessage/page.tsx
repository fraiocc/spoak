"use client";

import { useState, useMemo, useRef } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { parseMiniMessage, stripMiniMessage, toLegacyHex, MiniSpan } from "@/lib/minimessage";
import { useToast } from "@/components/ui/Toast";
import { CopyButton } from "@/components/ui/CopyButton";
import { GradientPicker } from "@/components/minimessage/GradientPicker";

const EXAMPLES = [
  "<gradient:#ff6b6b:#ffd93d>Hello, World!</gradient>",
  "<red>Error: </red><white>Something went wrong</white>",
  "<gold><bold>Welcome</bold></gold> <gray>to the server!</gray>",
  "<gradient:#55FF55:#00AA00>Online</gradient> <dark_gray>|</dark_gray> <white>24 players</white>",
  "<aqua><underlined>Click here</underlined></aqua> <yellow>to vote!</yellow>",
];

const MODERN_COLORS = [
  { name: "Crimson",    hex: "#ff4d6d" },
  { name: "Coral",      hex: "#ff758f" },
  { name: "Orange",     hex: "#ff9f1c" },
  { name: "Amber",      hex: "#ffbf69" },
  { name: "Gold",       hex: "#ffd166" },
  { name: "Emerald",    hex: "#06d6a0" },
  { name: "Mint",       hex: "#2ec4b6" },
  { name: "Cyan",       hex: "#00b4d8" },
  { name: "Sky",        hex: "#48cae4" },
  { name: "Indigo",     hex: "#6366f1" },
  { name: "Violet",     hex: "#8b5cf6" },
  { name: "Purple",     hex: "#a855f7" },
  { name: "Fuchsia",    hex: "#d946ef" },
  { name: "Rose",       hex: "#f43f5e" },
  { name: "Pure White", hex: "#ffffff" },
  { name: "Zinc",       hex: "#a1a1aa" },
] as const;

const FORMAT_BUTTONS = [
  { label: "B",     title: "Bold",          open: "<bold>",          close: "</bold>",          cls: "font-bold" },
  { label: "I",     title: "Italic",        open: "<italic>",        close: "</italic>",        cls: "italic" },
  { label: "U",     title: "Underline",     open: "<underlined>",    close: "</underlined>",    cls: "underline" },
  { label: "S",     title: "Strikethrough", open: "<strikethrough>", close: "</strikethrough>", cls: "line-through" },
  { label: "***",   title: "Obfuscated",    open: "<obfuscated>",    close: "</obfuscated>",    cls: "blur-[2px]" },
  { label: "Reset", title: "Reset",         open: "<reset>",         close: "",                 cls: "" },
] as const;

const TAG_REF = [
  ["<red>",                "İsimli renk"],
  ["<#ff0000>",            "Hex renk"],
  ["<bold> / <b>",         "Kalın"],
  ["<italic> / <i>",       "İtalik"],
  ["<underlined> / <u>",   "Altı çizili"],
  ["<strikethrough> / <st>","Üstü çizili"],
  ["<obfuscated> / <obf>", "Gizlenmiş"],
  ["<gradient:#f00:#00f>", "Gradyan"],
  ["<reset>",              "Tüm stilleri sıfırla"],
] as const;

function PreviewSpan({ span }: { span: MiniSpan }) {
  const style: React.CSSProperties = {};
  if (span.color) style.color = span.color;
  if (span.bold) style.fontWeight = "bold";
  if (span.italic) style.fontStyle = "italic";
  const dec: string[] = [];
  if (span.underline) dec.push("underline");
  if (span.strikethrough) dec.push("line-through");
  if (dec.length) style.textDecoration = dec.join(" ");
  if (span.obfuscated) return <span style={style} className="blur-[2px] select-none font-mono">{span.text}</span>;
  return <span style={style}>{span.text}</span>;
}

function getSelection(el: HTMLTextAreaElement) {
  return { start: el.selectionStart, end: el.selectionEnd, text: el.value.slice(el.selectionStart, el.selectionEnd) };
}

function stripColorTags(text: string): string {
  const names = ["black","dark_blue","dark_green","dark_aqua","dark_red","dark_purple","gold","gray","dark_gray","blue","green","aqua","red","light_purple","yellow","white"];
  return text
    .replace(new RegExp(`</?(?:${names.join("|")})>`, "gi"), "")
    .replace(/<\/?#[0-9a-fA-F]{6}>/g, "")
    .replace(/<\/?gradient[^>]*>/gi, "");
}

function wrapOrInsert(value: string, el: HTMLTextAreaElement, open: string, close: string, fallback: string, hasSel: boolean) {
  const { start, end, text } = getSelection(el);
  if (hasSel && text) {
    const wrapped = open + text + close;
    return { newValue: value.slice(0, start) + wrapped + value.slice(end), newCursor: start + wrapped.length };
  }
  const insert = open + fallback + close;
  return { newValue: value.slice(0, start) + insert + value.slice(start), newCursor: start + open.length + fallback.length };
}

function wrapColorReplace(value: string, el: HTMLTextAreaElement, open: string, close: string, fallback: string, hasSel: boolean) {
  const { start, end, text } = getSelection(el);
  if (hasSel && text) {
    const wrapped = open + stripColorTags(text) + close;
    return { newValue: value.slice(0, start) + wrapped + value.slice(end), newCursor: start + wrapped.length };
  }
  const insert = open + fallback + close;
  return { newValue: value.slice(0, start) + insert + value.slice(start), newCursor: start + open.length + fallback.length };
}

export default function MiniMessagePage() {
  const { t } = useTranslation();
  const [input, setInput] = useState(EXAMPLES[0]);
  const [gradientColors, setGradientColors] = useState(["#ff6b6b", "#ffd93d"]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();

  const spans = useMemo(() => parseMiniMessage(input), [input]);
  const plain = useMemo(() => stripMiniMessage(input), [input]);
  const legacy = useMemo(() => toLegacyHex(spans), [spans]);

  const apply = (open: string, close: string, fallback: string) => {
    const el = textareaRef.current; if (!el) return;
    const { text } = getSelection(el); const hasSel = text.length > 0;
    if (!hasSel) toast(t("minimessage.selectFirst"), "info");
    const { newValue, newCursor } = wrapOrInsert(input, el, open, close, fallback, hasSel);
    setInput(newValue);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(newCursor, newCursor); });
  };

  const applyColor = (hex: string) => {
    const el = textareaRef.current; if (!el) return;
    const { text } = getSelection(el); const hasSel = text.length > 0;
    if (!hasSel) toast(t("minimessage.selectFirst"), "info");
    const { newValue, newCursor } = wrapColorReplace(input, el, `<${hex}>`, `</${hex}>`, "text", hasSel);
    setInput(newValue);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(newCursor, newCursor); });
  };

  const applyGradient = () => {
    const el = textareaRef.current; if (!el) return;
    const { text } = getSelection(el); const hasSel = text.length > 0;
    if (!hasSel) toast(t("minimessage.selectFirst"), "info");
    const tag = `<gradient:${gradientColors.join(":")}>`;
    const { newValue, newCursor } = wrapColorReplace(input, el, tag, `</gradient>`, "text", hasSel);
    setInput(newValue);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(newCursor, newCursor); });
  };

  const spanCount = `${spans.length} ${spans.length !== 1 ? t("minimessage.spansPlural") : t("minimessage.spans")}`;

  return (
    <div className="min-h-screen px-6 py-10 md:py-12 max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>

        <div className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-400 mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
            {t("minimessage.badge")}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{t("minimessage.title")}</h1>
          <p className="mt-1 text-sm text-zinc-300">{t("minimessage.description")}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="rounded-[2.5rem] bg-[#111115] p-6 sm:p-7 flex flex-col gap-5">
            <div>
              <p className="text-xs font-semibold text-zinc-300 mb-3">{t("minimessage.format") || "Biçim"}</p>
              <div className="flex flex-wrap gap-2">
                {FORMAT_BUTTONS.map(({ label, title, open, close, cls }) => (
                  <button
                    key={title}
                    type="button"
                    onClick={() => apply(open, close, "text")}
                    title={title}
                    aria-label={title}
                    className={`rounded-2xl bg-white/[0.05] hover:bg-white/[0.1] focus-visible:ring-2 focus-visible:ring-indigo-500 active:scale-95 px-4 py-2.5 text-xs font-semibold text-zinc-100 transition-all ${cls}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-zinc-300 mb-3">{t("minimessage.colors") || "Renkler"}</p>
              <div className="flex flex-wrap gap-2.5">
                {MODERN_COLORS.map(({ name, hex }) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => applyColor(hex)}
                    title={`${name} (${hex})`}
                    aria-label={`${name} (${hex})`}
                    className="h-8 w-8 rounded-2xl hover:scale-110 active:scale-95 focus-visible:ring-2 focus-visible:ring-white transition-transform shadow-md"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-[2.5rem] bg-[#111115] p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-zinc-300 mb-3">{t("minimessage.gradient") || "Gradyan"}</p>
              <GradientPicker
                colors={gradientColors}
                onChange={setGradientColors}
                onApply={applyGradient}
                applyLabel={t("minimessage.applyGradient")}
              />
            </div>

            <div className="mt-4 pt-4 border-t border-white/[0.04] flex items-center gap-2 overflow-x-auto">
              <span className="text-xs text-zinc-300 font-semibold shrink-0">{t("minimessage.examples")}:</span>
              {EXAMPLES.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setInput(EXAMPLES[i])}
                  aria-label={`Example ${i + 1}`}
                  className="rounded-xl bg-white/[0.05] hover:bg-white/[0.1] px-3 py-1.5 text-xs text-zinc-200 hover:text-white transition-colors shrink-0 font-medium"
                >
                  #{i + 1}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-6 rounded-[2.5rem] bg-[#111115] p-6 sm:p-8">
          <div className="flex items-center justify-between mb-3">
            <label htmlFor="minimessage-input" className="text-xs font-semibold text-zinc-300">{t("minimessage.inputLabel") || "MiniMessage Kodu"}</label>
            <CopyButton textToCopy={input} successMessage={t("common.copied")} className="rounded-xl bg-white/[0.05] hover:bg-white/[0.1] px-3 py-1.5 text-xs text-zinc-200 hover:text-white transition-colors">
              {t("common.copy")}
            </CopyButton>
          </div>
          <textarea
            id="minimessage-input"
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={4}
            spellCheck={false}
            className="w-full rounded-2xl bg-[#09090c] p-4 text-sm text-zinc-100 font-mono placeholder-zinc-500 focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all resize-none"
            placeholder="<red>Hello</red> <bold>World</bold>"
          />
        </div>

        <div className="mb-6 rounded-[2.5rem] bg-[#111115] p-6 sm:p-8 flex flex-col gap-4 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-300">{t("minimessage.preview") || "Önizleme"}</span>
            <span className="text-xs text-zinc-300 font-mono bg-white/[0.06] px-3 py-1 rounded-full">{spanCount}</span>
          </div>
          <div className="rounded-2xl bg-[#09090c] p-6 min-h-[90px] flex items-center">
            <p className="text-lg sm:text-xl leading-relaxed break-all font-mono">
              {spans.length > 0
                ? spans.map((span, i) => <PreviewSpan key={i} span={span} />)
                : <span className="text-zinc-500 text-sm">Start typing...</span>
              }
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {legacy && (
            <div className="rounded-[2.5rem] bg-[#111115] p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-zinc-300">Legacy Hex Export</span>
                <CopyButton textToCopy={legacy} successMessage={t("common.copied")} className="rounded-xl bg-white/[0.05] hover:bg-white/[0.1] px-3 py-1.5 text-xs text-zinc-200 hover:text-white transition-colors">
                  {t("common.copy")}
                </CopyButton>
              </div>
              <p className="text-xs sm:text-sm text-indigo-300 font-mono break-all leading-relaxed bg-[#09090c] p-3.5 rounded-2xl mt-2">{legacy}</p>
            </div>
          )}

          {plain && (
            <div className="rounded-[2.5rem] bg-[#111115] p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-zinc-300">{t("minimessage.plainText") || "Düz Metin"}</span>
                <CopyButton textToCopy={plain} successMessage={t("common.copied")} className="rounded-xl bg-white/[0.05] hover:bg-white/[0.1] px-3 py-1.5 text-xs text-zinc-200 hover:text-white transition-colors">
                  {t("common.copy")}
                </CopyButton>
              </div>
              <p className="text-xs sm:text-sm text-zinc-100 font-mono break-all leading-relaxed bg-[#09090c] p-3.5 rounded-2xl mt-2">{plain}</p>
            </div>
          )}
        </div>

        <div className="rounded-[2.5rem] bg-[#111115] p-6 sm:p-8">
          <details className="group">
            <summary className="cursor-pointer text-xs font-semibold text-zinc-300 hover:text-white transition-colors list-none flex items-center justify-between select-none">
              <span>{t("minimessage.tagRef") || "Etiket Referansı"}</span>
              <svg className="h-4 w-4 transition-transform group-open:rotate-90 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </summary>
            <div className="mt-5 pt-4 border-t border-white/[0.04]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-6 text-xs font-mono">
                {TAG_REF.map(([tag, desc]) => (
                  <div key={tag} className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02]">
                    <span className="text-indigo-400 font-bold">{tag}</span>
                    <span className="text-zinc-200 font-sans">{desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </details>
        </div>

      </motion.div>
    </div>
  );
}
