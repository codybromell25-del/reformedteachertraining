import Link from "next/link";

/**
 * The brand lockup from the guide: "reformed." in League Spartan Bold,
 * with the sub-line in Sanchez capitals, spaced wide, underneath.
 */
export default function Wordmark({
  sub = "teacher training",
  size = "md",
  href = "/",
}: {
  sub?: string;
  size?: "sm" | "md";
  href?: string;
}) {
  const big = size === "md";
  return (
    <Link href={href} className="inline-block leading-none" aria-label={`reformed. ${sub}`}>
      <span
        className={`block font-sans font-bold tracking-[-0.05em] ${big ? "text-[31px]" : "text-[22px]"}`}
      >
        reformed.
      </span>
      <span
        className={`block font-serif uppercase ${big ? "mt-[7px] text-[9.5px] tracking-[0.34em]" : "mt-[5px] text-[8px] tracking-[0.3em]"} pl-[1px]`}
      >
        {sub}
      </span>
    </Link>
  );
}
