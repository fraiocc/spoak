import { NextRequest, NextResponse } from "next/server";
import { pingMinecraftServer } from "@/app/api/_utils/mcping";

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const host = (searchParams.get("host") || "").trim();
  const rawPort = searchParams.get("port");
  const port = rawPort ? parseInt(rawPort, 10) : 25565;

  if (!host) {
    return NextResponse.json({ error: "host is required" }, { status: 400 });
  }

  if (isNaN(port) || port <= 0 || port > 65535) {
    return NextResponse.json({ error: "Invalid port (must be 1-65535)" }, { status: 400 });
  }

  const lowerHost = host.toLowerCase();
  if (
    lowerHost === "localhost" ||
    lowerHost === "127.0.0.1" ||
    lowerHost === "0.0.0.0" ||
    lowerHost.endsWith(".internal") ||
    lowerHost.endsWith(".local")
  ) {
    return NextResponse.json({ error: "Forbidden host" }, { status: 403 });
  }

  try {
    const status = await pingMinecraftServer(host, port);
    return NextResponse.json(status, {
      headers: {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message || "Failed to ping server" },
      { status: 500 }
    );
  }
}
