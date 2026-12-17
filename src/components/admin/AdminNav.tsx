"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Waitlist" },
  { href: "/admin/team", label: "Team" },
  { href: "/admin/account", label: "Account" },
];

export default function AdminNav() {
  const path = usePathname();
  return (
    <nav className="flex gap-6 text-[16px]">
      {LINKS.map((l) => {
        const on = l.href === "/admin" ? path === "/admin" : path.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={on ? "page" : undefined}
            className={on ? "font-semibold underline decoration-2 underline-offset-[7px]" : "text-mute hover:text-ink"}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
