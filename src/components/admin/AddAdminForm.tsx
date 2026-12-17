"use client";

import { useActionState } from "react";
import { addAdmin, type AddAdminState } from "@/app/admin/actions";

const input = "h-11 w-full rounded-[3px] border border-stone bg-white px-3 text-[16px] outline-none focus-visible:border-ink";

export default function AddAdminForm() {
  const [state, action, pending] = useActionState<AddAdminState, FormData>(addAdmin, { error: null, created: null });
  return (
    <>
      {state.created && (
        <div role="status" className="mb-6 rounded-[3px] bg-forest p-5 text-paper">
          <p className="font-semibold">{state.created.name} can now sign in.</p>
          <p className="mt-2 text-[15px] text-paper/85">Email: {state.created.email}</p>
          <p className="mt-1 text-[15px] text-paper/85">
            Temporary password: <code className="rounded-[2px] bg-paper px-1.5 py-0.5 text-ink select-all">{state.created.password}</code>
          </p>
          <p className="mt-3 text-[13.5px] text-paper/70">This is the only time it&rsquo;s shown. Send it to them privately.</p>
        </div>
      )}
      <form action={action} className="grid gap-4">
        <label>
          <span className="mb-1.5 block text-[14px] text-mute">Name</span>
          <input id="add-name" name="name" required className={input} />
        </label>
        <label>
          <span className="mb-1.5 block text-[14px] text-mute">Email</span>
          <input id="add-email" name="email" type="email" required className={input} />
        </label>
        {state.error && <p role="alert" className="text-[15px] font-semibold text-rust">{state.error}</p>}
        <button type="submit" disabled={pending} className="h-11 cursor-pointer rounded-[3px] bg-ink px-5 text-[15px] font-semibold text-paper hover:bg-forest disabled:opacity-70">
          {pending ? "Adding…" : "Add to team"}
        </button>
      </form>
    </>
  );
}
