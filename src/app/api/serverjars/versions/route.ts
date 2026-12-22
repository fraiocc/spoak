import { NextResponse } from "next/server";

const MANIFEST_URL = "https://piston-meta.mojang.com/mc/game/version_manifest_v2.json";

interface ManifestResponse {
  versions: Array<{ id: string; type: string }>;
}

export async function GET() {
  try {
    const res = await fetch(MANIFEST_URL, {
      headers: { "User-Agent": "Spoak/2.0" },
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      return NextResponse.json({ error: "Mojang manifest fetch failed" }, { status: 502 });
    }

    const data = (await res.json()) as ManifestResponse;
    const versions = data.versions
      .filter((v) => v.type === "release")
      .map((v) => v.id);

    return NextResponse.json(
      { versions },
      {
        headers: {
          "Cache-Control": "public, s-maxage=7200, stale-while-revalidate=86400",
        },
      }
    );
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message || "Failed to fetch versions" },
      { status: 500 }
    );
  }
}
