"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { cn, Button } from "@/components/ui/Button";

const PRESET_COLORS = [
  "#ff4d6d", "#ff758f", "#ff9f1c", "#ffbf69", "#ffd166",
  "#06d6a0", "#2ec4b6", "#00b4d8", "#48cae4", "#6366f1",
  "#8b5cf6", "#a855f7", "#d946ef", "#f43f5e", "#ffffff",
  "#a1a1aa",
];

function hsvToHex(h: number, s: number, v: number): string {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  const r = Math.round(f(5) * 255);
  const g = Math.round(f(3) * 255);
  const b = Math.round(f(1) * 255);
  return `#${[r, g, b].map(x => x.toString(16).padStart(2, "0")).join("")}`;
}

function hexToHsv(hex: string, fallbackHue: number = 0): [number, number, number] {
  const clean = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : "#888888";
  const r = parseInt(clean.slice(1, 3), 16) / 255;
  const g = parseInt(clean.slice(3, 5), 16) / 255;
  const b = parseInt(clean.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = fallbackHue;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }
  return [h, max === 0 ? 0 : d / max, max];
}

interface ColorPickerProps {
  value: string;
  onChange: (hex: string) => void;
  label: string;
  onRemove?: () => void;
}

function ColorPicker({ value, onChange, label, onRemove }: ColorPickerProps) {
  const [open, setOpen] = useState(false);
  const [hsv, setHsv] = useState<[number, number, number]>(() => hexToHsv(value));
  const [hexInput, setHexInput] = useState(value);
  const svRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);
  const draggingSv = useRef(false);
  const draggingHue = useRef(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [rect, setRect] = useState<{ top: number; left: number } | null>(null);

  const [prevValue, setPrevValue] = useState(value);
  if (prevValue !== value) {
    setPrevValue(value);
    setHsv(prev => hexToHsv(value, prev[0]));
    setHexInput(value);
  }

  const pickColor = async () => {
    if (typeof window !== "undefined" && "EyeDropper" in window) {
      try {
        const EyeDropperClass = (window as unknown as { EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper;
        const eyeDropper = new EyeDropperClass();
        const result = await eyeDropper.open();
        const val = result.sRGBHex;
        setHexInput(val);
        setHsv(prev => hexToHsv(val, prev[0]));
        onChange(val);
      } catch {
        // User canceled or error occurred
      }
    }
  };

  const openPicker = () => {
    if (triggerRef.current) {
      const r = triggerRef.current.getBoundingClientRect();
      setRect({ top: r.bottom + 8, left: r.left });
    }
    setOpen(o => !o);
  };

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (
        popoverRef.current && !popoverRef.current.contains(e.target as Node) &&
        triggerRef.current && !triggerRef.current.contains(e.target as Node)
      ) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const updateFromSv = useCallback((e: MouseEvent | React.MouseEvent, el: HTMLDivElement) => {
    const r = el.getBoundingClientRect();
    const s = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const v = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / r.height));
    const next: [number, number, number] = [hsv[0], s, v];
    setHsv(next);
    const hex = hsvToHex(...next);
    setHexInput(hex);
    onChange(hex);
  }, [hsv, onChange]);

  const updateFromHue = useCallback((e: MouseEvent | React.MouseEvent, el: HTMLDivElement) => {
    const r = el.getBoundingClientRect();
    const h = Math.max(0, Math.min(360, ((e.clientX - r.left) / r.width) * 360));
    const next: [number, number, number] = [h, hsv[1], hsv[2]];
    setHsv(next);
    const hex = hsvToHex(...next);
    setHexInput(hex);
    onChange(hex);
  }, [hsv, onChange]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (draggingSv.current && svRef.current) updateFromSv(e, svRef.current);
      if (draggingHue.current && hueRef.current) updateFromHue(e, hueRef.current);
    };
    const onUp = () => { draggingSv.current = false; draggingHue.current = false; };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
  }, [updateFromSv, updateFromHue]);

  const hueColor = hsvToHex(hsv[0], 1, 1);

  const popover = open && rect && (
    <motion.div
      initial={{ opacity: 0, y: -10, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 350, damping: 25 }}
      ref={popoverRef}
      style={{ position: "fixed", top: rect.top, left: rect.left, zIndex: 9999 }}
      className="w-[19rem] rounded-[2rem] bg-[#141418] border border-white/[0.06] shadow-2xl overflow-hidden backdrop-blur-xl"
    >
      <div className="p-3 pb-0">
        <div
          ref={svRef}
          className="relative h-40 cursor-crosshair select-none rounded-2xl overflow-hidden shadow-inner"
          style={{ background: `linear-gradient(to right, #fff, ${hueColor})` }}
          onMouseDown={(e) => { draggingSv.current = true; updateFromSv(e, svRef.current!); }}
        >
          <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, transparent, #000)" }} />
          <div
            className="absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md pointer-events-none"
            style={{ left: `${hsv[1] * 100}%`, top: `${(1 - hsv[2]) * 100}%`, backgroundColor: value }}
          />
        </div>
      </div>
      <div className="p-4 space-y-4">
        <div
          ref={hueRef}
          className="relative h-4 rounded-full cursor-pointer select-none"
          style={{ background: "linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)" }}
          onMouseDown={(e) => { draggingHue.current = true; updateFromHue(e, hueRef.current!); }}
        >
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-5 w-5 rounded-full border-2 border-white shadow-md pointer-events-none"
            style={{ left: `${(hsv[0] / 360) * 100}%`, backgroundColor: hueColor }}
          />
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative h-9 w-9 rounded-xl shrink-0 overflow-hidden cursor-pointer shadow-sm border border-white/[0.08]" title="Sistem renk seçicisi">
            <input
              type="color"
              value={/^#[0-9a-fA-F]{6}$/.test(hexInput) ? hexInput : "#ffffff"}
              onChange={(e) => {
                const val = e.target.value;
                setHexInput(val);
                setHsv(prev => hexToHsv(val, prev[0]));
                onChange(val);
              }}
              className="absolute inset-[-10px] h-12 w-12 cursor-pointer opacity-0"
            />
            <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: value }} />
          </div>
          
          <div className="relative flex-1">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 font-mono text-xs pointer-events-none">#</span>
            <input
              value={hexInput.replace('#', '')}
              onChange={(e) => {
                const val = "#" + e.target.value;
                setHexInput(val);
                if (/^#[0-9a-fA-F]{6}$/.test(val)) {
                  setHsv(prev => hexToHsv(val, prev[0]));
                  onChange(val);
                }
              }}
              className="w-full rounded-xl bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] pl-7 pr-3 py-2 text-xs font-mono text-white outline-none transition-colors"
              maxLength={6}
              spellCheck={false}
            />
          </div>

          {typeof window !== "undefined" && "EyeDropper" in window && (
            <button
              type="button"
              onClick={pickColor}
              className="h-9 w-9 shrink-0 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
              title="Ekranda renk seç (EyeDropper)"
            >
              <svg className="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m2 22 1-1h3l9-9"/>
                <path d="M3 21v-3l9-9"/>
                <path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/>
              </svg>
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2 justify-center pt-1">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => { onChange(c); setHsv(prev => hexToHsv(c, prev[0])); setHexInput(c); }}
              className={cn(
                "h-5 w-5 rounded-full transition-transform hover:scale-110",
                value === c ? "ring-2 ring-indigo-500 scale-110" : ""
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="relative flex items-center gap-1">
      <button
        ref={triggerRef}
        type="button"
        onClick={openPicker}
        title={label}
        className="flex items-center gap-2 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] px-3 py-2 transition-colors shadow-sm"
      >
        <span className="h-4 w-4 rounded-lg shrink-0 shadow-sm" style={{ backgroundColor: value }} />
        <span className="text-xs font-mono text-zinc-300 font-medium">{value}</span>
      </button>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="h-6 w-6 flex items-center justify-center rounded-full text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-colors text-sm ml-1"
          title="Rengi kaldır"
        >
          ×
        </button>
      )}
      {typeof document !== "undefined" && popover && createPortal(popover, document.body)}
    </div>
  );
}

export interface GradientPickerProps {
  colors: string[];
  onChange: (colors: string[]) => void;
  onApply: () => void;
  applyLabel: string;
}

export function GradientPicker({ colors, onChange, onApply, applyLabel }: GradientPickerProps) {
  const updateColor = (i: number, hex: string) => {
    const next = [...colors];
    next[i] = hex;
    onChange(next);
  };

  const addColor = () => {
    onChange([...colors, "#ffffff"]);
  };

  const removeColor = (i: number) => {
    if (colors.length <= 2) return;
    onChange(colors.filter((_, idx) => idx !== i));
  };

  const gradientCss = colors.length === 1
    ? colors[0]
    : `linear-gradient(to right, ${colors.join(", ")})`;

  return (
    <div className="space-y-4">
      <div
        className="h-10 w-full rounded-2xl shadow-inner"
        style={{ background: gradientCss }}
      />

      <div className="flex flex-wrap items-center gap-2">
        {colors.map((c, i) => (
          <ColorPicker
            key={i}
            value={c}
            onChange={(hex) => updateColor(i, hex)}
            label={`Renk ${i + 1}`}
            onRemove={colors.length > 2 ? () => removeColor(i) : undefined}
          />
        ))}

        {colors.length < 6 && (
          <button
            type="button"
            onClick={addColor}
            className="flex items-center gap-1.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] px-3.5 py-2 text-xs text-zinc-400 hover:text-white transition-colors"
            title="Renk ekle"
          >
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Ekle
          </button>
        )}

        <div className="flex-1" />

        <Button
          type="button"
          onClick={onApply}
          variant="primary"
          className="text-xs px-4 py-2.5 rounded-2xl whitespace-nowrap"
        >
          {applyLabel}
        </Button>
      </div>
    </div>
  );
}
