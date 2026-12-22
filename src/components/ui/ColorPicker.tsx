"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";

interface Hsv {
  h: number;
  s: number;
  v: number;
}

function hexToHsv(hex: string): Hsv {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { h: 210, s: 0.7, v: 0.95 };
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255;
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255;
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  const s = max === 0 ? 0 : d / max;
  return { h, s, v: max };
}

function hsvToHex({ h, s, v }: Hsv): string {
  const hh = ((h % 360) + 360) % 360;
  const c = v * s;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = v - c;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hh < 60) [r, g, b] = [c, x, 0];
  else if (hh < 120) [r, g, b] = [x, c, 0];
  else if (hh < 180) [r, g, b] = [0, c, x];
  else if (hh < 240) [r, g, b] = [0, x, c];
  else if (hh < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  const toHex = (n: number) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

const QUICK_SWATCHES = [
  "#60a5fa",
  "#a78bfa",
  "#f472b6",
  "#fb7185",
  "#fb923c",
  "#facc15",
  "#4ade80",
  "#2dd4bf",
  "#ffffff",
  "#71717a",
] as const;

interface ColorPickerProps {
  value: string;
  onChange: (hex: string) => void;
  label?: string;
  className?: string;
}

export function ColorPicker({ value, onChange, label, className }: ColorPickerProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(value));
  const [lastSyncedHex, setLastSyncedHex] = useState(value.toLowerCase());

  const rootRef = useRef<HTMLDivElement>(null);
  const svRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);
  const dragMode = useRef<"sv" | "hue" | null>(null);
  const hsvRef = useRef<Hsv>(hsv);

  const lowerVal = value.toLowerCase();
  if (lowerVal !== lastSyncedHex) {
    const parsed = hexToHsv(value);
    const merged: Hsv =
      parsed.s === 0 || parsed.v === 0 ? { ...parsed, h: hsv.h } : parsed;
    setHsv(merged);
    setLastSyncedHex(lowerVal);
  }

  useEffect(() => {
    hsvRef.current = hsv;
  }, [hsv]);

  useEffect(() => {
    if (!open) return;
    function onDocPointerDown(e: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onDocPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDocPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function commitHsv(next: Hsv) {
    hsvRef.current = next;
    setHsv(next);
    setDraft(null);
    const hex = hsvToHex(next);
    setLastSyncedHex(hex);
    onChange(hex);
  }

  function updateSv(clientX: number, clientY: number) {
    const el = svRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const s = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const v = 1 - Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    commitHsv({ h: hsvRef.current.h, s, v });
  }

  function updateHue(clientX: number) {
    const el = hueRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    commitHsv({ h: ratio * 360, s: hsvRef.current.s, v: hsvRef.current.v });
  }

  function handleHexInput(raw: string) {
    setDraft(raw);
    const normalized = raw.startsWith("#") ? raw : `#${raw}`;
    if (/^#[0-9a-fA-F]{6}$/.test(normalized)) {
      const lower = normalized.toLowerCase();
      const parsed = hexToHsv(lower);
      const merged: Hsv =
        parsed.s === 0 || parsed.v === 0 ? { ...parsed, h: hsvRef.current.h } : parsed;
      hsvRef.current = merged;
      setHsv(merged);
      setLastSyncedHex(lower);
      onChange(lower);
    }
  }

  function pickSwatch(swatch: string) {
    const parsed = hexToHsv(swatch);
    const merged: Hsv =
      parsed.s === 0 || parsed.v === 0 ? { ...parsed, h: hsvRef.current.h } : parsed;
    hsvRef.current = merged;
    setHsv(merged);
    setDraft(null);
    setLastSyncedHex(swatch.toLowerCase());
    onChange(swatch);
  }

  const pureHueHex = hsvToHex({ h: hsv.h, s: 1, v: 1 });
  const hexDisplay = draft ?? value;

  return (
    <div ref={rootRef} className={cn("relative inline-block", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={label || value}
        className="inline-flex items-center gap-2.5 rounded-full bg-white/[0.07] px-3.5 py-2 font-mono text-[12px] text-[var(--label)] transition-colors hover:bg-white/[0.12] cursor-pointer"
      >
        <span
          className="h-5 w-5 shrink-0 rounded-full ring-1 ring-white/25"
          style={{ backgroundColor: value }}
        />
        <span>{value}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 4 }}
            transition={{ type: "spring", stiffness: 460, damping: 32 }}
            className="ui-sidebar fixed inset-x-4 bottom-24 z-[60] mx-auto max-w-[300px] rounded-[24px] p-3.5 space-y-3.5 sm:absolute sm:inset-x-auto sm:bottom-auto sm:left-0 sm:top-full sm:mt-2 sm:w-[264px]"
          >
            <div
              ref={svRef}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                dragMode.current = "sv";
                updateSv(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (dragMode.current === "sv") updateSv(e.clientX, e.clientY);
              }}
              onPointerUp={(e) => {
                dragMode.current = null;
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
              }}
              onPointerCancel={() => {
                dragMode.current = null;
              }}
              className="relative h-40 w-full overflow-hidden rounded-[16px] select-none touch-none cursor-crosshair"
              style={{
                backgroundColor: pureHueHex,
                backgroundImage:
                  "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)",
              }}
            >
              <span
                style={{
                  left: `calc(${hsv.s * 100}% - 10px)`,
                  top: `calc(${(1 - hsv.v) * 100}% - 10px)`,
                  backgroundColor: value,
                }}
                className="pointer-events-none absolute h-5 w-5 rounded-full ring-2 ring-white shadow-[0_2px_8px_rgba(0,0,0,0.6)]"
              />
            </div>

            <div
              ref={hueRef}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                dragMode.current = "hue";
                updateHue(e.clientX);
              }}
              onPointerMove={(e) => {
                if (dragMode.current === "hue") updateHue(e.clientX);
              }}
              onPointerUp={(e) => {
                dragMode.current = null;
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
              }}
              onPointerCancel={() => {
                dragMode.current = null;
              }}
              className="relative h-4 w-full rounded-full select-none touch-none cursor-pointer"
              style={{
                background:
                  "linear-gradient(90deg, #ff3b30, #ffcc00, #34c759, #32ade6, #007aff, #af52de, #ff2d55, #ff3b30)",
              }}
            >
              <span
                style={{ left: `calc(${(hsv.h / 360) * 100}% - 9px)` }}
                className="pointer-events-none absolute top-1/2 -translate-y-1/2 h-[18px] w-[18px] rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.55)]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span
                className="h-9 w-9 shrink-0 rounded-full ring-1 ring-white/20"
                style={{ backgroundColor: value }}
              />
              <input
                type="text"
                value={hexDisplay}
                onChange={(e) => handleHexInput(e.target.value)}
                onBlur={() => setDraft(null)}
                maxLength={7}
                className="h-9 flex-1 min-w-0 rounded-full bg-white/[0.08] px-3.5 font-mono text-[13px] text-[var(--label)] focus:bg-white/[0.12] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-5 gap-2">
              {QUICK_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => pickSwatch(swatch)}
                  className={cn(
                    "h-7 w-full rounded-full transition-transform hover:scale-105 active:scale-95 cursor-pointer",
                    value.toLowerCase() === swatch &&
                      "ring-2 ring-white ring-offset-2 ring-offset-[#18181b]"
                  )}
                  style={{ backgroundColor: swatch }}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface ColorPaletteProps {
  colors: Record<string, string>;
  onSelect: (key: string, hex: string) => void;
  prefix?: string;
  className?: string;
}

export function ColorPalette({
  colors,
  onSelect,
  prefix = "",
  className,
}: ColorPaletteProps) {
  return (
    <div className={cn("grid grid-cols-8 gap-2", className)}>
      {Object.entries(colors).map(([key, hex]) => (
        <button
          key={key}
          type="button"
          title={`${prefix}${key}`}
          onClick={() => onSelect(key, hex)}
          className="h-8 w-full rounded-full ring-1 ring-white/10 transition-transform hover:scale-110 active:scale-95 cursor-pointer"
          style={{ backgroundColor: hex }}
        />
      ))}
    </div>
  );
}
