import { neon } from "@neondatabase/serverless";
import { ensureSchema, getPGlite, hasExternalPostgres } from "../src/db/client";
import { applySpecMigration } from "../src/db/spec-sync";

async function main() {
  await ensureSchema({ resolveBindings: false });
  if (hasExternalPostgres()) {
    const sql = neon(process.env.DATABASE_URL!.trim());
    await applySpecMigration({
      async exec(text: string) {
        const parts = text
          .split(";")
          .map((s) => s.trim())
          .filter((s) => s.length > 0 && !s.startsWith("--"));
        for (const part of parts) await sql.query(part);
      },
      async query<T extends Record<string, unknown> = Record<string, unknown>>(text: string, params: unknown[] = []) {
        const result = await sql.query(text, params as (string | number | boolean | null)[]);
        const rows = (Array.isArray(result) ? result : (result as { rows?: T[] }).rows || []) as T[];
        return { rows };
      },
    });
    console.log("[sync-spec-db] Synced approved spec data + Beep to external Postgres.");
  } else {
    const pglite = getPGlite();
    await applySpecMigration({
      async exec(text: string) {
        await pglite.exec(text);
      },
      async query<T extends Record<string, unknown> = Record<string, unknown>>(text: string, params: unknown[] = []) {
        const result = await pglite.query<T>(text, params);
        return { rows: result.rows };
      },
    });
    console.log("[sync-spec-db] Synced approved spec data + Beep to local PGlite.");
    await pglite.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
