import { NextRequest, NextResponse } from "next/server";
import { validateVersion } from "@/app/api/_utils/validators";

interface LeafBuild {
  build: number;
  channel: string;
  downloads: {
    primary: {
      name: string;
    };
  };
}

interface LeafBuildsResponse {
  builds: LeafBuild[];
}

const BASE = "https://api.leafmc.one/v2/projects/leaf";

function isSafeFilename(name: string): boolean {
  return (
    Boolean(name) &&
    name.length <= 128 &&
    /^[a-zA-Z0-9._-]+$/.test(name)
  );
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ version: string }> }
) {
  const { version } = await params;

  if (!validateVersion(version)) {
    return NextResponse.json({ error: "Invalid version format" }, { status: 400 });
  }

  try {
    const url = `${BASE}/versions/${encodeURIComponent(version)}/builds`;
    const res = await fetch(url, {
      headers: { "User-Agent": "Spoak-Next/1.0" },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return NextResponse.json({ error: `Leaf API error: ${res.status}` }, { status: res.status });
    }

    const data: LeafBuildsResponse = await res.json();
    const builds = (data.builds || [])
      .slice()
      .reverse()
      .map((b) => {
        const name = b.downloads?.primary?.name;
        if (!name || !isSafeFilename(name)) return null;

        return {
          version,
          build: String(b.build),
          channel: (b.channel || "stable").toLowerCase(),
          download_url: `${BASE}/versions/${version}/builds/${b.build}/downloads/${name}`,
        };
      })
      .filter(Boolean);

    if (builds.length === 0) {
      return NextResponse.json({ error: `No Leaf builds for version ${version}` }, { status: 404 });
    }

    return NextResponse.json(
      { builds },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message || "Failed to fetch Leaf builds" },
      { status: 500 }
    );
  }
}
