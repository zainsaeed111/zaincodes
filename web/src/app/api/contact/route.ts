import { NextRequest } from "next/server";
import { z } from "zod";
import { ensureSchema, getDb } from "@/db/client";
import { contactMessages } from "@/db/schema";
import { apiError, apiOk, fromZodError, handleRouteError } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  platform: z.string().trim().max(80).optional(),
  existingStack: z.string().trim().max(200).optional(),
  budget: z.string().trim().max(80).optional(),
  message: z.string().trim().min(10).max(5000),
  website: z.string().max(200).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const limited = rateLimit(`contact:${ip}`, 5, 15 * 60 * 1000);
    if (!limited.allowed) return apiError("RATE_LIMITED", "Too many messages. Try again later.");

    let payload: unknown;
    try {
      payload = await req.json();
    } catch {
      return apiError("BAD_REQUEST", "Invalid JSON payload.");
    }

    const parsed = schema.safeParse(payload);
    if (!parsed.success) return fromZodError(parsed.error);
    if (parsed.data.website?.trim()) {
      // Bot filled honeypot — pretend success without storing.
      return apiOk({ received: true });
    }

    await ensureSchema();
    const db = getDb();
    await db.insert(contactMessages).values({
      name: parsed.data.name,
      email: parsed.data.email,
      platform: parsed.data.platform || null,
      existingStack: parsed.data.existingStack || null,
      budget: parsed.data.budget || null,
      message: parsed.data.message,
      status: "new",
    });

    const resendKey = process.env.RESEND_API_KEY?.trim();
    const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || "iamzainofficial4211@gmail.com";
    if (resendKey) {
      const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim() || "ZainCodes <onboarding@resend.dev>";
      const summaryLines = [
        `Name: ${parsed.data.name}`,
        `Email: ${parsed.data.email}`,
        `Project type: ${parsed.data.platform || "unspecified"}`,
        `Existing stack: ${parsed.data.existingStack || "unspecified"}`,
        `Budget: ${parsed.data.budget || "unspecified"}`,
        "",
        parsed.data.message,
      ];
      try {
        const mailRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [toEmail],
            reply_to: parsed.data.email,
            subject: `New portfolio inquiry from ${parsed.data.name}`,
            text: summaryLines.join("\n"),
          }),
        });
        if (mailRes.ok) {
          return apiOk({ received: true, delivery: "queued" });
        }
      } catch {
        // Fallback cleanly to stored_only when email transport is unavailable.
      }
    }

    return apiOk({
      received: true,
      delivery: "stored_only",
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
