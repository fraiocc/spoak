"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Download, Upload } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ToolShell } from "@/components/tools/ToolShell";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { Slider } from "@/components/ui/Slider";
import { Toggle } from "@/components/ui/Toggle";
import { useToast } from "@/components/ui/Toast";

export default function ServerIconPage() {
  const { t } = useTranslation();
  const toast = useToast();
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [zoom, setZoom] = useState(100);
  const [pixelated, setPixelated] = useState(false);
  const [rounded, setRounded] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imageUrl) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, 64, 64);
      ctx.save();

      if (rounded) {
        const r = 12;
        ctx.beginPath();
        ctx.moveTo(r, 0);
        ctx.arcTo(64, 0, 64, 64, r);
        ctx.arcTo(64, 64, 0, 64, r);
        ctx.arcTo(0, 64, 0, 0, r);
        ctx.arcTo(0, 0, 64, 0, r);
        ctx.closePath();
        ctx.clip();
      }

      ctx.imageSmoothingEnabled = !pixelated;
      ctx.imageSmoothingQuality = "high";

      const scale = Math.max(64 / img.width, 64 / img.height) * (zoom / 100);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const dx = (64 - drawW) / 2;
      const dy = (64 - drawH) / 2;

      ctx.drawImage(img, dx, dy, drawW, drawH);
      ctx.restore();
      setPreviewUrl(canvas.toDataURL("image/png"));
    };
    img.src = imageUrl;
  }, [imageUrl, zoom, pixelated, rounded]);

  function downloadIcon() {
    if (!previewUrl) return;
    const a = document.createElement("a");
    a.href = previewUrl;
    a.download = "server-icon.png";
    a.click();
    toast.success(t("common.downloaded", { file: "server-icon.png" }));
  }

  return (
    <ToolShell
      toolKey="servericon"
      action={
        previewUrl ? (
          <Button variant="primary" size="lg" onClick={downloadIcon}>
            <span className="inline-flex items-center gap-2">
              <Download className="h-4 w-4" />
              <span>{t("servericon.download")}</span>
            </span>
          </Button>
        ) : undefined
      }
    >
      <canvas ref={canvasRef} width={64} height={64} className="hidden" />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Panel className="rounded-[28px] p-5 sm:p-7 space-y-6 lg:col-span-6">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full flex-col items-center justify-center gap-3 rounded-[24px] bg-white/[0.04] px-6 py-12 text-center transition-colors hover:bg-white/[0.08] cursor-pointer"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-white/[0.08] text-[var(--label)]">
              <Upload className="h-6 w-6" />
            </span>
            <div className="space-y-1">
              <p className="font-display text-[17px] font-semibold text-[var(--label)]">
                {t("servericon.upload")}
              </p>
              <p className="text-[13px] text-[var(--label-secondary)]">
                {t("servericon.uploadHint")}
              </p>
            </div>
          </button>

          <Slider
            label={t("servericon.zoom")}
            value={zoom}
            min={100}
            max={250}
            step={5}
            unit="%"
            onChange={setZoom}
          />

          <div className="space-y-2">
            <Toggle
              label={t("servericon.pixelated")}
              checked={pixelated}
              onChange={setPixelated}
            />
            <Toggle
              label={t("servericon.rounded")}
              checked={rounded}
              onChange={setRounded}
            />
          </div>
        </Panel>

        <Panel className="rounded-[28px] p-5 sm:p-7 flex flex-col justify-between gap-6 lg:col-span-6">
          <div className="space-y-5">
            <p className="text-[13px] font-medium text-[var(--label-secondary)]">
              {t("servericon.preview")}
            </p>

            <div className="flex items-center justify-center rounded-[24px] bg-black/55 py-10">
              <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-[20px] bg-white/[0.06]">
                {previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewUrl}
                    alt="64x64 preview"
                    className="h-32 w-32 [image-rendering:pixelated]"
                  />
                ) : (
                  <span className="font-mono text-[13px] text-[var(--label-tertiary)]">
                    64 × 64
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-[22px] bg-black/55 p-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-white/[0.06]">
                {previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewUrl}
                    alt="server-icon"
                    className="h-16 w-16 [image-rendering:pixelated]"
                  />
                ) : (
                  <span className="font-mono text-[11px] text-[var(--label-tertiary)]">
                    PNG
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-mc text-[15px] text-white">play.spoak.dev</span>
                  <span className="font-mc text-[13px] text-[var(--label-secondary)]">128/200</span>
                </div>
                <p className="font-mc text-[14px] text-[var(--label-secondary)] truncate">
                  Minecraft Server · 64×64 server-icon.png
                </p>
              </div>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            disabled={!previewUrl}
            onClick={downloadIcon}
            className="w-full disabled:opacity-40"
          >
            <span className="inline-flex items-center gap-2">
              <Download className="h-4 w-4" />
              <span>{t("servericon.download")}</span>
            </span>
          </Button>
        </Panel>
      </div>
    </ToolShell>
  );
}
