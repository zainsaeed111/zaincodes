import { NextResponse } from "next/server";

/**
 * Deprecated: this used to ping the DB to keep Neon warm, which burns the
 * free monthly compute allowance. It now returns ok WITHOUT touching the
 * database, so any external cron still calling it is harmless.
 * Cold starts after scale-to-zero are only a few hundred ms.
 */
export async function GET(request: Request) {
  const expected = process.env.CRON_SECRET?.trim();
  if (expected) {
    const auth = request.headers.get("authorization") || "";
    if (auth !== `Bearer ${expected}`) {
      return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
    }
  }
  return NextResponse.json({
    ok: true,
    keepAlive: false,
    database: "not probed (Neon scale-to-zero preserved)",
    time: new Date().toISOString(),
  });
}
