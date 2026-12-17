"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

const input =
  "h-12 w-full rounded-[3px] border border-stone bg-white px-4 text-[16px] outline-none focus-visible:border-ink";

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, { error: null, email: "" });
  return (
    <form action={action} className="grid gap-5">
      <label className="block">
        <span className="mb-2 block text-[15px]">Email</span>
        <input id="login-email" name="email" type="email" autoComplete="username" required defaultValue={state.email} key={state.email} className={input} />
      </label>
      <label className="block">
        <span className="mb-2 block text-[15px]">Password</span>
        <input id="login-password" name="password" type="password" autoComplete="current-password" required className={input} />
      </label>
      {state.error && (
        <p role="alert" className="text-[15px] font-semibold text-rust">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="mt-1 h-[52px] cursor-pointer rounded-[3px] bg-ink text-[16px] font-semibold text-paper hover:bg-forest disabled:opacity-70"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
