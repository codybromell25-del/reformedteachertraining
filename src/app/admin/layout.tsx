import type { Metadata } from "next";
import Wordmark from "@/components/Wordmark";
import AdminNav from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin";
import { signOutAction } from "./actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="min-h-svh bg-paper">
      <header className="px-gutter border-b border-stone">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-x-8 gap-y-4 py-5">
          <div className="flex flex-wrap items-center gap-x-10 gap-y-4">
            <Wordmark sub="admin" size="sm" href="/admin" />
            <AdminNav />
          </div>
          <div className="flex items-center gap-5 text-[15px]">
            <span className="text-mute">{admin.name}</span>
            <form action={signOutAction}>
              <button type="submit" className="cursor-pointer underline decoration-1 underline-offset-4 hover:text-terracotta">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="px-gutter py-10">
        <div className="mx-auto max-w-[1240px]">{children}</div>
      </main>
    </div>
  );
}
