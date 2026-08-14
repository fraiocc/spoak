import { NextRequest, NextResponse } from "next/server";
import { validateVersion } from "@/app/api/_utils/validators";

interface PaperBuild {
  id: number;
  channel: string;
  downloads: Record<string, { name?: string; url?: string }>;
}

function isSafePaperUrl(url: string): boolean {
  return (
    url.startsWith("https://fill.papermc.io/") ||
    url.startsWith("https://fill-data.papermc.io/") ||
    url.startsWith("https://api.papermc.io/")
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
    const url = `https://fill.papermc.io/v3/projects/paper/versions/${encodeURIComponent(version)}/builds`;
    const res = await fetch(url, {
      headers: { "User-Agent": "Spoak-Next/1.0" },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return NextResponse.json({ error: `Paper API error: ${res.status}` }, { status: res.status });
    }

    const builds: PaperBuild[] = await res.json();
    const result = builds
      .map((b) => {
        const download = b.downloads?.["server:default"] || b.downloads?.["application"];
        const download_url = download?.url;
        if (!download_url || !isSafePaperUrl(download_url)) return null;

        return {
          version,
          build: String(b.id),
          channel: (b.channel || "stable").toLowerCase(),
          download_url,
        };
      })
      .filter(Boolean);

    if (result.length === 0) {
      return NextResponse.json({ error: `No builds found for version ${version}` }, { status: 404 });
    }

    return NextResponse.json(
      { builds: result },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message || "Failed to fetch Paper builds" },
      { status: 500 }
    );
  }
}
