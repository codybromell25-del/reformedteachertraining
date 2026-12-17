import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import AddAdminForm from "@/components/admin/AddAdminForm";
import RemoveAdminButton from "@/components/admin/RemoveAdminButton";

export const dynamic = "force-dynamic";

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default async function TeamPage() {
  const me = await requireAdmin();
  const admins = await prisma.user.findMany({
    where: { role: "ADMIN" },
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, email: true, createdAt: true },
  });
  return (
    <div className="grid gap-14 lg:grid-cols-12">
      <section className="lg:col-span-7">
        <h1 className="font-sans text-[44px] leading-none font-bold tracking-[-0.05em] lowercase">team.</h1>
        <p className="mt-3 font-serif text-mute">Everyone here can see and export the waitlist.</p>
        <ul className="mt-8 border-t-2 border-ink">
          {admins.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-stone py-4">
              <div>
                <p className="font-semibold">
                  {a.name} {a.id === me.id && <span className="font-normal text-mute">(you)</span>}
                </p>
                <p className="text-[15px] text-mute">
                  {a.email} · added {dateFmt.format(a.createdAt)}
                </p>
              </div>
              {a.id !== me.id && admins.length > 1 && <RemoveAdminButton id={a.id} name={a.name} />}
            </li>
          ))}
        </ul>
      </section>
      <section className="lg:col-span-4 lg:col-start-9">
        <h2 className="font-sans text-[24px] font-bold tracking-[-0.03em] lowercase">add someone.</h2>
        <p className="mt-2 mb-6 font-serif text-[15px] text-mute">
          They get a temporary password to pass on. They can change it under Account.
        </p>
        <AddAdminForm />
      </section>
    </div>
  );
}
