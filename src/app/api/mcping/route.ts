import { NextRequest, NextResponse } from "next/server";
import { pingMinecraftServer } from "@/app/api/_utils/mcping";
import { isForbiddenHost } from "@/app/api/_utils/validators";

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const rawHost = (searchParams.get("host") || "").trim();

  if (!rawHost) {
    return NextResponse.json({ error: "host is required" }, { status: 400 });
  }

  let host = rawHost;
  let port = 25565;

  const rawPort = searchParams.get("port");
  if (rawPort) {
    port = Number.parseInt(rawPort, 10);
  } else if (rawHost.includes(":")) {
    const [h, p] = rawHost.split(":");
    host = h;
    port = Number.parseInt(p, 10);
  }

  if (!host || Number.isNaN(port) || port <= 0 || port > 65535) {
    return NextResponse.json({ error: "Invalid host or port" }, { status: 400 });
  }

  if (isForbiddenHost(host)) {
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
