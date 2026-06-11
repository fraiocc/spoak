"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { cn, Button } from "@/components/ui/Button";

const PRESET_COLORS = [
  "#ff6b6b", "#ff9f43", "#ffd93d", "#6bcb77", "#4d96ff",
  "#a855f7", "#ec4899", "#ffffff", "#aaaaaa", "#555555",
  "#FF5555", "#FFAA00", "#55FF55", "#55FFFF", "#FF55FF",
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

  useEffect(() => {
    setHsv(prev => hexToHsv(value, prev[0]));
    setHexInput(value);
  }, [value]);

  const pickColor = async () => {
    if (typeof window !== "undefined" && "EyeDropper" in window) {
      try {
        const eyeDropper = new (window as any).EyeDropper();
        const result = await eyeDropper.open();
        const val = result.sRGBHex;
        setHexInput(val);
        setHsv(prev => hexToHsv(val, prev[0]));
        onChange(val);
      } catch (e) {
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
      initial={{ opacity: 0, y: -10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      ref={popoverRef}
      style={{ position: "fixed", top: rect.top, left: rect.left, zIndex: 9999 }}
      className="w-[20rem] rounded-[2.5rem] border border-glass-border glass-panel-heavy shadow-[0_15px_50px_rgba(0,0,0,0.6)] overflow-hidden backdrop-blur-2xl"
    >
      <div className="p-3 pb-0">
        <div
          ref={svRef}
          className="relative h-44 cursor-crosshair select-none rounded-[1.5rem] overflow-hidden shadow-inner border border-white/10"
          style={{ background: `linear-gradient(to right, #fff, ${hueColor})` }}
          onMouseDown={(e) => { draggingSv.current = true; updateFromSv(e, svRef.current!); }}
        >
          <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, transparent, #000)" }} />
          <div
            className="absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white shadow-[0_0_15px_rgba(0,0,0,0.5)] pointer-events-none"
            style={{ left: `${hsv[1] * 100}%`, top: `${(1 - hsv[2]) * 100}%`, backgroundColor: value }}
          />
        </div>
      </div>
      <div className="px-5 py-5 space-y-5">
        <div
          ref={hueRef}
          className="relative h-5 rounded-full cursor-pointer select-none shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)] border border-white/10"
          style={{ background: "linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)" }}
          onMouseDown={(e) => { draggingHue.current = true; updateFromHue(e, hueRef.current!); }}
        >
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-6 w-6 rounded-full border-4 border-white shadow-md pointer-events-none"
            style={{ left: `${(hsv[0] / 360) * 100}%`, backgroundColor: hueColor }}
          />
        </div>
        
        <div className="h-px w-full bg-white/5" />

        <div className="flex items-center gap-3">
          <div className="relative h-10 w-10 rounded-full border-2 border-glass-border shrink-0 overflow-hidden cursor-pointer hover:scale-105 transition-transform shadow-[0_0_15px_rgba(0,0,0,0.2)]" title="Sistem renk seçicisi">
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
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 font-mono text-sm pointer-events-none">#</span>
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
              className="w-full rounded-[1.25rem] border border-glass-border bg-white/[0.03] pl-8 pr-4 py-2.5 text-sm font-mono text-white focus:border-primary/50 focus:bg-white/[0.06] focus:outline-none transition-all shadow-inner"
              maxLength={6}
              spellCheck={false}
            />
          </div>

          {typeof window !== "undefined" && "EyeDropper" in window && (
            <button
              onClick={pickColor}
              className="h-10 w-10 shrink-0 rounded-full border border-glass-border glass-button flex items-center justify-center text-zinc-400 hover:text-white hover:border-primary/50 transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)]"
              title="Ekranda renk seç (EyeDropper)"
            >
              <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m2 22 1-1h3l9-9"/>
                <path d="M3 21v-3l9-9"/>
                <path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/>
              </svg>
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2.5 justify-center pt-1">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => { onChange(c); setHsv(prev => hexToHsv(c, prev[0])); setHexInput(c); }}
              className={cn(
                "h-6 w-6 rounded-full border transition-all hover:scale-110 shadow-inner",
                value === c ? "border-white/80 scale-110 ring-2 ring-primary/30" : "border-white/10"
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
        onClick={openPicker}
        title={label}
        className="flex items-center gap-2 rounded-full border border-glass-border glass-button px-3 py-1.5 hover:border-primary/50 transition-all shadow-sm"
      >
        <span className="h-4 w-4 rounded-full border border-glass-border shrink-0 shadow-inner" style={{ backgroundColor: value }} />
        <span className="text-xs font-mono text-zinc-400 font-medium">{value}</span>
      </button>
      {onRemove && (
        <button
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
        className="h-10 w-full rounded-[1.5rem] border border-glass-border shadow-[inset_0_2px_10px_rgba(0,0,0,0.3)]"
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
            onClick={addColor}
            className="flex items-center gap-1.5 rounded-full border border-dashed border-glass-border px-3 py-1.5 text-xs text-zinc-500 hover:border-primary/40 hover:text-primary hover:bg-primary/5 transition-all ml-2"
            title="Renk ekle"
          >
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            Ekle
          </button>
        )}

        <div className="flex-1" />

        <Button
          onClick={onApply}
          variant="primary"
          className="text-xs px-4 py-2 rounded-full whitespace-nowrap shadow-[0_0_15px_rgba(16,185,129,0.2)]"
        >
          {applyLabel}
        </Button>
      </div>
    </div>
  );
}
