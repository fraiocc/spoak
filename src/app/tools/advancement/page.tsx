"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { CopyButton } from "@/components/ui/CopyButton";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { SectionCard } from "@/components/ui/Card";
import Select from "@/components/ui/Select";

export default function AdvancementPage() {
  const { t } = useTranslation();
  const { toast } = useToast();

  const [id, setId] = useState("my_pack:root");
  const [title, setTitle] = useState("Adventure Time");
  const [description, setDescription] = useState("Explore the world");
  const [icon, setIcon] = useState("diamond_sword");
  const [frame, setFrame] = useState("task");
  const [background, setBackground] = useState("");
  const [showToast, setShowToast] = useState(true);
  const [announce, setAnnounce] = useState(true);
  const [hidden, setHidden] = useState(false);

  const frameOptions = [
    { value: "task", label: t("advancement.frameTask") },
    { value: "goal", label: t("advancement.frameGoal") },
    { value: "challenge", label: t("advancement.frameChallenge") },
  ];

  const generatedJson = useMemo(() => {
    const json: any = {
      display: {
        icon: {
          id: icon.includes(":") ? icon : `minecraft:${icon}`
        },
        title: { text: title },
        description: { text: description },
        frame: frame,
        show_toast: showToast,
        announce_to_chat: announce,
        hidden: hidden,
      },
      criteria: {
        requirement: {
          trigger: "minecraft:impossible"
        }
      }
    };

    if (background.trim()) {
      json.display.background = background.trim();
    }

    return JSON.stringify(json, null, 2);
  }, [title, description, icon, frame, showToast, announce, hidden, background]);

  const copyInfo = () => {
    navigator.clipboard.writeText(generatedJson);
  };

  const copyManual = () => {
    copyInfo();
    toast(t("advancement.jsonCopied"), "success");
  };

  const downloadAsZip = async () => {
    try {
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();

      zip.file("pack.mcmeta", JSON.stringify({
        pack: {
          pack_format: 48,
          description: "Spoak Generated Advancement"
        }
      }, null, 2));

      const parts = id.split(":");
      const namespace = parts.length > 1 ? parts[0] : "custom";
      const path = parts.length > 1 ? parts.slice(1).join("/") : id;

      zip.file(`data/${namespace}/advancement/${path}.json`, generatedJson);

      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${namespace}_advancement.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      toast(t("common.error"), "error");
    }
  };

  return (
    <div className="min-h-screen px-6 py-10 md:py-12 max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        
        <div className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            {t("advancement.badge")}
          </span>
          <h1 className="text-2xl font-bold text-white">{t("advancement.title")}</h1>
          <p className="mt-1 text-sm text-zinc-500">{t("advancement.description")}</p>
        </div>

        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">{t("advancement.idLabel")}</label>
              <input type="text" value={id} onChange={(e) => setId(e.target.value)}
                placeholder={t("advancement.idPlaceholder")}
                className="w-full rounded-full glass-panel border border-glass-border px-6 py-3 text-sm text-white font-mono focus:border-primary/50 focus:outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">{t("advancement.iconLabel")}</label>
              <input type="text" value={icon} onChange={(e) => setIcon(e.target.value)}
                placeholder={t("advancement.iconPlaceholder")}
                className="w-full rounded-full glass-panel border border-glass-border px-6 py-3 text-sm text-white focus:border-primary/50 focus:outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">{t("advancement.titleLabel")}</label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)}
                placeholder={t("advancement.titlePlaceholder")}
                className="w-full rounded-full glass-panel border border-glass-border px-6 py-3 text-sm text-white focus:border-primary/50 focus:outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">{t("advancement.frameLabel")}</label>
              <Select
                value={frame}
                onChange={setFrame}
                options={frameOptions}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">{t("advancement.descLabel")}</label>
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)}
              placeholder={t("advancement.descPlaceholder")}
              className="w-full rounded-full glass-panel border border-glass-border px-6 py-3 text-sm text-white focus:border-primary/50 focus:outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              {t("advancement.bgLabel")} <span className="text-zinc-600">{t("advancement.bgOptional")}</span>
            </label>
            <input type="text" value={background} onChange={(e) => setBackground(e.target.value)}
              placeholder={t("advancement.bgPlaceholder")}
              className="w-full rounded-full glass-panel border border-glass-border px-6 py-3 text-sm text-white focus:border-primary/50 focus:outline-none transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
            <div className="flex items-center justify-between p-4 rounded-[1.5rem] border border-glass-border glass-panel">
              <div>
                <p className="text-sm font-medium text-white">{t("advancement.toastLabel")}</p>
                <p className="text-[10px] text-zinc-400 mt-0.5 leading-tight">{t("advancement.toastDesc")}</p>
              </div>
              <button 
                onClick={() => setShowToast(!showToast)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${showToast ? 'bg-primary' : 'bg-zinc-700'}`}
              >
                <span className={`absolute top-1 left-1 h-4 w-4 rounded-full bg-white transition-transform duration-300 ${showToast ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>

            <div className="flex items-center justify-between p-4 rounded-[1.5rem] border border-glass-border glass-panel">
              <div>
                <p className="text-sm font-medium text-white">{t("advancement.announceLabel")}</p>
                <p className="text-[10px] text-zinc-400 mt-0.5 leading-tight">{t("advancement.announceDesc")}</p>
              </div>
              <button 
                onClick={() => setAnnounce(!announce)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${announce ? 'bg-primary' : 'bg-zinc-700'}`}
              >
                <span className={`absolute top-1 left-1 h-4 w-4 rounded-full bg-white transition-transform duration-300 ${announce ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>

            <div className="flex items-center justify-between p-4 rounded-[1.5rem] border border-glass-border glass-panel">
              <div>
                <p className="text-sm font-medium text-white">{t("advancement.hiddenLabel")}</p>
                <p className="text-[10px] text-zinc-400 mt-0.5 leading-tight">{t("advancement.hiddenDesc")}</p>
              </div>
              <button 
                onClick={() => setHidden(!hidden)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${hidden ? 'bg-primary' : 'bg-zinc-700'}`}
              >
                <span className={`absolute top-1 left-1 h-4 w-4 rounded-full bg-white transition-transform duration-300 ${hidden ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
          </div>

          <SectionCard
            header={
              <>
                <span className="text-xs text-zinc-500 font-mono">{t("advancement.jsonLabel")}</span>
                <CopyButton onCopyAction={copyInfo} successMessage={t("advancement.jsonCopied")} className="text-xs text-zinc-500 hover:text-white transition-colors">
                  {t("common.copy")}
                </CopyButton>
              </>
            }
            bodyClassName="p-0"
          >
            <pre className="px-4 py-4 text-xs text-primary font-mono whitespace-pre-wrap break-all leading-relaxed overflow-x-auto">
              {generatedJson}
            </pre>
          </SectionCard>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
            <Button variant="primaryNormal" onClick={copyManual} className="w-full">
              {t("advancement.copyJson")}
            </Button>
            <Button variant="secondary" onClick={downloadAsZip} className="w-full">
              {t("advancement.downloadZip")}
            </Button>
          </div>

        </div>
      </motion.div>
    </div>
  );
}
