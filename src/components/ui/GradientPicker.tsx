"use client";

import { Button } from "@/components/ui/Button";
import { ColorPicker } from "@/components/ui/ColorPicker";
import { cn } from "@/lib/utils";

const PRESET_GRADIENTS: readonly [string, string][] = [
  ["#60a5fa", "#f472b6"],
  ["#34d399", "#38bdf8"],
  ["#fb923c", "#f43f5e"],
  ["#a78bfa", "#38bdf8"],
  ["#facc15", "#f97316"],
];

interface GradientPickerProps {
  label?: string;
  start: string;
  end: string;
  onStartChange: (hex: string) => void;
  onEndChange: (hex: string) => void;
  actionLabel?: string;
  onApply?: () => void;
  className?: string;
}

export function GradientPicker({
  label,
  start,
  end,
  onStartChange,
  onEndChange,
  actionLabel,
  onApply,
  className,
}: GradientPickerProps) {
  return (
    <div className={cn("space-y-3", className)}>
      {label && (
        <p className="text-[13px] font-medium text-[var(--label-secondary)]">{label}</p>
      )}

      <div
        className="h-10 w-full rounded-full"
        style={{ background: `linear-gradient(90deg, ${start}, ${end})` }}
      />

      <div className="flex flex-wrap items-center gap-2">
        <ColorPicker value={start} onChange={onStartChange} label="Start color" />
        <ColorPicker value={end} onChange={onEndChange} label="End color" />
        {onApply && actionLabel && (
          <Button variant="primary" size="sm" onClick={onApply}>
            {actionLabel}
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-0.5">
        {PRESET_GRADIENTS.map(([a, b]) => (
          <button
            key={`${a}-${b}`}
            type="button"
            onClick={() => {
              onStartChange(a);
              onEndChange(b);
            }}
            aria-label={`${a} to ${b}`}
            className="h-6 w-12 rounded-full ring-1 ring-white/10 transition-transform hover:scale-105 active:scale-95 cursor-pointer"
            style={{ background: `linear-gradient(90deg, ${a}, ${b})` }}
          />
        ))}
      </div>
    </div>
  );
}
