import { NextResponse } from "next/server";

const MANIFEST_URL = "https://piston-meta.mojang.com/mc/game/version_manifest_v2.json";

interface ManifestVersion {
  id: string;
  type: string;
}

interface Manifest {
  versions: ManifestVersion[];
}

export async function GET() {
  try {
    const res = await fetch(MANIFEST_URL, {
      headers: {
        "User-Agent": "Spoak-Next/1.0",
      },
      next: { revalidate: 7200 }, // 2 hours Next.js cache
    });

    if (!res.ok) {
      return NextResponse.json({ error: "Mojang manifest fetch failed" }, { status: 502 });
    }

    const data: Manifest = await res.json();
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
