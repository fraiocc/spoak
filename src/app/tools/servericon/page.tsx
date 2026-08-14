"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useToast } from "@/components/ui/Toast";
import { IconUpload, IconDownload, IconSpinner } from "@/components/ui/Icons";
import { Button } from "@/components/ui/Button";

const ACCEPTED = ["image/png", "image/jpeg", "image/jpg", "image/svg+xml", "image/x-icon", "image/vnd.microsoft.icon"];
const SIZE = 64;

function convertToServerIcon(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = SIZE; canvas.height = SIZE;
      const ctx = canvas.getContext("2d")!;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, SIZE, SIZE);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Failed to load image")); };
    img.src = url;
  });
}

export default function ServerIconPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [preview, setPreview] = useState<string | null>(null);
  const [original, setOriginal] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(async (file: File) => {
    if (!ACCEPTED.includes(file.type) && !file.name.match(/\.(ico|png|jpe?g|svg)$/i)) {
      toast(t("servericon.errorType"), "error");
      return;
    }
    setProcessing(true);
    setFileName(file.name);
    const origUrl = URL.createObjectURL(file);
    setOriginal(origUrl);
    try {
      const result = await convertToServerIcon(file);
      setPreview(result);
    } catch {
      toast(t("servericon.errorProcess"), "error");
    } finally {
      setProcessing(false);
    }
  }, [t, toast]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    if (e.currentTarget === e.target) {
      setDragging(false);
    }
  };

  const handleDownload = () => {
    if (!preview) return;
    const a = document.createElement("a");
    a.href = preview;
    a.download = "server-icon.png";
    a.click();
    toast(t("servericon.downloaded"));
  };

  const handleReset = () => { setPreview(null); setOriginal(null); setFileName(""); };

  return (
    <div 
      className="relative min-h-screen px-6 py-10 md:py-12 max-w-xl mx-auto"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <AnimatePresence>
        {dragging && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm pointer-events-none"
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              className="flex flex-col items-center gap-4 px-10 py-12 rounded-[2.5rem] bg-[#111115] shadow-2xl"
            >
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-indigo-500/10 text-indigo-400">
                <IconUpload className="h-10 w-10" />
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-white mb-1">
                  {t("servericon.dropHere") || "Görseli buraya bırak"}
                </p>
                <p className="text-xs text-indigo-400 font-medium">
                  {t("servericon.dropFormats")}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>

        <div className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-400 mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
            {t("servericon.badge")}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{t("servericon.title")}</h1>
          <p className="mt-1 text-sm text-zinc-300">{t("servericon.description")}</p>
        </div>

        <AnimatePresence mode="wait">
          {!preview ? (
            <motion.div 
              key="dropzone" 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
            >
              <div
                onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setDragging(true); }}
                onDragLeave={(e) => { e.stopPropagation(); }}
                onDrop={(e) => { e.stopPropagation(); handleDrop(e); }}
                onClick={() => inputRef.current?.click()}
                className="cursor-pointer rounded-[2.5rem] bg-[#111115] hover:bg-[#16161b] transition-all p-10 flex flex-col items-center gap-4 text-center shadow-xl group"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-indigo-500/10 text-indigo-400 group-hover:scale-110 transition-transform">
                  <IconUpload className="h-8 w-8" />
                </div>

                <div>
                  <p className="text-base font-bold text-white mb-1">
                    {t("servericon.dropText")}
                  </p>
                  <p className="text-xs text-zinc-400">
                    {t("servericon.dropOr") || "veya"} <span className="text-indigo-400 font-semibold">{t("servericon.dropBrowse")}</span>
                  </p>
                  <p className="text-[11px] text-zinc-500 mt-2 font-mono">{t("servericon.dropFormats")}</p>
                </div>

                {processing && (
                  <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-indigo-500/10 text-indigo-400">
                    <IconSpinner className="h-4 w-4" />
                    <span className="text-xs font-semibold">{t("servericon.processing")}</span>
                  </div>
                )}

                <input 
                  ref={inputRef} 
                  type="file" 
                  accept=".png,.jpg,.jpeg,.svg,.ico" 
                  className="hidden" 
                  onChange={handleFile} 
                />
              </div>

              <div className="mt-4 flex items-center justify-center gap-6 text-xs text-zinc-400">
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                  <span>{t("servericon.feature1") || "Otomatik 64×64 boyutlandırma"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                  <span>{t("servericon.feature2") || "Kayıpsız piksel çıktısı"}</span>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div key="result" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-6 rounded-[2.5rem] bg-[#111115] shadow-xl flex flex-col items-center gap-3">
                  <p className="text-xs text-zinc-300 font-semibold">{t("servericon.labelOriginal")}</p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={original!} alt="original" className="max-h-28 max-w-full rounded-2xl object-contain bg-[#09090c] p-2" />
                  <p className="text-xs text-zinc-400 font-mono truncate max-w-full">{fileName}</p>
                </div>

                <div className="p-6 rounded-[2.5rem] bg-[#111115] shadow-xl flex flex-col items-center gap-3 justify-center">
                  <p className="text-xs text-indigo-400 font-semibold">{t("servericon.labelResult")}</p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={preview} alt="server-icon" className="rounded-2xl bg-[#09090c] p-2 shadow-inner" style={{ width: 64, height: 64, imageRendering: "pixelated" }} />
                  <p className="text-xs text-zinc-300 font-mono font-semibold">{t("servericon.resultMeta")}</p>
                </div>
              </div>

              <Button variant="primary" onClick={handleDownload} className="w-full py-4 rounded-2xl font-bold text-xs shadow-lg">
                <IconDownload className="h-4 w-4 mr-2" />
                {t("servericon.downloadBtn")}
              </Button>

              <button
                type="button"
                onClick={handleReset}
                className="w-full rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] py-3.5 text-xs font-semibold text-zinc-300 hover:text-white transition-colors"
              >
                {t("servericon.convertAnother")}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="mt-6 text-xs text-zinc-400 text-center leading-relaxed">{t("servericon.footerNote")}</p>
      </motion.div>
    </div>
  );
}
