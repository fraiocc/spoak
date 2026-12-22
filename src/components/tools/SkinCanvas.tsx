"use client";

import { useEffect, useRef } from "react";

interface SkinCanvasProps {
  skinUrl: string | null;
  capeUrl?: string | null;
  model: string;
  mode: "head" | "body" | "cape";
  side?: "front" | "back";
  className?: string;
}

function drawHead2d(ctx: CanvasRenderingContext2D, img: HTMLImageElement) {
  ctx.clearRect(0, 0, 128, 128);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, 8, 8, 8, 8, 0, 0, 128, 128);
  ctx.drawImage(img, 40, 8, 8, 8, 0, 0, 128, 128);
}

export function SkinCanvas({
  skinUrl,
  capeUrl,
  model,
  mode,
  side = "front",
  className,
}: SkinCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (mode === "cape") {
      if (!capeUrl) return;
      const capeImg = new Image();
      capeImg.crossOrigin = "anonymous";
      capeImg.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(capeImg, 1, 1, 10, 16, 14, 8, 100, 160);
      };
      capeImg.src = `/api/player/skin?url=${encodeURIComponent(capeUrl)}`;
      return;
    }

    if (!skinUrl) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;

      if (mode === "head") {
        drawHead2d(ctx, img);
        return;
      }

      const isModern = img.height >= 64;
      const isSlim = model === "slim";
      const scale = 8;
      const armW = isSlim ? 3 : 4;
      const bodyX = 4 * scale;
      const armLeftX = (4 - armW) * scale;
      const armRightX = 12 * scale;

      if (side === "front") {
        ctx.drawImage(img, 8, 8, 8, 8, bodyX, 0, 8 * scale, 8 * scale);
        ctx.drawImage(img, 40, 8, 8, 8, bodyX - 3, -3, 8 * scale + 6, 8 * scale + 6);

        ctx.drawImage(img, 20, 20, 8, 12, bodyX, 8 * scale, 8 * scale, 12 * scale);
        if (isModern) {
          ctx.drawImage(img, 20, 36, 8, 12, bodyX, 8 * scale, 8 * scale, 12 * scale);
        }

        ctx.drawImage(img, 44, 20, armW, 12, armLeftX, 8 * scale, armW * scale, 12 * scale);
        if (isModern) {
          ctx.drawImage(img, 44, 36, armW, 12, armLeftX, 8 * scale, armW * scale, 12 * scale);
        }

        if (isModern) {
          ctx.drawImage(img, 36, 52, armW, 12, armRightX, 8 * scale, armW * scale, 12 * scale);
          ctx.drawImage(img, 52, 52, armW, 12, armRightX, 8 * scale, armW * scale, 12 * scale);
        } else {
          ctx.drawImage(img, 44, 20, 4, 12, armRightX, 8 * scale, 4 * scale, 12 * scale);
        }

        ctx.drawImage(img, 4, 20, 4, 12, bodyX, 20 * scale, 4 * scale, 12 * scale);
        if (isModern) {
          ctx.drawImage(img, 4, 36, 4, 12, bodyX, 20 * scale, 4 * scale, 12 * scale);
        }

        if (isModern) {
          ctx.drawImage(img, 20, 52, 4, 12, bodyX + 4 * scale, 20 * scale, 4 * scale, 12 * scale);
          ctx.drawImage(img, 4, 52, 4, 12, bodyX + 4 * scale, 20 * scale, 4 * scale, 12 * scale);
        } else {
          ctx.drawImage(img, 4, 20, 4, 12, bodyX + 4 * scale, 20 * scale, 4 * scale, 12 * scale);
        }
      } else {
        ctx.drawImage(img, 24, 8, 8, 8, bodyX, 0, 8 * scale, 8 * scale);
        ctx.drawImage(img, 56, 8, 8, 8, bodyX - 3, -3, 8 * scale + 6, 8 * scale + 6);

        ctx.drawImage(img, 32, 20, 8, 12, bodyX, 8 * scale, 8 * scale, 12 * scale);
        if (isModern) {
          ctx.drawImage(img, 32, 36, 8, 12, bodyX, 8 * scale, 8 * scale, 12 * scale);
        }

        if (isModern) {
          const sx = isSlim ? 43 : 44;
          ctx.drawImage(img, sx, 52, armW, 12, armLeftX, 8 * scale, armW * scale, 12 * scale);
          ctx.drawImage(img, sx + 16, 52, armW, 12, armLeftX, 8 * scale, armW * scale, 12 * scale);
        } else {
          ctx.drawImage(img, 52, 20, 4, 12, armLeftX, 8 * scale, 4 * scale, 12 * scale);
        }

        const rArmSx = isSlim ? 51 : 52;
        ctx.drawImage(img, rArmSx, 20, armW, 12, armRightX, 8 * scale, armW * scale, 12 * scale);
        if (isModern) {
          ctx.drawImage(img, rArmSx, 36, armW, 12, armRightX, 8 * scale, armW * scale, 12 * scale);
        }

        if (isModern) {
          ctx.drawImage(img, 28, 52, 4, 12, bodyX, 20 * scale, 4 * scale, 12 * scale);
          ctx.drawImage(img, 12, 52, 4, 12, bodyX, 20 * scale, 4 * scale, 12 * scale);
        } else {
          ctx.drawImage(img, 12, 20, 4, 12, bodyX, 20 * scale, 4 * scale, 12 * scale);
        }

        ctx.drawImage(img, 12, 20, 4, 12, bodyX + 4 * scale, 20 * scale, 4 * scale, 12 * scale);
        if (isModern) {
          ctx.drawImage(img, 12, 36, 4, 12, bodyX + 4 * scale, 20 * scale, 4 * scale, 12 * scale);
        }

        if (capeUrl) {
          const capeImg = new Image();
          capeImg.crossOrigin = "anonymous";
          capeImg.onload = () => {
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(capeImg, 1, 1, 10, 16, 3 * scale, 8 * scale, 10 * scale, 16 * scale);
          };
          capeImg.src = `/api/player/skin?url=${encodeURIComponent(capeUrl)}`;
        }
      }
    };

    img.src = `/api/player/skin?url=${encodeURIComponent(skinUrl)}`;
  }, [skinUrl, capeUrl, model, mode, side]);

  if (mode === "head") {
    return <canvas ref={canvasRef} width={128} height={128} className={className} />;
  }

  if (mode === "cape") {
    return <canvas ref={canvasRef} width={128} height={176} className={className} />;
  }

  return <canvas ref={canvasRef} width={128} height={256} className={className} />;
}
