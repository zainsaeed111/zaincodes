import { NextResponse } from "next/server";
import { SCHEMA_VERSION, hasExternalPostgres } from "@/db/client";
import { storageDriverName } from "@/lib/storage";

/**
 * Liveness only — deliberately does NOT touch the database.
 * A DB ping here (uptime monitors hit this often) keeps Neon compute
 * awake and burns the free monthly allowance.
 */
export async function GET() {
  const storage = storageDriverName();
  return NextResponse.json({
    ok: true,
    service: "zaincodes-web",
    schemaVersion: SCHEMA_VERSION,
    database: {
      driver: hasExternalPostgres() ? "postgres" : "pglite",
      detail: "not probed (liveness only)",
    },
    storage: {
      driver: storage,
      durable: storage === "s3" || storage === "r2",
    },
    productionPersistenceReady:
      hasExternalPostgres() && (storage === "s3" || storage === "r2"),
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || null,
    time: new Date().toISOString(),
  });
}
