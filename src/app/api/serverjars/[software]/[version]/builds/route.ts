import { NextRequest, NextResponse } from "next/server";
import { validateVersion } from "@/app/api/_utils/validators";

export interface JarBuild {
  version: string;
  build: string;
  channel: string;
  download_url: string;
}

const VALID_SOFTWARE = new Set(["paper", "folia", "purpur", "leaf"]);

function isSafePaperUrl(url: string): boolean {
  return (
    url.startsWith("https://fill.papermc.io/") ||
    url.startsWith("https://fill-data.papermc.io/") ||
    url.startsWith("https://api.papermc.io/")
  );
}

function isSafeFilename(name: string): boolean {
  return Boolean(name) && name.length <= 128 && /^[a-zA-Z0-9._-]+$/.test(name);
}

async function fetchFillBuilds(project: "paper" | "folia", version: string): Promise<JarBuild[]> {
  const url = `https://fill.papermc.io/v3/projects/${project}/versions/${encodeURIComponent(version)}/builds`;
  const res = await fetch(url, {
    headers: { "User-Agent": "Spoak/2.0" },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) return [];

  const builds = (await res.json()) as Array<{
    id: number;
    channel?: string;
    downloads?: Record<string, { url?: string }>;
  }>;

  return builds
    .map((b) => {
      const dl = b.downloads?.["server:default"] || b.downloads?.["application"];
      const downloadUrl = dl?.url;
      if (!downloadUrl || !isSafePaperUrl(downloadUrl)) return null;
      return {
        version,
        build: String(b.id),
        channel: (b.channel || "stable").toLowerCase(),
        download_url: downloadUrl,
      };
    })
    .filter((item): item is JarBuild => item !== null);
}

async function fetchPurpurBuilds(version: string): Promise<JarBuild[]> {
  const base = "https://api.purpurmc.org/v2/purpur";
  const res = await fetch(`${base}/${encodeURIComponent(version)}`, {
    headers: { "User-Agent": "Spoak/2.0" },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) return [];

  const data = (await res.json()) as { builds?: { all?: string[] } };
  return (data.builds?.all ?? [])
    .slice()
    .reverse()
    .map((b) => ({
      version,
      build: String(b),
      channel: "stable",
      download_url: `${base}/${version}/${b}/download`,
    }));
}

async function fetchLeafBuilds(version: string): Promise<JarBuild[]> {
  const base = "https://api.leafmc.one/v2/projects/leaf";
  const res = await fetch(`${base}/versions/${encodeURIComponent(version)}/builds`, {
    headers: { "User-Agent": "Spoak/2.0" },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) return [];

  const data = (await res.json()) as {
    builds?: Array<{
      build: number;
      channel?: string;
      downloads?: { primary?: { name?: string } };
    }>;
  };

  return (data.builds ?? [])
    .slice()
    .reverse()
    .map((b) => {
      const name = b.downloads?.primary?.name;
      if (!name || !isSafeFilename(name)) return null;
      return {
        version,
        build: String(b.build),
        channel: (b.channel || "stable").toLowerCase(),
        download_url: `${base}/versions/${version}/builds/${b.build}/downloads/${name}`,
      };
    })
    .filter((item): item is JarBuild => item !== null);
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ software: string; version: string }> }
) {
  const { software, version } = await params;
  const sw = software.toLowerCase();

  if (!VALID_SOFTWARE.has(sw)) {
    return NextResponse.json({ error: "Unsupported software" }, { status: 400 });
  }

  if (!validateVersion(version)) {
    return NextResponse.json({ error: "Invalid version format" }, { status: 400 });
  }

  try {
    let builds: JarBuild[] = [];
    if (sw === "paper" || sw === "folia") {
      builds = await fetchFillBuilds(sw, version);
    } else if (sw === "purpur") {
      builds = await fetchPurpurBuilds(version);
    } else if (sw === "leaf") {
      builds = await fetchLeafBuilds(version);
    }

    if (builds.length === 0) {
      return NextResponse.json({ builds: [] }, { status: 200 });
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
      { error: (error as Error).message || "Failed to fetch builds" },
      { status: 500 }
    );
  }
}
