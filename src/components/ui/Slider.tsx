"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface SliderProps {
  label?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  presets?: readonly number[];
  onChange: (value: number) => void;
  className?: string;
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  presets,
  onChange,
  className,
}: SliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const range = Math.max(1e-6, max - min);
  const pct = Math.max(0, Math.min(100, ((value - min) / range) * 100));

  function updateFromClientX(clientX: number) {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const raw = min + ratio * range;
    const snapped = Math.round(raw / step) * step;
    const clamped = Math.max(min, Math.min(max, Number(snapped.toFixed(4))));
    if (clamped !== value) onChange(clamped);
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    updateFromClientX(e.clientX);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  }

  function handlePointerEnd(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      onChange(Math.min(max, value + step));
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      onChange(Math.max(min, value - step));
    }
  }

  return (
    <div className={cn("space-y-3", className)}>
      {label && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-medium text-[var(--label-secondary)]">
            {label}
          </span>
          <motion.span
            animate={{ scale: dragging ? 1.06 : 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className="rounded-full bg-white/[0.08] px-3 py-0.5 font-mono text-[13px] font-semibold text-[var(--label)]"
          >
            {value}
            {unit}
          </motion.span>
        </div>
      )}

      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onKeyDown={handleKeyDown}
        className="relative flex h-10 w-full items-center select-none touch-none cursor-pointer focus:outline-none"
      >
        <motion.div
          animate={{ height: dragging ? 14 : 8 }}
          transition={{ type: "spring", stiffness: 520, damping: 34 }}
          className="relative w-full overflow-hidden rounded-full bg-white/[0.12]"
        >
          <div
            className="h-full rounded-full bg-[#f5f5f7]"
            style={{ width: `${pct}%` }}
          />
        </motion.div>

        <motion.span
          animate={{
            scale: dragging ? 1.18 : 1,
          }}
          transition={{ type: "spring", stiffness: 520, damping: 30 }}
          style={{ left: `calc(${pct}% - 12px)` }}
          className="pointer-events-none absolute h-6 w-6 rounded-full bg-white shadow-[0_3px_14px_rgba(0,0,0,0.55)] ring-1 ring-black/10 will-change-transform"
        />
      </div>

      {presets && presets.length > 0 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
          {presets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onChange(preset)}
              className={cn(
                "shrink-0 rounded-full px-3.5 py-1.5 font-mono text-[12px] font-medium transition-colors cursor-pointer",
                value === preset
                  ? "bg-[#f5f5f7] text-black"
                  : "bg-white/[0.06] text-[var(--label-secondary)] hover:bg-white/[0.11] hover:text-[var(--label)]"
              )}
            >
              {preset}
              {unit.trim()}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
