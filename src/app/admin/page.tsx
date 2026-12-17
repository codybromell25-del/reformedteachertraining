import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { PATHWAYS, experienceLabel, pathwayLabel } from "@/lib/options";
import { filtersToQuery, readFilters, waitlistWhere } from "@/lib/waitlist-query";
import PathDot, { type DotKind } from "@/components/PathDot";
import RowActions from "@/components/admin/RowActions";

export const dynamic = "force-dynamic";

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default async function WaitlistPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const filters = readFilters(await searchParams);
  const where = waitlistWhere(filters);
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [rows, total, byPathway, notContacted, thisWeek] = await Promise.all([
    prisma.waitlistSignup.findMany({ where, orderBy: { createdAt: "desc" }, take: 1000 }),
    prisma.waitlistSignup.count(),
    prisma.waitlistSignup.groupBy({ by: ["pathway"], _count: { _all: true } }),
    prisma.waitlistSignup.count({ where: { contacted: false } }),
    prisma.waitlistSignup.count({ where: { createdAt: { gte: weekAgo } } }),
  ]);
  const countFor = (p: string) => byPathway.find((b) => b.pathway === p)?._count._all ?? 0;
  const filtered = !!(filters.q || filters.pathway || filters.status);
  const exportHref = `/admin/export${filtersToQuery(filters)}`;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h1 className="font-sans text-[44px] leading-none font-bold tracking-[-0.05em] lowercase">waitlist.</h1>
        <a
          href={exportHref}
          className="inline-flex h-11 items-center rounded-[3px] border border-ink px-5 text-[15px] font-semibold hover:bg-ink hover:text-paper"
        >
          Download CSV{filtered ? " of this view" : ""}
        </a>
      </div>

      {/* Key figures */}
      <dl className="mt-8 grid grid-cols-2 border-t-2 border-ink sm:grid-cols-3 lg:grid-cols-6">
        <Figure label="Total" value={total} />
        <Figure label="New this week" value={thisWeek} />
        <Figure label="Not contacted" value={notContacted} accent={notContacted > 0} />
        {PATHWAYS.filter((p) => p.value !== "UNSURE").map((p) => (
          <Figure key={p.value} label={p.label} value={countFor(p.value)} dot={p.value} />
        ))}
      </dl>
      {countFor("UNSURE") > 0 && (
        <p className="mt-3 text-[14px] text-mute">{countFor("UNSURE")} not sure yet.</p>
      )}

      {/* Filters: a plain GET form, so a filtered view can be bookmarked. */}
      <form className="mt-10 flex flex-wrap items-end gap-3" action="/admin">
        <label className="grow basis-60">
          <span className="mb-1.5 block text-[14px] text-mute">Search name or email</span>
          <input
            id="f-q"
            name="q"
            defaultValue={filters.q}
            className="h-11 w-full rounded-[3px] border border-stone bg-white px-3 text-[16px] outline-none focus-visible:border-ink"
          />
        </label>
        <label className="basis-52">
          <span className="mb-1.5 block text-[14px] text-mute">Pathway</span>
          <select id="f-pathway" name="pathway" defaultValue={filters.pathway} className="h-11 w-full rounded-[3px] border border-stone bg-white px-3 text-[16px]">
            <option value="">All pathways</option>
            {PATHWAYS.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </label>
        <label className="basis-44">
          <span className="mb-1.5 block text-[14px] text-mute">Status</span>
          <select id="f-status" name="status" defaultValue={filters.status} className="h-11 w-full rounded-[3px] border border-stone bg-white px-3 text-[16px]">
            <option value="">Everyone</option>
            <option value="new">Not contacted</option>
            <option value="contacted">Contacted</option>
          </select>
        </label>
        <button type="submit" className="h-11 cursor-pointer rounded-[3px] bg-ink px-5 text-[15px] font-semibold text-paper hover:bg-forest">
          Show
        </button>
        {filtered && (
          <a href="/admin" className="h-11 content-center px-2 text-[15px] underline underline-offset-4">
            Clear
          </a>
        )}
      </form>

      <p className="mt-8 text-[14px] text-mute">
        {filtered ? `${rows.length} of ${total} shown` : `${total} ${total === 1 ? "person" : "people"}, newest first`}
      </p>

      {rows.length === 0 ? (
        <div className="mt-4 border-t border-stone py-16">
          <p className="font-sans text-[26px] font-bold tracking-[-0.04em] lowercase">
            {total === 0 ? "no one yet." : "no matches."}
          </p>
          <p className="mt-2 max-w-[48ch] font-serif text-mute">
            {total === 0
              ? "When someone joins the waitlist on the website, they appear here straight away."
              : "Nobody on the list matches those filters."}
          </p>
        </div>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-[15px]">
            <thead className="max-md:hidden">
              <tr className="border-b-2 border-ink text-[13px] text-mute">
                <th className="py-2 pr-4 font-medium">Name</th>
                <th className="py-2 pr-4 font-medium">Email</th>
                <th className="py-2 pr-4 font-medium">Pathway</th>
                <th className="py-2 pr-4 font-medium">Experience</th>
                <th className="py-2 pr-4 font-medium">Joined</th>
                <th className="py-2 font-medium"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-stone max-md:grid max-md:gap-1 max-md:py-4 [&>td]:align-top md:[&>td]:py-3.5">
                  <td className="pr-4 font-semibold">{r.name}</td>
                  <td className="pr-4">
                    <a href={`mailto:${r.email}`} className="break-all underline decoration-stone underline-offset-4 hover:decoration-ink">
                      {r.email}
                    </a>
                  </td>
                  <td className="pr-4 whitespace-nowrap">
                    <span className="inline-flex items-center gap-2">
                      <PathDot kind={r.pathway as DotKind} size={11} />
                      {pathwayLabel(r.pathway)}
                    </span>
                    {r.pathwayNote && (
                      <span className="mt-1 block max-w-[32ch] text-[13.5px] whitespace-normal text-mute italic">
                        &ldquo;{r.pathwayNote}&rdquo;
                      </span>
                    )}
                  </td>
                  <td className="pr-4 text-mute">{experienceLabel(r.experience)}</td>
                  <td className="pr-4 whitespace-nowrap text-mute">{dateFmt.format(r.createdAt)}</td>
                  <td className="max-md:pt-2">
                    <RowActions id={r.id} name={r.name} contacted={r.contacted} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {rows.length >= 1000 && (
        <p className="mt-4 text-[14px] text-mute">Showing the newest 1,000. The CSV has everyone.</p>
      )}
    </>
  );
}

function Figure({ label, value, dot, accent }: { label: string; value: number; dot?: string; accent?: boolean }) {
  return (
    <div className="border-b border-stone py-4 pr-4">
      <dt className="flex items-center gap-2 text-[14px] text-mute">
        {dot && <PathDot kind={dot as DotKind} size={10} />}
        {label}
      </dt>
      <dd className={`mt-1 font-sans text-[40px] leading-none font-bold tracking-[-0.04em] ${accent ? "text-terracotta" : ""}`}>
        {value.toLocaleString("en-GB")}
      </dd>
    </div>
  );
}
