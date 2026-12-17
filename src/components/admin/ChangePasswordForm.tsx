"use client";

import { useActionState } from "react";
import { changePassword, type PasswordState } from "@/app/admin/actions";

const input = "h-11 w-full rounded-[3px] border border-stone bg-white px-3 text-[16px] outline-none focus-visible:border-ink";

export default function ChangePasswordForm() {
  const [state, action, pending] = useActionState<PasswordState, FormData>(changePassword, { error: null, ok: false });
  return (
    <form action={action} className="grid gap-4">
      <label>
        <span className="mb-1.5 block text-[14px] text-mute">Current password</span>
        <input id="pw-current" name="current" type="password" autoComplete="current-password" required className={input} />
      </label>
      <label>
        <span className="mb-1.5 block text-[14px] text-mute">New password, at least 10 characters</span>
        <input id="pw-next" name="next" type="password" autoComplete="new-password" required minLength={10} className={input} />
      </label>
      <label>
        <span className="mb-1.5 block text-[14px] text-mute">New password again</span>
        <input id="pw-confirm" name="confirm" type="password" autoComplete="new-password" required minLength={10} className={input} />
      </label>
      {state.error && <p role="alert" className="text-[15px] font-semibold text-rust">{state.error}</p>}
      {state.ok && <p role="status" className="text-[15px] font-semibold text-forest">Password changed.</p>}
      <button type="submit" disabled={pending} className="h-11 cursor-pointer rounded-[3px] bg-ink px-5 text-[15px] font-semibold text-paper hover:bg-forest disabled:opacity-70">
        {pending ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}
