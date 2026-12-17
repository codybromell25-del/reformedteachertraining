import type { Prisma } from "@prisma/client";
import { PATHWAYS } from "@/lib/options";

export type WaitlistFilters = { q: string; pathway: string; status: string };

export function readFilters(sp: Record<string, string | string[] | undefined>): WaitlistFilters {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const pathway = one(sp.pathway);
  const status = one(sp.status);
  return {
    q: one(sp.q).trim().slice(0, 100),
    pathway: PATHWAYS.some((p) => p.value === pathway) ? pathway : "",
    status: status === "new" || status === "contacted" ? status : "",
  };
}

export function waitlistWhere(f: WaitlistFilters): Prisma.WaitlistSignupWhereInput {
  const where: Prisma.WaitlistSignupWhereInput = {};
  if (f.q) {
    where.OR = [
      { name: { contains: f.q, mode: "insensitive" } },
      { email: { contains: f.q, mode: "insensitive" } },
    ];
  }
  if (f.pathway) where.pathway = f.pathway as Prisma.WaitlistSignupWhereInput["pathway"];
  if (f.status === "new") where.contacted = false;
  if (f.status === "contacted") where.contacted = true;
  return where;
}

export function filtersToQuery(f: WaitlistFilters): string {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.pathway) p.set("pathway", f.pathway);
  if (f.status) p.set("status", f.status);
  const s = p.toString();
  return s ? `?${s}` : "";
}
