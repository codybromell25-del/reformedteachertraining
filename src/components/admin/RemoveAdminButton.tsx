"use client";

import { useState, useTransition } from "react";
import { removeAdmin } from "@/app/admin/actions";

export default function RemoveAdminButton({ id, name }: { id: string; name: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="text-right">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!confirm(`Remove ${name}'s admin access?`)) return;
          start(async () => {
            const r = await removeAdmin(id);
            setError(r?.error ?? null);
          });
        }}
        className="cursor-pointer text-[14px] text-mute underline underline-offset-4 hover:text-rust disabled:opacity-50"
      >
        Remove
      </button>
      {error && <p className="mt-1 text-[13px] text-rust">{error}</p>}
    </div>
  );
}
