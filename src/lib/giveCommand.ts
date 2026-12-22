export type VersionFormat = "snbt" | "components" | "nbt";
export type ItemRarity = "common" | "uncommon" | "rare" | "epic";

export const RARITY_COLORS: Record<ItemRarity, string> = {
  common: "#ffffff",
  uncommon: "#ffff55",
  rare: "#55ffff",
  epic: "#ff55ff",
};

export interface EnchantEntry {
  id: string;
  label: string;
  maxLevel: number;
  applicable: string[];
}

export interface ItemEntry {
  id: string;
  label: string;
  category: string;
}

export const ENCHANTMENTS: EnchantEntry[] = [
  { id: "minecraft:sharpness", label: "Sharpness", maxLevel: 5, applicable: ["sword", "axe"] },
  { id: "minecraft:smite", label: "Smite", maxLevel: 5, applicable: ["sword", "axe"] },
  { id: "minecraft:bane_of_arthropods", label: "Bane of Arthropods", maxLevel: 5, applicable: ["sword", "axe"] },
  { id: "minecraft:knockback", label: "Knockback", maxLevel: 2, applicable: ["sword"] },
  { id: "minecraft:fire_aspect", label: "Fire Aspect", maxLevel: 2, applicable: ["sword"] },
  { id: "minecraft:looting", label: "Looting", maxLevel: 3, applicable: ["sword"] },
  { id: "minecraft:sweeping_edge", label: "Sweeping Edge", maxLevel: 3, applicable: ["sword"] },
  { id: "minecraft:power", label: "Power", maxLevel: 5, applicable: ["bow"] },
  { id: "minecraft:punch", label: "Punch", maxLevel: 2, applicable: ["bow"] },
  { id: "minecraft:flame", label: "Flame", maxLevel: 1, applicable: ["bow"] },
  { id: "minecraft:infinity", label: "Infinity", maxLevel: 1, applicable: ["bow"] },
  { id: "minecraft:multishot", label: "Multishot", maxLevel: 1, applicable: ["crossbow"] },
  { id: "minecraft:quick_charge", label: "Quick Charge", maxLevel: 3, applicable: ["crossbow"] },
  { id: "minecraft:piercing", label: "Piercing", maxLevel: 4, applicable: ["crossbow"] },
  { id: "minecraft:efficiency", label: "Efficiency", maxLevel: 5, applicable: ["pickaxe", "axe", "shovel"] },
  { id: "minecraft:silk_touch", label: "Silk Touch", maxLevel: 1, applicable: ["pickaxe", "axe", "shovel"] },
  { id: "minecraft:fortune", label: "Fortune", maxLevel: 3, applicable: ["pickaxe", "axe", "shovel"] },
  { id: "minecraft:protection", label: "Protection", maxLevel: 4, applicable: ["helmet", "chestplate", "leggings", "boots"] },
  { id: "minecraft:fire_protection", label: "Fire Protection", maxLevel: 4, applicable: ["helmet", "chestplate", "leggings", "boots"] },
  { id: "minecraft:blast_protection", label: "Blast Protection", maxLevel: 4, applicable: ["helmet", "chestplate", "leggings", "boots"] },
  { id: "minecraft:projectile_protection", label: "Projectile Protection", maxLevel: 4, applicable: ["helmet", "chestplate", "leggings", "boots"] },
  { id: "minecraft:thorns", label: "Thorns", maxLevel: 3, applicable: ["helmet", "chestplate", "leggings", "boots"] },
  { id: "minecraft:feather_falling", label: "Feather Falling", maxLevel: 4, applicable: ["boots"] },
  { id: "minecraft:depth_strider", label: "Depth Strider", maxLevel: 3, applicable: ["boots"] },
  { id: "minecraft:soul_speed", label: "Soul Speed", maxLevel: 3, applicable: ["boots"] },
  { id: "minecraft:swift_sneak", label: "Swift Sneak", maxLevel: 3, applicable: ["leggings"] },
  { id: "minecraft:respiration", label: "Respiration", maxLevel: 3, applicable: ["helmet"] },
  { id: "minecraft:aqua_affinity", label: "Aqua Affinity", maxLevel: 1, applicable: ["helmet"] },
  {
    id: "minecraft:unbreaking",
    label: "Unbreaking",
    maxLevel: 3,
    applicable: ["sword", "axe", "pickaxe", "shovel", "bow", "crossbow", "helmet", "chestplate", "leggings", "boots", "trident", "elytra", "shield", "mace"],
  },
  {
    id: "minecraft:mending",
    label: "Mending",
    maxLevel: 1,
    applicable: ["sword", "axe", "pickaxe", "shovel", "bow", "crossbow", "helmet", "chestplate", "leggings", "boots", "trident", "elytra", "shield", "mace"],
  },
  { id: "minecraft:loyalty", label: "Loyalty", maxLevel: 3, applicable: ["trident"] },
  { id: "minecraft:impaling", label: "Impaling", maxLevel: 5, applicable: ["trident"] },
  { id: "minecraft:riptide", label: "Riptide", maxLevel: 3, applicable: ["trident"] },
  { id: "minecraft:channeling", label: "Channeling", maxLevel: 1, applicable: ["trident"] },
  { id: "minecraft:density", label: "Density", maxLevel: 5, applicable: ["mace"] },
  { id: "minecraft:breach", label: "Breach", maxLevel: 4, applicable: ["mace"] },
  { id: "minecraft:wind_burst", label: "Wind Burst", maxLevel: 3, applicable: ["mace"] },
];

export const ITEM_CATEGORIES: Record<string, string> = {
  sword: "Sword",
  mace: "Mace",
  axe: "Axe",
  pickaxe: "Pickaxe",
  shovel: "Shovel",
  bow: "Bow",
  crossbow: "Crossbow",
  trident: "Trident",
  helmet: "Helmet",
  chestplate: "Chestplate",
  leggings: "Leggings",
  boots: "Boots",
  elytra: "Elytra",
  shield: "Shield",
};

export const ITEMS_BY_CATEGORY: Record<string, ItemEntry[]> = {
  sword: [
    { id: "iron_sword", label: "Iron Sword", category: "sword" },
    { id: "diamond_sword", label: "Diamond Sword", category: "sword" },
    { id: "netherite_sword", label: "Netherite Sword", category: "sword" },
  ],
  mace: [{ id: "mace", label: "Mace", category: "mace" }],
  axe: [
    { id: "iron_axe", label: "Iron Axe", category: "axe" },
    { id: "diamond_axe", label: "Diamond Axe", category: "axe" },
    { id: "netherite_axe", label: "Netherite Axe", category: "axe" },
  ],
  pickaxe: [
    { id: "iron_pickaxe", label: "Iron Pickaxe", category: "pickaxe" },
    { id: "diamond_pickaxe", label: "Diamond Pickaxe", category: "pickaxe" },
    { id: "netherite_pickaxe", label: "Netherite Pickaxe", category: "pickaxe" },
  ],
  shovel: [
    { id: "diamond_shovel", label: "Diamond Shovel", category: "shovel" },
    { id: "netherite_shovel", label: "Netherite Shovel", category: "shovel" },
  ],
  bow: [{ id: "bow", label: "Bow", category: "bow" }],
  crossbow: [{ id: "crossbow", label: "Crossbow", category: "crossbow" }],
  trident: [{ id: "trident", label: "Trident", category: "trident" }],
  helmet: [
    { id: "diamond_helmet", label: "Diamond Helmet", category: "helmet" },
    { id: "netherite_helmet", label: "Netherite Helmet", category: "helmet" },
    { id: "turtle_helmet", label: "Turtle Helmet", category: "helmet" },
  ],
  chestplate: [
    { id: "diamond_chestplate", label: "Diamond Chestplate", category: "chestplate" },
    { id: "netherite_chestplate", label: "Netherite Chestplate", category: "chestplate" },
  ],
  leggings: [
    { id: "diamond_leggings", label: "Diamond Leggings", category: "leggings" },
    { id: "netherite_leggings", label: "Netherite Leggings", category: "leggings" },
  ],
  boots: [
    { id: "diamond_boots", label: "Diamond Boots", category: "boots" },
    { id: "netherite_boots", label: "Netherite Boots", category: "boots" },
  ],
  elytra: [{ id: "elytra", label: "Elytra", category: "elytra" }],
  shield: [{ id: "shield", label: "Shield", category: "shield" }],
};

export interface SelectedEnchant {
  id: string;
  level: number;
}

export interface GiveOptions {
  player: string;
  itemId: string;
  enchants: SelectedEnchant[];
  customName: string;
  nameColor: string;
  nameBold: boolean;
  nameItalic: boolean;
  lore: string[];
  unbreakable: boolean;
  glint: boolean;
  rarity: ItemRarity;
  count: number;
  format: VersionFormat;
}

function escapeStr(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

export function toRoman(n: number): string {
  const map: [number, string][] = [
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let out = "";
  let rem = n;
  for (const [val, sym] of map) {
    while (rem >= val) {
      out += sym;
      rem -= val;
    }
  }
  return out || String(n);
}

export function buildGiveCommand(opts: GiveOptions): string {
  const p = opts.player.trim() || "@p";
  const c = Math.max(1, Math.min(64, opts.count));
  const validLore = opts.lore.map((l) => l.trim()).filter(Boolean);
  const hasName = Boolean(opts.customName.trim());

  if (
    opts.enchants.length === 0 &&
    !hasName &&
    validLore.length === 0 &&
    !opts.unbreakable &&
    !opts.glint &&
    opts.rarity === "common"
  ) {
    return `/give ${p} minecraft:${opts.itemId} ${c}`;
  }

  if (opts.format === "snbt") {
    const comps: string[] = [];

    if (hasName) {
      const fields = [`text:"${escapeStr(opts.customName.trim())}"`];
      if (opts.nameColor && opts.nameColor.toLowerCase() !== "#ffffff") {
        fields.push(`color:"${opts.nameColor}"`);
      }
      if (opts.nameBold) fields.push("bold:true");
      fields.push(`italic:${opts.nameItalic ? "true" : "false"}`);
      comps.push(`custom_name={${fields.join(",")}}`);
    }

    if (validLore.length > 0) {
      const lines = validLore.map(
        (l) => `{text:"${escapeStr(l)}",color:"gray",italic:false}`
      );
      comps.push(`lore=[${lines.join(",")}]`);
    }

    if (opts.enchants.length > 0) {
      const pairs = opts.enchants.map((e) => `"${e.id}":${e.level}`).join(",");
      comps.push(`enchantments={${pairs}}`);
    }

    if (opts.unbreakable) comps.push("unbreakable={}");
    if (opts.glint) comps.push("enchantment_glint_override=true");
    if (opts.rarity !== "common") comps.push(`rarity="${opts.rarity}"`);

    return `/give ${p} minecraft:${opts.itemId}[${comps.join(",")}] ${c}`;
  }

  if (opts.format === "components") {
    const comps: string[] = [];

    if (hasName) {
      const obj: Record<string, unknown> = {
        text: opts.customName.trim(),
        italic: opts.nameItalic,
      };
      if (opts.nameColor && opts.nameColor.toLowerCase() !== "#ffffff") {
        obj.color = opts.nameColor;
      }
      if (opts.nameBold) obj.bold = true;
      comps.push(`custom_name='${JSON.stringify(obj)}'`);
    }

    if (validLore.length > 0) {
      const lines = validLore.map(
        (l) => `'${JSON.stringify({ text: l, color: "gray", italic: false })}'`
      );
      comps.push(`lore=[${lines.join(",")}]`);
    }

    if (opts.enchants.length > 0) {
      const levels = opts.enchants
        .map((e) => `${e.id.replace(/^minecraft:/, "")}:${e.level}`)
        .join(",");
      comps.push(`enchantments={levels:{${levels}}}`);
    }

    if (opts.unbreakable) comps.push("unbreakable={}");
    if (opts.glint) comps.push("enchantment_glint_override=true");
    if (opts.rarity !== "common") comps.push(`rarity="${opts.rarity}"`);

    return `/give ${p} minecraft:${opts.itemId}[${comps.join(",")}] ${c}`;
  }

  const parts: string[] = [];
  if (opts.unbreakable) parts.push("Unbreakable:1b");
  if (opts.enchants.length > 0) {
    const list = opts.enchants.map((e) => `{id:"${e.id}",lvl:${e.level}s}`).join(",");
    parts.push(`Enchantments:[${list}]`);
  }

  const display: string[] = [];
  if (hasName) {
    const obj: Record<string, unknown> = {
      text: opts.customName.trim(),
      italic: opts.nameItalic,
    };
    if (opts.nameColor && opts.nameColor.toLowerCase() !== "#ffffff") {
      obj.color = opts.nameColor;
    }
    if (opts.nameBold) obj.bold = true;
    display.push(`Name:'${JSON.stringify(obj)}'`);
  }
  if (validLore.length > 0) {
    const lines = validLore.map(
      (l) => `'${JSON.stringify({ text: l, color: "gray", italic: false })}'`
    );
    display.push(`Lore:[${lines.join(",")}]`);
  }
  if (display.length > 0) parts.push(`display:{${display.join(",")}}`);

  const nbt = parts.length > 0 ? `{${parts.join(",")}}` : "";
  return `/give ${p} minecraft:${opts.itemId}${nbt} ${c}`;
}
