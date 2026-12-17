"use client";

import Image from "next/image";

const PATHS: { kind: string; name: string; photo: string; alt: string; pos: string }[] = [
  { kind: "MAT", name: "on the mat", photo: "/photos/neon-wall.jpg", alt: "Two people stretching in front of the neon reformed. sign", pos: "62% 40%" },
  { kind: "REFORMER", name: "on the reformer", photo: "/photos/lunge.jpg", alt: "A client lunging on the reformer while a teacher watches", pos: "50% 45%" },
  { kind: "COMPREHENSIVE", name: "both", photo: "/photos/teaching.jpg", alt: "A teacher demonstrating beside a client on the reformer", pos: "50% 30%" },
];

/** Tells the waitlist form which pathway to select. */
export const PICK_PATHWAY = "reformed:pick-pathway";

/**
 * One tall studio photo per pathway, named across the bottom. Hovering
 * zooms the photo and lights the name like the sign. Choosing one jumps to
 * the waitlist with that pathway already selected.
 */
export default function PathwayCards() {
  return (
    <ul className="grid gap-1.5 md:grid-cols-3">
      {PATHS.map((p) => (
        <li key={p.kind}>
          <a
            href="#waitlist"
            onClick={() => window.dispatchEvent(new CustomEvent(PICK_PATHWAY, { detail: p.kind }))}
            className="group relative block aspect-[4/5] overflow-hidden md:aspect-[2/3]"
          >
            <Image
              src={p.photo}
              alt={p.alt}
              fill
              quality={80}
              sizes="(min-width: 768px) 33vw, 100vw"
              className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:scale-[1.06]"
              style={{ objectPosition: p.pos }}
            />
            <span
              aria-hidden
              className="absolute inset-0 bg-[linear-gradient(to_top,rgb(12_8_6/0.88)_0%,rgb(12_8_6/0.35)_42%,transparent_70%)] transition-opacity duration-700 group-hover:opacity-90"
            />
            <span className="absolute inset-x-0 bottom-0 p-[clamp(20px,2.4vw,32px)] text-paper">
              <span className="block font-sans text-[clamp(34px,3.4vw,52px)] leading-[0.92] font-bold tracking-[-0.05em] text-balance lowercase transition-[text-shadow] duration-500 group-hover:[text-shadow:0_0_6px_rgba(255,247,235,0.8),0_0_24px_rgba(255,214,170,0.55)]">
                {p.name}
              </span>
              <span className="mt-4 block h-[2px] w-10 bg-terracotta transition-[width] duration-700 group-hover:w-24" />
              <span className="mt-4 block font-serif text-[15px] text-paper/85 italic transition-[opacity,transform] duration-500 md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100">
                Join the waitlist for this pathway
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
