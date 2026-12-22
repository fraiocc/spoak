export interface YamlIssue {
  line: number;
  col: number;
  message: string;
}

export const SAMPLE_YAML = `server:
  name: "Spoak Survival"
  max-players: 120
  motd: '&aWelcome to Spoak'
features:
  pvp: true
\tkeep-inventory: false
  spawn-protection:16`;

export function validateYaml(input: string): YamlIssue[] {
  const issues: YamlIssue[] = [];
  const lines = input.replace(/\r\n/g, "\n").split("\n");
  const seenKeysByIndent = new Map<number, Set<string>>();
  let prevIndent = 0;

  lines.forEach((raw, idx) => {
    const lineNum = idx + 1;
    if (!raw.trim() || raw.trim().startsWith("#")) return;

    const tabIdx = raw.indexOf("\t");
    if (tabIdx !== -1 && raw.slice(0, tabIdx).trim() === "") {
      issues.push({
        line: lineNum,
        col: tabIdx + 1,
        message: "Tab character used for indentation (YAML requires spaces).",
      });
    }

    const indent = raw.match(/^ */)?.[0].length ?? 0;
    const trimmed = raw.trim();

    if (indent < prevIndent) {
      for (const level of Array.from(seenKeysByIndent.keys())) {
        if (level > indent) seenKeysByIndent.delete(level);
      }
    }

    if (indent % 2 !== 0 && !trimmed.startsWith("-")) {
      issues.push({
        line: lineNum,
        col: indent + 1,
        message: `Odd indentation (${indent} spaces). Standard YAML uses multiples of 2.`,
      });
    }

    let inSingle = false;
    let inDouble = false;
    for (let i = 0; i < trimmed.length; i++) {
      const ch = trimmed[i];
      if (ch === "\\" && inDouble) {
        i++;
        continue;
      }
      if (ch === "'" && !inDouble) inSingle = !inSingle;
      if (ch === '"' && !inSingle) inDouble = !inDouble;
      if (ch === "#" && !inSingle && !inDouble) break;
    }
    if (inSingle || inDouble) {
      issues.push({
        line: lineNum,
        col: trimmed.length,
        message: `Unclosed ${inSingle ? "single" : "double"} quote.`,
      });
    }

    if (!trimmed.startsWith("- ") && trimmed !== "-") {
      const colonIdx = trimmed.indexOf(":");
      if (colonIdx === -1) {
        issues.push({
          line: lineNum,
          col: indent + 1,
          message: "Missing ':' separator for YAML mapping key.",
        });
      } else {
        const afterColon = trimmed.slice(colonIdx + 1);
        if (afterColon.length > 0 && !afterColon.startsWith(" ")) {
          issues.push({
            line: lineNum,
            col: indent + colonIdx + 2,
            message: "Missing space after ':' separator.",
          });
        }

        const key = trimmed.slice(0, colonIdx).trim();
        if (key && !key.startsWith("#")) {
          const scope = seenKeysByIndent.get(indent) ?? new Set<string>();
          if (scope.has(key)) {
            issues.push({
              line: lineNum,
              col: indent + 1,
              message: `Duplicate key '${key}' at this indentation level.`,
            });
          } else {
            scope.add(key);
            seenKeysByIndent.set(indent, scope);
          }
        }
      }
    }

    prevIndent = indent;
  });

  return issues;
}
