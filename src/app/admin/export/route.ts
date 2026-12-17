import { getAdmin } from "@/lib/admin";
import { prisma } from "@/lib/db";
import { experienceLabel, pathwayLabel } from "@/lib/options";
import { readFilters, waitlistWhere } from "@/lib/waitlist-query";

/** CSV of the waitlist, honouring the same filters as the admin page. */
export async function GET(req: Request) {
  if (!(await getAdmin())) return new Response("Not signed in.", { status: 401 });

  const sp = Object.fromEntries(new URL(req.url).searchParams);
  const rows = await prisma.waitlistSignup.findMany({
    where: waitlistWhere(readFilters(sp)),
    orderBy: { createdAt: "desc" },
  });

  const header = ["Name", "Email", "Pathway", "Pathway note", "Experience", "Joined", "Contacted", "Contacted on"];
  const lines = rows.map((r) =>
    [
      r.name,
      r.email,
      pathwayLabel(r.pathway),
      r.pathwayNote ?? "",
      experienceLabel(r.experience),
      r.createdAt.toISOString().slice(0, 10),
      r.contacted ? "Yes" : "No",
      r.contactedAt ? r.contactedAt.toISOString().slice(0, 10) : "",
    ]
      .map(cell)
      .join(","),
  );
  // Leading BOM so Excel opens accented names correctly.
  const csv = "﻿" + [header.map(cell).join(","), ...lines].join("\r\n") + "\r\n";
  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="reformed-waitlist-${stamp}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}

/** Quote a cell, and stop spreadsheet apps treating a value as a formula. */
function cell(v: string): string {
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return `"${safe.replace(/"/g, '""')}"`;
}
