"use client";

import { useMemo, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ToolShell } from "@/components/tools/ToolShell";
import { CopyButton } from "@/components/tools/CopyButton";
import { Panel } from "@/components/ui/Panel";
import { Input, Textarea } from "@/components/ui/Input";
import { Slider } from "@/components/ui/Slider";
import { Toggle } from "@/components/ui/Toggle";
import { ColorPicker } from "@/components/ui/ColorPicker";
import { CategoryTabs, type TabOption } from "@/components/ui/CategoryTabs";
import {
  ENCHANTMENTS,
  ITEM_CATEGORIES,
  ITEMS_BY_CATEGORY,
  RARITY_COLORS,
  buildGiveCommand,
  toRoman,
  type ItemRarity,
  type SelectedEnchant,
  type VersionFormat,
} from "@/lib/giveCommand";
import { cn } from "@/lib/utils";

const RARITIES: ItemRarity[] = ["common", "uncommon", "rare", "epic"];

export default function GiveCommandPage() {
  const { t } = useTranslation();
  const [format, setFormat] = useState<VersionFormat>("snbt");
  const [target, setTarget] = useState("@p");
  const [category, setCategory] = useState("sword");
  const [itemId, setItemId] = useState("netherite_sword");
  const [customName, setCustomName] = useState("Dawnbreaker");
  const [nameColor, setNameColor] = useState("#ffaa00");
  const [nameBold, setNameBold] = useState(true);
  const [nameItalic, setNameItalic] = useState(false);
  const [loreText, setLoreText] = useState("Forged in the Deep Dark");
  const [count, setCount] = useState(1);
  const [unbreakable, setUnbreakable] = useState(true);
  const [glint, setGlint] = useState(false);
  const [rarity, setRarity] = useState<ItemRarity>("epic");
  const [enchants, setEnchants] = useState<SelectedEnchant[]>([
    { id: "minecraft:sharpness", level: 5 },
    { id: "minecraft:unbreaking", level: 3 },
  ]);

  const items = ITEMS_BY_CATEGORY[category] ?? [];
  const selectedItem = items.find((i) => i.id === itemId) ?? items[0];
  const applicableEnchants = useMemo(
    () => ENCHANTMENTS.filter((e) => e.applicable.includes(category)),
    [category]
  );

  function selectCategory(nextCat: string) {
    setCategory(nextCat);
    const nextItems = ITEMS_BY_CATEGORY[nextCat] ?? [];
    if (nextItems.length > 0) setItemId(nextItems[nextItems.length - 1].id);
    setEnchants([]);
  }

  function setEnchantLevel(id: string, nextLevel: number) {
    setEnchants((prev) => {
      if (nextLevel <= 0) return prev.filter((e) => e.id !== id);
      const exists = prev.some((e) => e.id === id);
      if (exists) return prev.map((e) => (e.id === id ? { ...e, level: nextLevel } : e));
      return [...prev, { id, level: nextLevel }];
    });
  }

  const loreLines = useMemo(
    () => loreText.split("\n").map((l) => l.trim()).filter(Boolean),
    [loreText]
  );

  const command = useMemo(
    () =>
      buildGiveCommand({
        player: target,
        itemId,
        enchants,
        customName,
        nameColor,
        nameBold,
        nameItalic,
        lore: loreLines,
        unbreakable,
        glint,
        rarity,
        count,
        format,
      }),
    [
      target,
      itemId,
      enchants,
      customName,
      nameColor,
      nameBold,
      nameItalic,
      loreLines,
      unbreakable,
      glint,
      rarity,
      count,
      format,
    ]
  );

  const formatTabs: TabOption<VersionFormat>[] = [
    { id: "snbt", label: t("givecmd.formatSnbt") },
    { id: "components", label: t("givecmd.formatModern") },
    { id: "nbt", label: t("givecmd.formatLegacy") },
  ];

  const displayColor = customName.trim() ? nameColor : RARITY_COLORS[rarity];

  return (
    <ToolShell
      toolKey="givecmd"
      action={<CopyButton text={command} variant="primary" size="lg" />}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Panel className="rounded-[28px] p-5 sm:p-7 space-y-3 lg:col-span-5">
            <p className="text-[13px] font-medium text-[var(--label-secondary)]">
              {t("givecmd.tooltipPreview")}
            </p>
            <div className="rounded-[18px] bg-[#100010]/95 p-4 ring-2 ring-[#2a0068] font-mc space-y-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.65)]">
              <div
                className="text-[17px] leading-snug"
                style={{
                  color: displayColor,
                  fontWeight: nameBold && customName.trim() ? 700 : 400,
                  fontStyle: nameItalic && customName.trim() ? "italic" : "normal",
                }}
              >
                {customName.trim() || selectedItem?.label || itemId}
              </div>

              {enchants.length > 0 && (
                <div className="space-y-0.5 text-[14px] text-[#a8a8a8]">
                  {enchants.map((ench) => {
                    const meta = ENCHANTMENTS.find((e) => e.id === ench.id);
                    if (!meta) return null;
                    return (
                      <div key={ench.id}>
                        {meta.label}
                        {meta.maxLevel > 1 ? ` ${toRoman(ench.level)}` : ""}
                      </div>
                    );
                  })}
                </div>
              )}

              {loreLines.length > 0 && (
                <div className="pt-1 space-y-0.5 text-[14px] text-[#aaaaaa]">
                  {loreLines.map((line, idx) => (
                    <div key={idx}>{line}</div>
                  ))}
                </div>
              )}

              {unbreakable && (
                <div className="pt-1 text-[14px] text-[#5555ff]">Unbreakable</div>
              )}

              <div className="pt-1 text-[12px] text-[#555555]">
                minecraft:{itemId}
              </div>
            </div>
          </Panel>

          <Panel className="rounded-[28px] p-5 sm:p-7 flex flex-col justify-between gap-4 lg:col-span-7">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                  {t("givecmd.output")}
                </p>
                <CopyButton text={command} variant="secondary" size="sm" />
              </div>
              <pre className="overflow-x-auto rounded-[20px] bg-black/60 p-4 font-mono text-[13px] leading-relaxed text-[var(--label)] whitespace-pre-wrap break-all">
                {command}
              </pre>
            </div>

            <div className="space-y-2">
              <p className="text-[12px] font-medium text-[var(--label-tertiary)]">
                {t("givecmd.format")}
              </p>
              <CategoryTabs
                tabs={formatTabs}
                value={format}
                onChange={setFormat}
                layoutId="give-format-pill"
              />
            </div>
          </Panel>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Panel className="rounded-[28px] p-5 sm:p-7 space-y-5 lg:col-span-7">
            <div className="space-y-2.5">
              <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                {t("givecmd.category")}
              </p>
              <div className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
                {Object.entries(ITEM_CATEGORIES).map(([catKey, label]) => (
                  <button
                    key={catKey}
                    type="button"
                    onClick={() => selectCategory(catKey)}
                    className={cn(
                      "shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer",
                      category === catKey
                        ? "bg-[#f5f5f7] text-black"
                        : "bg-white/[0.06] text-[var(--label-secondary)] hover:bg-white/[0.11] hover:text-[var(--label)]"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                {t("givecmd.item")}
              </p>
              <div className="flex flex-wrap gap-2">
                {items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setItemId(item.id)}
                    className={cn(
                      "rounded-full px-4 py-2 text-[13px] font-medium transition-colors cursor-pointer",
                      itemId === item.id
                        ? "bg-[#f5f5f7] text-black"
                        : "bg-white/[0.06] text-[var(--label-secondary)] hover:bg-white/[0.11] hover:text-[var(--label)]"
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                id="give-target"
                label={t("givecmd.target")}
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="font-mono"
              />
              <Input
                id="give-name"
                label={t("givecmd.customName")}
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Dawnbreaker"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <ColorPicker
                value={nameColor}
                onChange={setNameColor}
                label={t("givecmd.nameColor")}
              />
              <button
                type="button"
                onClick={() => setNameBold((v) => !v)}
                className={cn(
                  "rounded-full px-4 py-2 text-[13px] font-semibold transition-colors cursor-pointer",
                  nameBold ? "bg-[#f5f5f7] text-black" : "bg-white/[0.06] text-[var(--label-secondary)]"
                )}
              >
                {t("givecmd.bold")}
              </button>
              <button
                type="button"
                onClick={() => setNameItalic((v) => !v)}
                className={cn(
                  "rounded-full px-4 py-2 text-[13px] font-medium italic transition-colors cursor-pointer",
                  nameItalic ? "bg-[#f5f5f7] text-black" : "bg-white/[0.06] text-[var(--label-secondary)]"
                )}
              >
                {t("givecmd.italic")}
              </button>
            </div>

            <Textarea
              id="give-lore"
              rows={3}
              label={t("givecmd.lore")}
              value={loreText}
              onChange={(e) => setLoreText(e.target.value)}
              className="resize-none"
            />

            {format !== "nbt" && (
              <div className="space-y-2.5">
                <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                  {t("givecmd.rarity")}
                </p>
                <div className="flex flex-wrap gap-2">
                  {RARITIES.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRarity(r)}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium capitalize transition-colors cursor-pointer",
                        rarity === r
                          ? "bg-[#f5f5f7] text-black"
                          : "bg-white/[0.06] text-[var(--label-secondary)] hover:bg-white/[0.11]"
                      )}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: RARITY_COLORS[r] }}
                      />
                      <span>{r}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <Slider
              label={t("givecmd.count")}
              value={count}
              min={1}
              max={64}
              onChange={setCount}
            />

            <div className="space-y-2">
              <Toggle
                label={t("givecmd.unbreakable")}
                checked={unbreakable}
                onChange={setUnbreakable}
              />
              {format !== "nbt" && (
                <Toggle
                  label={t("givecmd.glint")}
                  checked={glint}
                  onChange={setGlint}
                />
              )}
            </div>
          </Panel>

          <Panel className="rounded-[28px] p-5 sm:p-7 space-y-4 lg:col-span-5">
            <p className="text-[13px] font-medium text-[var(--label-secondary)]">
              {t("givecmd.enchantments")}
            </p>
            <div className="space-y-2">
              {applicableEnchants.map((ench) => {
                const current = enchants.find((e) => e.id === ench.id)?.level ?? 0;
                return (
                  <div
                    key={ench.id}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-[20px] px-4 py-3 transition-colors",
                      current > 0 ? "bg-white/[0.09]" : "bg-white/[0.04]"
                    )}
                  >
                    <span className="text-[14px] font-medium text-[var(--label)] truncate">
                      {ench.label}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEnchantLevel(ench.id, Math.max(0, current - 1))}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.08] text-[var(--label)] hover:bg-white/[0.15] cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-7 text-center font-mono text-[13px] font-semibold text-[var(--label)]">
                        {current}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setEnchantLevel(ench.id, Math.min(ench.maxLevel, current + 1))
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.08] text-[var(--label)] hover:bg-white/[0.15] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>
      </div>
    </ToolShell>
  );
}
