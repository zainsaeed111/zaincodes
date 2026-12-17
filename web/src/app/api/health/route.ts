import { NextResponse } from "next/server";
import { SCHEMA_VERSION, hasExternalPostgres } from "@/db/client";
import { storageDriverName, storageIsDurable } from "@/lib/storage";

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
      // Local disk inside the deploy dir is wiped on redeploy; uploads
      // also keep a DB bytea copy, so media survives either way.
      durable: storageIsDurable(),
      dbFallback: true,
    },
    productionPersistenceReady: hasExternalPostgres(),
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || null,
    time: new Date().toISOString(),
  });
}
