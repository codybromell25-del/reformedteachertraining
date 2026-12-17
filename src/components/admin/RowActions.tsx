"use client";

import { useTransition } from "react";
import { deleteSignup, setContacted } from "@/app/admin/actions";

export default function RowActions({ id, name, contacted }: { id: string; name: string; contacted: boolean }) {
  const [pending, start] = useTransition();
  return (
    <div className={`flex items-center gap-4 whitespace-nowrap ${pending ? "opacity-50" : ""}`}>
      <label className="inline-flex cursor-pointer items-center gap-2 text-[14px]">
        <input
          type="checkbox"
          checked={contacted}
          disabled={pending}
          onChange={(e) => start(() => setContacted(id, e.target.checked))}
          className="h-[18px] w-[18px] cursor-pointer accent-forest"
        />
        Contacted
      </label>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (confirm(`Remove ${name} from the waitlist? This can't be undone.`)) start(() => deleteSignup(id));
        }}
        className="cursor-pointer text-[14px] text-mute underline underline-offset-4 hover:text-rust"
      >
        Remove
      </button>
    </div>
  );
}
