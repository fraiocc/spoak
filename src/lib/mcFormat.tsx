import type { ReactNode } from "react";

export const MC_COLORS: Record<string, string> = {
  "0": "#000000",
  "1": "#0000aa",
  "2": "#00aa00",
  "3": "#00aaaa",
  "4": "#aa0000",
  "5": "#aa00aa",
  "6": "#ffaa00",
  "7": "#aaaaaa",
  "8": "#555555",
  "9": "#5555ff",
  a: "#55ff55",
  b: "#55ffff",
  c: "#ff5555",
  d: "#ff55ff",
  e: "#ffff55",
  f: "#ffffff",
};

export function renderMcText(raw: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let color = "#d4d4d8";
  let bold = false;
  let italic = false;
  let underline = false;
  let strike = false;
  let buffer = "";

  const flush = (key: number) => {
    if (!buffer) return;
    const decoration = [underline && "underline", strike && "line-through"]
      .filter(Boolean)
      .join(" ");
    nodes.push(
      <span
        key={key}
        style={{
          color,
          fontWeight: bold ? 700 : 400,
          fontStyle: italic ? "italic" : "normal",
          textDecoration: decoration || undefined,
        }}
      >
        {buffer}
      </span>
    );
    buffer = "";
  };

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if ((ch === "§" || ch === "&") && i + 1 < raw.length) {
      if (raw[i + 1] === "#" && i + 7 < raw.length) {
        const hex = raw.slice(i + 1, i + 8);
        if (/^#[0-9a-fA-F]{6}$/.test(hex)) {
          flush(i);
          color = hex;
          bold = false;
          italic = false;
          underline = false;
          strike = false;
          i += 7;
          continue;
        }
      }
      const code = raw[i + 1].toLowerCase();
      if (MC_COLORS[code]) {
        flush(i);
        color = MC_COLORS[code];
        bold = false;
        italic = false;
        underline = false;
        strike = false;
        i++;
        continue;
      }
      if (code === "l") {
        flush(i);
        bold = true;
        i++;
        continue;
      }
      if (code === "o") {
        flush(i);
        italic = true;
        i++;
        continue;
      }
      if (code === "n") {
        flush(i);
        underline = true;
        i++;
        continue;
      }
      if (code === "m") {
        flush(i);
        strike = true;
        i++;
        continue;
      }
      if (code === "r") {
        flush(i);
        color = "#d4d4d8";
        bold = false;
        italic = false;
        underline = false;
        strike = false;
        i++;
        continue;
      }
    }
    buffer += ch;
  }

  flush(raw.length);
  return nodes;
}
