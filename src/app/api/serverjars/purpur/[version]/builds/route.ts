import { NextRequest, NextResponse } from "next/server";
import { validateVersion } from "@/app/api/_utils/validators";

interface PurpurResponse {
  builds: {
    all: string[];
    latest: string;
  };
}

const BASE = "https://api.purpurmc.org/v2/purpur";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ version: string }> }
) {
  const { version } = await params;

  if (!validateVersion(version)) {
    return NextResponse.json({ error: "Invalid version format" }, { status: 400 });
  }

  try {
    const url = `${BASE}/${encodeURIComponent(version)}`;
    const res = await fetch(url, {
      headers: { "User-Agent": "Spoak-Next/1.0" },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return NextResponse.json({ error: `Purpur API error: ${res.status}` }, { status: res.status });
    }

    const data: PurpurResponse = await res.json();
    const builds = (data.builds?.all || [])
      .slice()
      .reverse()
      .map((b) => ({
        version,
        build: String(b),
        channel: "stable",
        download_url: `${BASE}/${version}/${b}/download`,
      }));

    if (builds.length === 0) {
      return NextResponse.json({ error: `No builds found for Purpur ${version}` }, { status: 404 });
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
      { error: (error as Error).message || "Failed to fetch Purpur builds" },
      { status: 500 }
    );
  }
}
