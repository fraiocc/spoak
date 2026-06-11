"use client";

import { useRef, useEffect, useState } from "react";

interface RamSliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  className?: string;
}

export function RamSlider({
  value,
  onChange,
  min = 512,
  max = 32768,
  step = 512,
  label,
  className = "",
}: RamSliderProps) {
  const sliderRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const percentage = ((value - min) / (max - min)) * 100;

  const formatRam = (mb: number) => {
    if (mb >= 1024) {
      const gb = mb / 1024;
      return gb % 1 === 0 ? `${gb}GB` : `${gb.toFixed(1)}GB`;
    }
    return `${mb}MB`;
  };

  const updateValue = (clientX: number) => {
    if (!sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const rawValue = min + percent * (max - min);
    const steppedValue = Math.round(rawValue / step) * step;
    const clampedValue = Math.max(min, Math.min(max, steppedValue));
    onChange(clampedValue);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    updateValue(e.clientX);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    updateValue(e.touches[0].clientX);
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      updateValue(e.clientX);
    };

    const handleTouchMove = (e: TouchEvent) => {
      updateValue(e.touches[0].clientX);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("touchmove", handleTouchMove, { passive: false });
    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("touchend", handleMouseUp);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("touchend", handleMouseUp);
    };
  }, [isDragging]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={className}>
      {label && (
        <div className="flex items-center justify-between mb-3">
          <label className="text-xs font-medium text-zinc-400">{label}</label>
          <span className="text-sm font-semibold font-mono text-primary bg-primary/10 px-2.5 py-1 rounded-md border border-primary/20">
            {formatRam(value)}
          </span>
        </div>
      )}

      <div
        ref={sliderRef}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        className="relative h-2 rounded-full bg-white/5 border border-white/10 cursor-pointer group"
      >
        <div
          className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-primary/80 to-primary/80 ${isDragging ? "" : "transition-all duration-150"}`}
          style={{ width: `${percentage}%` }}
        />

        <div
          className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 ${isDragging ? "" : "transition-all duration-150"}`}
          style={{ left: `${percentage}%` }}
        >
          <div
            className={`h-5 w-5 rounded-full border-2 border-primary bg-primary shadow-lg shadow-primary/30 transition-transform ${
              isDragging ? "scale-125" : "group-hover:scale-110"
            }`}
          />
        </div>
      </div>

      <div className="flex justify-between text-xs text-zinc-600 mt-2">
        <span>{formatRam(min)}</span>
        <span>{formatRam(max)}</span>
      </div>
    </div>
  );
}
