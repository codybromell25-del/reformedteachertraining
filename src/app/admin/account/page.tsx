import { requireAdmin } from "@/lib/admin";
import ChangePasswordForm from "@/components/admin/ChangePasswordForm";

export default async function AccountPage() {
  const me = await requireAdmin();
  return (
    <div className="max-w-[420px]">
      <h1 className="font-sans text-[44px] leading-none font-bold tracking-[-0.05em] lowercase">account.</h1>
      <p className="mt-3 font-serif text-mute">
        Signed in as {me.name}, {me.email}.
      </p>
      <h2 className="mt-10 mb-5 font-sans text-[24px] font-bold tracking-[-0.03em] lowercase">change password.</h2>
      <ChangePasswordForm />
    </div>
  );
}
