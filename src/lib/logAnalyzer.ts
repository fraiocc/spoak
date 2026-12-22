export type LogLevel = "error" | "warn" | "info";

export interface LogLine {
  number: number;
  level: LogLevel;
  text: string;
}

export interface Diagnosis {
  id: string;
  severity: "error" | "warn";
  title: string;
  detail: string;
  line?: number;
}

export interface LogReport {
  lines: LogLine[];
  errorCount: number;
  warnCount: number;
  diagnoses: Diagnosis[];
}

export const SAMPLE_LOG = `[14:12:01] [Server thread/INFO]: Starting minecraft server version 26.4.1
[14:12:02] [Server thread/INFO]: Loading properties
[14:12:03] [Server thread/WARN]: [Essentials] Outdated config.yml detected, some keys may be missing.
[14:12:04] [Server thread/ERROR]: Could not load 'plugins/SuperShop.jar' in folder 'plugins'
org.bukkit.plugin.UnknownDependencyException: Unknown/missing dependency plugins: [Vault]. Please download and install these plugins to run 'SuperShop'.
[14:12:05] [Server thread/ERROR]: Error occurred while enabling CustomEnchants v2.4 (Is it up to date?)
java.lang.UnsupportedClassVersionError: com/example/CustomEnchants has been compiled by a more recent version of the Java Runtime (class file version 69.0)
[14:12:06] [Server thread/WARN]: Can't keep up! Is the server overloaded? Running 3412ms or 68 ticks behind
[14:12:08] [Server thread/ERROR]: **** FAILED TO BIND TO PORT!
[14:12:08] [Server thread/WARN]: Perhaps a server is already running on that port?`;

function detectLevel(line: string): LogLevel {
  if (
    /\/ERROR\]|\[ERROR\]|Exception|Error:|FAILED TO BIND|Caused by:/i.test(line)
  ) {
    return "error";
  }
  if (/\/WARN\]|\[WARN\]|Can't keep up!/i.test(line)) {
    return "warn";
  }
  return "info";
}

export function analyzeLog(raw: string): LogReport {
  const split = raw.replace(/\r\n/g, "\n").split("\n");
  const lines: LogLine[] = [];
  let errorCount = 0;
  let warnCount = 0;

  const diagnoses: Diagnosis[] = [];
  const seen = new Set<string>();

  const pushDiagnosis = (d: Diagnosis) => {
    if (seen.has(d.id)) return;
    seen.add(d.id);
    diagnoses.push(d);
  };

  split.forEach((text, i) => {
    const number = i + 1;
    const level = detectLevel(text);
    if (text.trim()) {
      lines.push({ number, level, text });
      if (level === "error") errorCount++;
      if (level === "warn") warnCount++;
    }

    if (/FAILED TO BIND TO PORT/i.test(text)) {
      pushDiagnosis({
        id: "port-bind",
        severity: "error",
        title: "Port already in use",
        detail: "Another server process is already using this port (or server-ip in server.properties is misconfigured).",
        line: number,
      });
    }

    if (/UnsupportedClassVersionError/i.test(text)) {
      pushDiagnosis({
        id: "java-version",
        severity: "error",
        title: "Java version mismatch",
        detail: "A plugin was compiled for a newer Java runtime. Upgrade your server's JDK (e.g. Java 21 / 25).",
        line: number,
      });
    }

    if (/OutOfMemoryError/i.test(text)) {
      pushDiagnosis({
        id: "oom",
        severity: "error",
        title: "Out of Memory (RAM exhausted)",
        detail: "Increase -Xmx in your start script or check for chunk/plugin memory leaks.",
        line: number,
      });
    }

    const depMatch = text.match(/Unknown\/missing dependency plugins:\s*\[([^\]]+)\]/i);
    if (depMatch) {
      pushDiagnosis({
        id: `missing-dep-${depMatch[1]}`,
        severity: "error",
        title: `Missing plugin dependency: ${depMatch[1]}`,
        detail: `Install ${depMatch[1]} into your plugins/ folder so dependent plugins can load.`,
        line: number,
      });
    }

    const enableMatch = text.match(/Error occurred while enabling\s+([^\s(]+)/i);
    if (enableMatch) {
      pushDiagnosis({
        id: `plugin-enable-${enableMatch[1]}`,
        severity: "error",
        title: `Plugin failed to enable: ${enableMatch[1]}`,
        detail: `Check if ${enableMatch[1]} supports your server software & Minecraft version.`,
        line: number,
      });
    }

    if (/InvalidConfigurationException|ScannerException|ParserException/i.test(text)) {
      pushDiagnosis({
        id: "invalid-yaml",
        severity: "error",
        title: "Corrupt YAML config file",
        detail: "One of your plugin .yml files has invalid indentation, tabs, or unclosed quotes. Check it in YAML Validator.",
        line: number,
      });
    }

    if (/Can't keep up!.*Running\s+(\d+)ms/i.test(text)) {
      pushDiagnosis({
        id: "tps-overload",
        severity: "warn",
        title: "Server tick overload (TPS drop)",
        detail: "The server fell behind 20 TPS. Lower simulation-distance or profile entities/plugins with Spark.",
        line: number,
      });
    }
  });

  return { lines, errorCount, warnCount, diagnoses };
}
