import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  CONSENT_TEXT,
  EMAIL_RE,
  EXPERIENCE,
  PATHWAYS,
  normaliseEmail,
  type ExperienceValue,
  type PathwayValue,
} from "@/lib/options";

/**
 * Public waitlist signup.
 *
 * Body: { name, email, pathway, pathwayNote, experience, website, elapsed }
 *   pathwayNote — optional free text, kept only when pathway is UNSURE.
 *   website — a hidden field people never see. Bots fill it in.
 *   elapsed — milliseconds the form was open. Under 1.5 s is a bot.
 * Bots get the same success reply as people, so they learn nothing.
 *
 * Joining twice with one email updates the first row instead of adding
 * a duplicate, and the reply says so.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 400 });
  }

  const looksLikeBot =
    (typeof body.website === "string" && body.website.trim() !== "") ||
    (typeof body.elapsed === "number" && body.elapsed < 1500);
  if (looksLikeBot) return NextResponse.json({ ok: true, already: false });

  const name = typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ") : "";
  const email = typeof body.email === "string" ? normaliseEmail(body.email) : "";
  const pathway = PATHWAYS.find((p) => p.value === body.pathway)?.value;
  const experience = EXPERIENCE.find((e) => e.value === body.experience)?.value;
  const rawNote = typeof body.pathwayNote === "string" ? body.pathwayNote.trim() : "";
  const pathwayNote = pathway === "UNSURE" && rawNote ? rawNote : null;

  const fieldErrors: Record<string, string> = {};
  if (!name) fieldErrors.name = "Please add your name.";
  else if (name.length > 120) fieldErrors.name = "That name is too long.";
  if (!EMAIL_RE.test(email) || email.length > 254) fieldErrors.email = "Please check your email address.";
  if (!pathway) fieldErrors.pathway = "Please choose a pathway.";
  if (!experience) fieldErrors.experience = "Please choose your experience.";
  if (pathwayNote && pathwayNote.length > 500) fieldErrors.pathwayNote = "Please keep that under 500 characters.";
  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json({ error: "Please check the form.", fieldErrors }, { status: 400 });
  }

  try {
    const existing = await prisma.waitlistSignup.findUnique({
      where: { email },
      select: { id: true },
    });
    const data = {
      name,
      pathway: pathway as PathwayValue,
      pathwayNote,
      experience: experience as ExperienceValue,
      consentText: CONSENT_TEXT,
    };
    await prisma.waitlistSignup.upsert({
      where: { email },
      create: { email, ...data },
      update: data,
    });
    return NextResponse.json({ ok: true, already: !!existing });
  } catch (e) {
    console.error("[waitlist] save failed:", e instanceof Error ? e.message : e);
    return NextResponse.json(
      { error: "We couldn't save that just now. Please try again in a minute." },
      { status: 500 },
    );
  }
}
