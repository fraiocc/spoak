"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Plus, RotateCw, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ToolShell } from "@/components/tools/ToolShell";
import { CopyButton } from "@/components/tools/CopyButton";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { Slider } from "@/components/ui/Slider";
import { Toggle } from "@/components/ui/Toggle";
import { ColorPicker } from "@/components/ui/ColorPicker";
import { cn } from "@/lib/utils";

type FireworkShape = "small_ball" | "large_ball" | "star" | "creeper" | "burst";

const SHAPES: FireworkShape[] = ["small_ball", "large_ball", "star", "creeper", "burst"];

function hexToMcInt(hex: string): number {
  return Number.parseInt(hex.replace("#", ""), 16) || 0xffffff;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  fade: string;
  life: number;
  maxLife: number;
}

const CREEPER_POINTS: [number, number][] = [
  [-0.5, -0.5], [-0.3, -0.5], [0.3, -0.5], [0.5, -0.5],
  [-0.5, -0.3], [-0.3, -0.3], [0.3, -0.3], [0.5, -0.3],
  [-0.1, -0.1], [0.1, -0.1],
  [-0.3, 0.1], [-0.1, 0.1], [0.1, 0.1], [0.3, 0.1],
  [-0.3, 0.3], [0.3, 0.3],
  [-0.3, 0.5], [0.3, 0.5],
];

export default function FireworkPage() {
  const { t } = useTranslation();
  const [shape, setShape] = useState<FireworkShape>("star");
  const [flight, setFlight] = useState(2);
  const [count, setCount] = useState(16);
  const [flicker, setFlicker] = useState(true);
  const [trail, setTrail] = useState(true);
  const [colors, setColors] = useState<string[]>(["#60a5fa", "#f472b6"]);
  const [fadeColors, setFadeColors] = useState<string[]>(["#ffffff"]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);

  const spawnBurst = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const primary = colors.length > 0 ? colors : ["#ffffff"];
    const fades = fadeColors.length > 0 ? fadeColors : primary;

    const list: Particle[] = [];
    const pick = (arr: string[], i: number) => arr[i % arr.length];

    if (shape === "creeper") {
      CREEPER_POINTS.forEach(([px, py], i) => {
        for (let k = 0; k < 3; k++) {
          list.push({
            x: cx,
            y: cy,
            vx: px * 4.2 + (Math.random() - 0.5) * 0.4,
            vy: py * 4.2 + (Math.random() - 0.5) * 0.4,
            color: pick(primary, i),
            fade: pick(fades, i),
            life: 0,
            maxLife: 52 + Math.random() * 14,
          });
        }
      });
    } else if (shape === "star") {
      const spikes = 5;
      for (let i = 0; i < 65; i++) {
        const angle = (i / 65) * Math.PI * 2;
        const r = Math.abs(Math.cos((angle * spikes) / 2)) * 2.8 + 1.4;
        list.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * r,
          vy: Math.sin(angle) * r,
          color: pick(primary, i),
          fade: pick(fades, i),
          life: 0,
          maxLife: 54 + Math.random() * 16,
        });
      }
    } else {
      const total = shape === "large_ball" ? 80 : 52;
      const speedBase = shape === "large_ball" ? 4.2 : shape === "burst" ? 4.8 : 2.8;
      for (let i = 0; i < total; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed =
          shape === "burst"
            ? Math.random() * speedBase
            : (0.45 + Math.random() * 0.65) * speedBase;
        list.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: pick(primary, i),
          fade: pick(fades, i),
          life: 0,
          maxLife: 48 + Math.random() * 18,
        });
      }
    }

    particlesRef.current = list;
  }, [colors, fadeColors, shape]);

  useEffect(() => {
    spawnBurst();
  }, [spawnBurst]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const tick = () => {
      ctx.fillStyle = trail ? "rgba(7, 7, 10, 0.22)" : "rgba(7, 7, 10, 0.48)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const next: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life++;
        if (p.life >= p.maxLife) continue;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy = p.vy * 0.96 + 0.045;

        const progress = p.life / p.maxLife;
        if (flicker && progress > 0.55 && Math.random() < 0.35) {
          next.push(p);
          continue;
        }
        ctx.globalAlpha = Math.max(0, 1 - progress);
        ctx.fillStyle = progress > 0.55 ? p.fade : p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, progress > 0.7 ? 2 : 3, 0, Math.PI * 2);
        ctx.fill();
        next.push(p);
      }
      ctx.globalAlpha = 1;
      particlesRef.current = next;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [flicker, trail]);

  const command = useMemo(() => {
    const primaryInts = (colors.length > 0 ? colors : ["#ffffff"]).map(hexToMcInt);
    const explosionParts = [
      `shape:"${shape}"`,
      `colors:[I;${primaryInts.join(",")}]`,
    ];
    if (fadeColors.length > 0) {
      explosionParts.push(`fade_colors:[I;${fadeColors.map(hexToMcInt).join(",")}]`);
    }
    if (flicker) explosionParts.push("has_twinkle:true");
    if (trail) explosionParts.push("has_trail:true");

    return `/give @p minecraft:firework_rocket[fireworks={flight_duration:${flight},explosions:[{${explosionParts.join(",")}}]}] ${count}`;
  }, [shape, flight, count, flicker, trail, colors, fadeColors]);

  return (
    <ToolShell
      toolKey="firework"
      action={<CopyButton text={command} variant="primary" size="lg" />}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Panel className="rounded-[28px] p-5 sm:p-7 space-y-4 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                {t("firework.preview")}
              </p>
              <Button variant="secondary" size="sm" onClick={spawnBurst}>
                <span className="inline-flex items-center gap-1.5">
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>{t("firework.launch")}</span>
                </span>
              </Button>
            </div>

            <div className="overflow-hidden rounded-[22px] bg-[#07070a]">
              <canvas
                ref={canvasRef}
                width={420}
                height={260}
                onClick={spawnBurst}
                className="h-[240px] w-full cursor-pointer object-cover"
              />
            </div>

            <div className="space-y-2">
              <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                {t("firework.output")}
              </p>
              <pre className="overflow-x-auto rounded-[20px] bg-black/60 p-4 font-mono text-[12px] leading-relaxed text-[var(--label)] whitespace-pre-wrap break-all">
                {command}
              </pre>
            </div>
          </Panel>

          <Panel className="rounded-[28px] p-5 sm:p-7 space-y-6 lg:col-span-7">
            <div className="space-y-2.5">
              <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                {t("firework.shape")}
              </p>
              <div className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
                {SHAPES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setShape(s)}
                    className={cn(
                      "shrink-0 rounded-full px-4 py-2 text-[13px] font-medium transition-colors cursor-pointer",
                      shape === s
                        ? "bg-[#f5f5f7] text-black"
                        : "bg-white/[0.06] text-[var(--label-secondary)] hover:bg-white/[0.11] hover:text-[var(--label)]"
                    )}
                  >
                    {t(`firework.${s}`)}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Slider
                label={t("firework.flight")}
                value={flight}
                min={1}
                max={3}
                onChange={setFlight}
              />
              <Slider
                label={t("firework.count")}
                value={count}
                min={1}
                max={64}
                onChange={setCount}
              />
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Toggle label={t("firework.flicker")} checked={flicker} onChange={setFlicker} />
              <Toggle label={t("firework.trail")} checked={trail} onChange={setTrail} />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                  {t("firework.colors")}
                </p>
                {colors.length < 6 && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setColors((prev) => [...prev, "#facc15"])}
                  >
                    <span className="inline-flex items-center gap-1">
                      <Plus className="h-3.5 w-3.5" />
                      <span>{t("firework.addColor")}</span>
                    </span>
                  </Button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {colors.map((hex, i) => (
                  <div key={i} className="inline-flex items-center gap-1">
                    <ColorPicker
                      value={hex}
                      onChange={(next) =>
                        setColors((prev) => prev.map((c, idx) => (idx === i ? next : c)))
                      }
                    />
                    {colors.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setColors((prev) => prev.filter((_, idx) => idx !== i))}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-[var(--label-secondary)] hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                  {t("firework.fadeColors")}
                </p>
                {fadeColors.length < 6 && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setFadeColors((prev) => [...prev, "#38bdf8"])}
                  >
                    <span className="inline-flex items-center gap-1">
                      <Plus className="h-3.5 w-3.5" />
                      <span>{t("firework.addColor")}</span>
                    </span>
                  </Button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {fadeColors.map((hex, i) => (
                  <div key={i} className="inline-flex items-center gap-1">
                    <ColorPicker
                      value={hex}
                      onChange={(next) =>
                        setFadeColors((prev) => prev.map((c, idx) => (idx === i ? next : c)))
                      }
                    />
                    <button
                      type="button"
                      onClick={() => setFadeColors((prev) => prev.filter((_, idx) => idx !== i))}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-[var(--label-secondary)] hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </ToolShell>
  );
}
