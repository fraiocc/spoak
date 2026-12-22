import { NextRequest, NextResponse } from "next/server";

function isAllowedTextureUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return (
      (parsed.protocol === "https:" || parsed.protocol === "http:") &&
      parsed.hostname === "textures.minecraft.net"
    );
  } catch {
    return false;
  }
}

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url") || "";
  if (!isAllowedTextureUrl(url)) {
    return NextResponse.json({ error: "Invalid texture URL" }, { status: 400 });
  }

  try {
    const safeUrl = url.replace(/^http:\/\//, "https://");
    const res = await fetch(safeUrl, {
      headers: { "User-Agent": "Spoak/2.0" },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) {
      return NextResponse.json({ error: "Texture fetch failed" }, { status: 502 });
    }
    const buf = await res.arrayBuffer();
    return new NextResponse(buf, {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to load texture" }, { status: 500 });
  }
}
