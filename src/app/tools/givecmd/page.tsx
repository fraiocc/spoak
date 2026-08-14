"use client";

import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { getFormat, buildGiveCommand, ENCHANTMENTS, ITEMS_BY_CATEGORY, ITEM_CATEGORIES, SelectedEnchant } from "@/lib/giveCommand";
import Select from "@/components/ui/Select";
import { api } from "@/lib/api";
import { IconSpinner, IconCheck } from "@/components/ui/Icons";
import { CopyButton } from "@/components/ui/CopyButton";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export default function GiveCmdPage() {
  const { t } = useTranslation();
  const { toast } = useToast();

  const [versions, setVersions]     = useState<string[]>([]);
  const [version, setVersion]       = useState("");
  const [category, setCategory]     = useState("sword");
  const [itemId, setItemId]         = useState("diamond_sword");
  const [player, setPlayer]         = useState("@p");
  const [count, setCount]           = useState(1);
  const [customName, setCustomName] = useState("");
  const [lore, setLore]             = useState<string[]>([""]);
  const [unbreakable, setUnbreakable] = useState(false);
  const [enchants, setEnchants]     = useState<SelectedEnchant[]>([]);

  useEffect(() => {
    api.versions().then((data) => {
      setVersions(data.versions);
      if (data.versions.length > 0) setVersion(data.versions[0]);
    }).catch(() => {});
  }, []);

  const format = version ? getFormat(version) : "components";

  const availableEnchants = useMemo(
    () => ENCHANTMENTS.filter((e) => e.applicable.includes(category)),
    [category]
  );

  const handleCategoryChange = (cat: string) => {
    setCategory(cat);
    const items = ITEMS_BY_CATEGORY[cat];
    if (items?.length) setItemId(items[0].id);
    setEnchants([]);
  };

  const toggleEnchant = (id: string) => {
    setEnchants((prev) => {
      if (prev.find((e) => e.id === id)) return prev.filter((e) => e.id !== id);
      const entry = ENCHANTMENTS.find((e) => e.id === id);
      return [...prev, { id, level: entry?.maxLevel ?? 1 }];
    });
  };

  const setLevel = (id: string, level: number) => {
    setEnchants((prev) => prev.map((e) => e.id === id ? { ...e, level } : e));
  };

  const command = useMemo(
    () => version ? buildGiveCommand(player, itemId, enchants, customName, lore, unbreakable, count, format) : "",
    [player, itemId, enchants, customName, lore, unbreakable, count, format, version]
  );

  const copyInfo = () => {
    navigator.clipboard.writeText(command);
  };
  const copyManual = () => {
    copyInfo();
    toast(t("givecmd.commandCopied"), "success");
  };

  const items = ITEMS_BY_CATEGORY[category] ?? [];

  return (
    <div className="min-h-screen px-6 py-10 md:py-12 max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>

        <div className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-400 mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
            {t("givecmd.badge")}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{t("givecmd.title")}</h1>
          <p className="mt-1 text-sm text-zinc-300">{t("givecmd.description")}</p>
        </div>

        <div className="space-y-4">

          <div className="rounded-[2.5rem] bg-[#111115] p-6 sm:p-8 shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-zinc-300 mb-2">{t("givecmd.versionLabel")}</label>
                {versions.length === 0 ? (
                  <div className="flex items-center gap-2 text-sm text-zinc-400 py-2.5">
                    <IconSpinner />
                    {t("givecmd.loadingVersions")}
                  </div>
                ) : (
                  <Select
                    value={version}
                    onChange={setVersion}
                    options={versions.map((v) => ({ value: v, label: v }))}
                  />
                )}
              </div>
              <div>
                <span className={`inline-flex items-center rounded-2xl px-4 py-3 text-xs font-semibold ${
                  format === "components"
                    ? "bg-indigo-500/15 text-indigo-300"
                    : "bg-amber-500/15 text-amber-300"
                }`}>
                  {format === "components" ? t("givecmd.formatComponents") : t("givecmd.formatNbt")}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-2">{t("givecmd.playerLabel")}</label>
                <input
                  type="text"
                  value={player}
                  onChange={(e) => setPlayer(e.target.value)}
                  className="w-full rounded-2xl bg-[#09090c] px-4 py-3 text-sm text-white font-mono placeholder-zinc-500 outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-2">{t("givecmd.countLabel")}</label>
                <input
                  type="number"
                  min={1}
                  max={64}
                  value={count}
                  onChange={(e) => setCount(Math.max(1, +e.target.value))}
                  className="w-full rounded-2xl bg-[#09090c] px-4 py-3 text-sm text-white outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-2.5">{t("givecmd.categoryLabel")}</label>
              <div className="flex flex-wrap gap-2">
                {Object.entries(ITEM_CATEGORIES).map(([cat, label]) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={`rounded-2xl px-3.5 py-2 text-xs font-semibold transition-all ${
                      category === cat
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-2">{t("givecmd.itemLabel")}</label>
              <Select
                value={itemId}
                onChange={setItemId}
                options={items.map((item) => ({ value: item.id, label: item.label }))}
              />
            </div>
          </div>

          <div className="rounded-[2.5rem] bg-[#111115] p-6 sm:p-8 shadow-xl space-y-5">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-2">
                {t("givecmd.customNameLabel") || "Custom Name"} <span className="text-zinc-500 font-normal">{t("givecmd.customNameOptional")}</span>
              </label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder={t("givecmd.customNamePlaceholder")}
                className="w-full rounded-2xl bg-[#09090c] px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-2">
                {t("givecmd.loreLabel")} <span className="text-zinc-500 font-normal">{t("givecmd.customNameOptional")}</span>
              </label>
              <textarea
                value={lore.join("\n")}
                onChange={(e) => setLore(e.target.value.split("\n"))}
                rows={3}
                placeholder={t("givecmd.lorePlaceholder")}
                className="w-full rounded-2xl bg-[#09090c] p-4 text-sm text-white placeholder-zinc-500 outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all resize-none"
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.025]">
              <div>
                <p className="text-sm font-semibold text-white">{t("givecmd.unbreakableLabel")}</p>
                <p className="text-xs text-zinc-400 mt-0.5">{t("givecmd.unbreakableDesc")}</p>
              </div>
              <button 
                type="button"
                role="switch"
                aria-checked={unbreakable}
                onClick={() => setUnbreakable(!unbreakable)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out p-1 ${
                  unbreakable ? "bg-indigo-600" : "bg-white/[0.1]"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-in-out ${
                    unbreakable ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="rounded-[2.5rem] bg-[#111115] p-6 sm:p-8 shadow-xl">
            <label className="block text-xs font-semibold text-zinc-300 mb-3">
              {t("givecmd.enchantmentsLabel")}
              {enchants.length > 0 && (
                <span className="ml-2 text-indigo-400 font-mono">({enchants.length})</span>
              )}
            </label>

            {availableEnchants.length === 0 ? (
              <p className="text-xs text-zinc-500">{t("givecmd.noEnchantments")}</p>
            ) : (
              <div className="space-y-2">
                {availableEnchants.map((enc) => {
                  const selected = enchants.find((e) => e.id === enc.id);
                  return (
                    <div
                      key={enc.id}
                      className={`flex items-center gap-3 rounded-2xl px-4 py-3 transition-colors ${
                        selected ? "bg-indigo-500/15" : "bg-[#09090c] hover:bg-white/[0.04]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleEnchant(enc.id)}
                        className="flex items-center gap-3 flex-1 text-left"
                      >
                        <span className={`h-5 w-5 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          selected ? "bg-indigo-600 text-white" : "bg-white/[0.06]"
                        }`}>
                          {selected && <IconCheck className="h-3.5 w-3.5" />}
                        </span>
                        <span className={`text-sm font-medium ${selected ? "text-white" : "text-zinc-300"}`}>{enc.label}</span>
                        <span className="text-xs text-zinc-400 ml-auto">{t("givecmd.maxLevel", { level: enc.maxLevel })}</span>
                      </button>
                      <AnimatePresence>
                        {selected && (
                          <motion.div initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: "auto" }} exit={{ opacity: 0, width: 0 }} className="overflow-hidden">
                            <input
                              type="number"
                              min={1}
                              value={selected.level}
                              onChange={(e) => setLevel(enc.id, Math.max(1, +e.target.value))}
                              onClick={(e) => e.stopPropagation()}
                              className="w-16 rounded-xl bg-white/[0.1] px-3 py-1.5 text-xs text-white font-mono text-center outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-[2.5rem] bg-[#111115] p-6 sm:p-8 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-300">{t("givecmd.commandLabel")}</span>
              <CopyButton onCopyAction={copyInfo} successMessage={t("givecmd.commandCopied")} className="rounded-xl bg-white/[0.05] hover:bg-white/[0.1] px-3 py-1.5 text-xs text-zinc-200 hover:text-white transition-colors">
                {t("common.copy")}
              </CopyButton>
            </div>

            <pre className="p-4 text-xs sm:text-sm text-indigo-300 font-mono whitespace-pre-wrap break-all leading-relaxed bg-[#09090c] rounded-2xl">
              {command || "..."}
            </pre>

            <Button variant="primary" onClick={copyManual} className="w-full py-3.5 rounded-2xl font-bold text-xs">
              {t("givecmd.copyCommand")}
            </Button>
          </div>

        </div>
      </motion.div>
    </div>
  );
}
