import net from "net";
import dns from "dns/promises";

export interface ServerStatus {
  online: boolean;
  host: string;
  port: number;
  version: string | null;
  protocol: number | null;
  software: string | null;
  description: string | null;
  players_online: number | null;
  players_max: number | null;
  players: string[];
  favicon: string | null;
  latency_ms: number;
}

const TOTAL_TIMEOUT = 4000;
const MAX_FAVICON_SIZE = 32 * 1024;

const KNOWN_SOFTWARE = [
  "Paper",
  "Leaf",
  "Purpur",
  "Spigot",
  "CraftBukkit",
  "Folia",
  "Velocity",
  "Waterfall",
  "BungeeCord",
  "Fabric",
  "Forge",
];

function writeVarInt(value: number): Buffer {
  const bytes: number[] = [];
  let v = value;
  while (true) {
    let byte = v & 0x7f;
    v >>>= 7;
    if (v !== 0) byte |= 0x80;
    bytes.push(byte);
    if (v === 0) break;
  }
  return Buffer.from(bytes);
}

function writeString(str: string): Buffer {
  const strBuf = Buffer.from(str, "utf8");
  return Buffer.concat([writeVarInt(strBuf.length), strBuf]);
}

function readVarInt(buf: Buffer, offset: { pos: number }): number {
  let result = 0;
  let shift = 0;
  while (offset.pos < buf.length) {
    const b = buf[offset.pos++];
    result |= (b & 0x7f) << shift;
    if ((b & 0x80) === 0) break;
    shift += 7;
    if (shift >= 35) throw new Error("VarInt too long");
  }
  return result;
}

const COLOR_CODES: Record<string, string> = {
  black: "0",
  dark_blue: "1",
  dark_green: "2",
  dark_aqua: "3",
  dark_red: "4",
  dark_purple: "5",
  gold: "6",
  gray: "7",
  dark_gray: "8",
  blue: "9",
  green: "a",
  aqua: "b",
  red: "c",
  light_purple: "d",
  yellow: "e",
  white: "f",
};

interface McComponent {
  color?: string;
  bold?: boolean;
  italic?: boolean;
  underlined?: boolean;
  strikethrough?: boolean;
  text?: string;
  extra?: unknown[];
}

function extractDescription(val: unknown): string {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object") {
    const comp = val as McComponent;
    let res = "";
    if (comp.color) {
      if (comp.color.startsWith("#")) {
        res += `§${comp.color}`;
      } else if (COLOR_CODES[comp.color]) {
        res += `§${COLOR_CODES[comp.color]}`;
      }
    }
    if (comp.bold) res += "§l";
    if (comp.italic) res += "§o";
    if (comp.underlined) res += "§n";
    if (comp.strikethrough) res += "§m";
    if (comp.text) res += comp.text;
    if (Array.isArray(comp.extra)) {
      for (const part of comp.extra) {
        res += "§r" + extractDescription(part);
      }
    }
    return res;
  }
  return "";
}

function extractSoftware(versionName?: string | null): string | null {
  if (!versionName) return null;
  return KNOWN_SOFTWARE.find((sw) => versionName.includes(sw)) ?? null;
}

async function resolveMinecraftAddress(
  host: string,
  port: number
): Promise<{ targetHost: string; targetPort: number }> {
  if (port === 25565) {
    try {
      const records = await dns.resolveSrv(`_minecraft._tcp.${host}`);
      if (records.length > 0) {
        return { targetHost: records[0].name, targetPort: records[0].port };
      }
    } catch {
      return { targetHost: host, targetPort: port };
    }
  }
  return { targetHost: host, targetPort: port };
}

interface ExternalStatusResponse {
  online?: boolean;
  version?: { name_clean?: string; name_raw?: string; protocol?: number };
  software?: string;
  motd?: { raw?: string; clean?: string };
  players?: {
    online?: number;
    max?: number;
    list?: Array<{ name_clean?: string; name_raw?: string }>;
  };
  icon?: string;
  round_trip_latency?: number;
}

async function fetchExternalStatus(host: string, port: number): Promise<ServerStatus | null> {
  try {
    const target = port === 25565 ? host : `${host}:${port}`;
    const res = await fetch(
      `https://api.mcstatus.io/v2/status/java/${encodeURIComponent(target)}`,
      {
        headers: { "User-Agent": "Spoak/2.0" },
        signal: AbortSignal.timeout(3000),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as ExternalStatusResponse;
    if (!data.online) return null;

    const players = Array.isArray(data.players?.list)
      ? data.players.list.map((p) => p.name_clean || p.name_raw || "").filter(Boolean)
      : [];

    return {
      online: true,
      host,
      port,
      version: data.version?.name_clean || data.version?.name_raw || null,
      protocol: data.version?.protocol ?? null,
      software: data.software || extractSoftware(data.version?.name_raw),
      description: data.motd?.raw || data.motd?.clean || null,
      players_online: data.players?.online ?? null,
      players_max: data.players?.max ?? null,
      players,
      favicon: data.icon || null,
      latency_ms: data.round_trip_latency ?? 50,
    };
  } catch {
    return null;
  }
}

export async function pingMinecraftServer(host: string, port: number): Promise<ServerStatus> {
  const { targetHost, targetPort } = await resolveMinecraftAddress(host, port);

  const tcpResult = await new Promise<ServerStatus>((resolve) => {
    const start = Date.now();
    let isResolved = false;

    const finalize = (result: ServerStatus) => {
      if (!isResolved) {
        isResolved = true;
        resolve(result);
      }
    };

    const offlineStatus = (): ServerStatus => ({
      online: false,
      host,
      port,
      version: null,
      protocol: null,
      software: null,
      description: null,
      players_online: null,
      players_max: null,
      players: [],
      favicon: null,
      latency_ms: Date.now() - start,
    });

    const socket = new net.Socket();
    socket.setTimeout(TOTAL_TIMEOUT);

    let incomingBuffer = Buffer.alloc(0);

    socket.connect(targetPort, targetHost, () => {
      const latency = Date.now() - start;
      const portBuf = Buffer.alloc(2);
      portBuf.writeUInt16BE(targetPort);

      const handshakeBody = Buffer.concat([
        writeVarInt(0x00),
        writeVarInt(767),
        writeString(host),
        portBuf,
        writeVarInt(1),
      ]);

      const handshakePacket = Buffer.concat([
        writeVarInt(handshakeBody.length),
        handshakeBody,
      ]);
      const statusRequestPacket = Buffer.from([1, 0x00]);
      socket.write(Buffer.concat([handshakePacket, statusRequestPacket]));

      socket.on("data", (data) => {
        incomingBuffer = Buffer.concat([incomingBuffer, data]);

        try {
          const offset = { pos: 0 };
          const packetLen = readVarInt(incomingBuffer, offset);
          if (incomingBuffer.length < offset.pos + packetLen) return;

          readVarInt(incomingBuffer, offset);
          const jsonLen = readVarInt(incomingBuffer, offset);
          const jsonStr = incomingBuffer
            .subarray(offset.pos, offset.pos + jsonLen)
            .toString("utf8");

          socket.destroy();

          const json = JSON.parse(jsonStr) as {
            version?: { name?: string; protocol?: number };
            favicon?: string;
            players?: {
              online?: number;
              max?: number;
              sample?: Array<{ name?: string }>;
            };
            description?: unknown;
          };

          const versionName = json.version?.name || null;
          const favicon =
            json.favicon && json.favicon.length <= MAX_FAVICON_SIZE
              ? json.favicon
              : null;
          const players = Array.isArray(json.players?.sample)
            ? json.players.sample.map((p) => p.name || "").filter(Boolean)
            : [];

          finalize({
            online: true,
            host,
            port,
            version: versionName,
            protocol: json.version?.protocol ?? null,
            software: extractSoftware(versionName),
            description: extractDescription(json.description),
            players_online: json.players?.online ?? null,
            players_max: json.players?.max ?? null,
            players,
            favicon,
            latency_ms: latency,
          });
        } catch {
          return;
        }
      });
    });

    socket.on("timeout", () => {
      socket.destroy();
      finalize(offlineStatus());
    });

    socket.on("error", () => {
      socket.destroy();
      finalize(offlineStatus());
    });

    socket.on("close", () => {
      finalize(offlineStatus());
    });
  });

  if (tcpResult.online) return tcpResult;

  const fallback = await fetchExternalStatus(host, port);
  return fallback ?? tcpResult;
}
