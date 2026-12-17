/**
 * Waitlist choices, shared by the public form (browser) and the API and
 * admin pages (server). Values match the database enums in schema.prisma.
 */
export const PATHWAYS = [
  { value: "MAT", label: "On the mat" },
  { value: "REFORMER", label: "On the reformer" },
  { value: "COMPREHENSIVE", label: "Both" },
  { value: "UNSURE", label: "Not sure yet" },
] as const;

export const EXPERIENCE = [
  { value: "REGULAR", label: "I take classes regularly" },
  { value: "OCCASIONAL", label: "I take classes now and then" },
  { value: "TEACHER", label: "I already teach" },
  { value: "NEW", label: "I'm new to Pilates" },
] as const;

export type PathwayValue = (typeof PATHWAYS)[number]["value"];
export type ExperienceValue = (typeof EXPERIENCE)[number]["value"];

export const pathwayLabel = (v: string) =>
  PATHWAYS.find((p) => p.value === v)?.label ?? v;
export const experienceLabel = (v: string) =>
  EXPERIENCE.find((e) => e.value === v)?.label ?? v;

/** Shown under the form and saved with each signup as a record of what they agreed to. */
export const CONSENT_TEXT =
  "We'll only email you about Reformed Teacher Training. Unsubscribe any time.";

/** Lower-cased, trimmed, and NFKC-normalised so look-alike characters match. */
export function normaliseEmail(raw: string): string {
  return raw.normalize("NFKC").trim().toLowerCase();
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
