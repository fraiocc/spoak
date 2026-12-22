import { NextRequest, NextResponse } from "next/server";
import { validateUsername } from "@/app/api/_utils/validators";

interface MojangIdResponse {
  id: string;
  name: string;
}

interface SessionProfile {
  id: string;
  name: string;
  properties?: Array<{ name: string; value: string }>;
}

interface TexturesPayload {
  textures?: {
    SKIN?: { url: string; metadata?: { model?: string } };
    CAPE?: { url: string };
  };
}

function formatUuid(raw: string): string {
  if (raw.length !== 32) return raw;
  return `${raw.slice(0, 8)}-${raw.slice(8, 12)}-${raw.slice(12, 16)}-${raw.slice(16, 20)}-${raw.slice(20, 32)}`;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;
  const trimmed = (username || "").trim();

  if (!validateUsername(trimmed)) {
    return NextResponse.json({ error: "Invalid username format" }, { status: 400 });
  }

  try {
    const idResp = await fetch(
      `https://api.mojang.com/users/profiles/minecraft/${encodeURIComponent(trimmed)}`,
      {
        headers: { "User-Agent": "Spoak/2.0" },
        signal: AbortSignal.timeout(6000),
      }
    );

    if (idResp.status === 404) {
      return NextResponse.json({ error: `Player '${trimmed}' not found` }, { status: 404 });
    }
    if (!idResp.ok) {
      return NextResponse.json({ error: "Mojang API error" }, { status: 502 });
    }

    const idData = (await idResp.json()) as MojangIdResponse;
    const uuid = idData.id;

    const sessionResp = await fetch(
      `https://sessionserver.mojang.com/session/minecraft/profile/${uuid}`,
      {
        headers: { "User-Agent": "Spoak/2.0" },
        signal: AbortSignal.timeout(6000),
      }
    );

    if (!sessionResp.ok) {
      return NextResponse.json({ error: "Mojang session server error" }, { status: 502 });
    }

    const session = (await sessionResp.json()) as SessionProfile;
    const texturesProp = session.properties?.find((p) => p.name === "textures");

    let skin_url: string | null = null;
    let cape_url: string | null = null;
    let skin_model = "classic";

    if (texturesProp?.value) {
      try {
        const decoded = Buffer.from(texturesProp.value, "base64").toString("utf-8");
        const payload = JSON.parse(decoded) as TexturesPayload;
        skin_url = payload.textures?.SKIN?.url || null;
        cape_url = payload.textures?.CAPE?.url || null;
        skin_model = payload.textures?.SKIN?.metadata?.model || "classic";
      } catch {
        return NextResponse.json({
          uuid,
          uuid_formatted: formatUuid(uuid),
          username: session.name,
          skin_url: null,
          cape_url: null,
          skin_model: "classic",
        });
      }
    }

    return NextResponse.json(
      {
        uuid,
        uuid_formatted: formatUuid(uuid),
        username: session.name,
        skin_url,
        cape_url,
        skin_model,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
        },
      }
    );
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message || "Failed to fetch player profile" },
      { status: 500 }
    );
  }
}
