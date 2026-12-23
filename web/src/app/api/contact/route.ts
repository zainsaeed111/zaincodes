import { NextRequest } from "next/server";
import { z } from "zod";
import { ensureSchema, getDb } from "@/db/client";
import { contactMessages } from "@/db/schema";
import { apiError, apiOk, fromZodError, handleRouteError } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";

const cleanLine = (max: number) =>
  z
    .string()
    .transform((v) => v.replace(/[\r\n]+/g, " ").trim().slice(0, max));

const schema = z.object({
  name: cleanLine(80).pipe(z.string().min(2).max(80)),
  email: cleanLine(120).pipe(z.string().email().max(120)),
  platform: cleanLine(80).optional(),
  existingStack: cleanLine(120).optional(),
  budget: cleanLine(80).optional(),
  message: z.string().trim().min(10).max(5000),
  website: z.string().max(200).optional(),
  leadId: cleanLine(24).optional(),
  sourcePage: cleanLine(200).optional(),
  utmSource: cleanLine(100).optional(),
  utmMedium: cleanLine(100).optional(),
  utmCampaign: cleanLine(100).optional(),
  utmContent: cleanLine(100).optional(),
});

function makeLeadId() {
  const d = new Date();
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(
    d.getUTCDate(),
  ).padStart(2, "0")}`;
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ZC-${ymd}-${suffix}`;
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    p,
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), ms)),
  ]);
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const limited = rateLimit(`contact:${ip}`, 5, 15 * 60 * 1000);
    if (!limited.allowed)
      return apiError(
        "RATE_LIMITED",
        "Too many messages from this connection. Please WhatsApp me instead: +92 304 9057852.",
      );

    let payload: unknown;
    try {
      payload = await req.json();
    } catch {
      return apiError("BAD_REQUEST", "Invalid JSON payload.");
    }

    const parsed = schema.safeParse(payload);
    if (!parsed.success) return fromZodError(parsed.error);
    if (parsed.data.website?.trim()) {
      // Bot filled honeypot — pretend success without storing or emailing.
      return apiOk({ received: true });
    }

    const data = parsed.data;
    const leadId = /^ZC-\d{8}-[A-Z0-9]{4}$/.test(data.leadId || "") ? data.leadId! : makeLeadId();
    const projectType = data.platform || "unspecified";

    // 1) DB first, but NEVER block the lead on it (Neon may be paused).
    let dbOk = false;
    try {
      await withTimeout(
        (async () => {
          await ensureSchema();
          const db = getDb();
          await db.insert(contactMessages).values({
            name: data.name,
            email: data.email,
            platform: data.platform || null,
            existingStack: data.existingStack || null,
            budget: data.budget || null,
            message: data.message,
            status: "new",
          });
        })(),
        5000,
      );
      dbOk = true;
    } catch {
      dbOk = false;
    }

    // 2) Email ALWAYS, regardless of DB result. Missing provider key = email_ok false.
    let emailOk = false;
    const resendKey = process.env.RESEND_API_KEY?.trim();
    const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || "iamzainofficial4211@gmail.com";
    if (resendKey) {
      const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim() || "ZainCodes <onboarding@resend.dev>";
      const utm = [
        `utm_source=${data.utmSource || ""}`,
        `utm_medium=${data.utmMedium || ""}`,
        `utm_campaign=${data.utmCampaign || ""}`,
        `utm_content=${data.utmContent || ""}`,
      ].join(" ");
      const text = [
        `Lead: ${leadId}`,
        `Name: ${data.name}`,
        `Email: ${data.email}`,
        `Project type: ${projectType}`,
        data.budget ? `Budget: ${data.budget}` : null,
        data.existingStack ? `Existing stack: ${data.existingStack}` : null,
        "",
        "Requirements:",
        data.message,
        "",
        `Source page: ${data.sourcePage || "(unknown)"}`,
        `UTM: ${utm}`,
        `DB saved: ${dbOk ? "yes" : "no"}`,
      ]
        .filter((line): line is string => line !== null)
        .join("\n");
      try {
        const mailRes = await withTimeout(
          fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${resendKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              from: fromEmail,
              to: [toEmail],
              reply_to: data.email,
              subject: `[ZainCodes Lead ${leadId}] ${projectType} — ${data.name}`,
              text,
            }),
          }),
          8000,
        );
        emailOk = mailRes.ok;
      } catch {
        emailOk = false;
      }
    }

    console.log(
      JSON.stringify({
        lead_id: leadId,
        db_ok: dbOk,
        email_ok: emailOk,
        project_type: projectType,
        source_page: data.sourcePage || "",
        ts: new Date().toISOString(),
      }),
    );

    if (dbOk || emailOk) {
      return apiOk({
        received: true,
        lead_id: leadId,
        db_saved: dbOk,
        delivery: emailOk ? "queued" : "stored_only",
      });
    }
    return apiError(
      "INTERNAL",
      "Something went wrong on my side — please send it on WhatsApp or email so it isn't lost.",
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
