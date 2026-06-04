import React from "react";

const COLOR_MAP: Record<string, string> = {
  "0": "#000000",
  "1": "#0000AA",
  "2": "#00AA00",
  "3": "#00AAAA",
  "4": "#AA0000",
  "5": "#AA00AA",
  "6": "#FFAA00",
  "7": "#AAAAAA",
  "8": "#555555",
  "9": "#5555FF",
  "a": "#55FF55",
  "b": "#55FFFF",
  "c": "#FF5555",
  "d": "#FF55FF",
  "e": "#FFFF55",
  "f": "#FFFFFF",
};

export function parseMotd(text: string): React.ReactNode[] {
  const parts = text.split(/(§x(?:§[0-9a-fA-F]){6}|§#[0-9a-fA-F]{6}|&#[0-9a-fA-F]{6}|§[0-9a-fk-orxA-FK-ORX])/g);

  const nodes: React.ReactNode[] = [];

  let currentColor: string | null = null;
  let isBold = false;
  let isItalic = false;
  let isUnderline = false;
  let isStrikethrough = false;
  let isObfuscated = false;

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (!part) continue;

    const lowerPart = part.toLowerCase();

    if (lowerPart.startsWith("§#") || lowerPart.startsWith("&#")) {
      currentColor = "#" + part.slice(2);
      continue;
    }

    if (lowerPart.startsWith("§x") && lowerPart.length === 14) {
      currentColor = "#" + lowerPart.replace(/§/g, "").slice(1);
      continue;
    }

    if (lowerPart.startsWith("§") && lowerPart.length === 2) {
      const code = lowerPart[1];
      if (COLOR_MAP[code]) {
        currentColor = COLOR_MAP[code];
        isBold = false;
        isItalic = false;
        isUnderline = false;
        isStrikethrough = false;
        isObfuscated = false;
      } else if (code === "l") {
        isBold = true;
      } else if (code === "m") {
        isStrikethrough = true;
      } else if (code === "n") {
        isUnderline = true;
      } else if (code === "o") {
        isItalic = true;
      } else if (code === "k") {
        isObfuscated = true;
      } else if (code === "r") {
        currentColor = null;
        isBold = false;
        isItalic = false;
        isUnderline = false;
        isStrikethrough = false;
        isObfuscated = false;
      }
      continue;
    }

    const textDecoration = [];
    if (isUnderline) textDecoration.push("underline");
    if (isStrikethrough) textDecoration.push("line-through");

    nodes.push(
      <span
        key={i}
        style={{
          color: currentColor || undefined,
          fontWeight: isBold ? "bold" : "normal",
          fontStyle: isItalic ? "italic" : "normal",
          textDecoration: textDecoration.length > 0 ? textDecoration.join(" ") : undefined,
        }}
        className={isObfuscated ? "animate-pulse blur-[2px] opacity-70" : ""}
      >
        {part}
      </span>
    );
  }

  return nodes;
}

export function MotdText({ text, className }: { text: string; className?: string }) {
  if (!text) return null;
  return <div className={className}>{parseMotd(text)}</div>;
}
