/**
 * Pathway marker, taken from the brand guide's colour circles.
 * Mat is sage, reformer is terracotta, both is the two halves together.
 */
export type DotKind = "MAT" | "REFORMER" | "COMPREHENSIVE" | "UNSURE";

export default function PathDot({ kind, size = 14 }: { kind: DotKind; size?: number }) {
  const style: React.CSSProperties = { width: size, height: size };
  if (kind === "MAT") style.background = "var(--color-sage)";
  if (kind === "REFORMER") style.background = "var(--color-terracotta)";
  if (kind === "COMPREHENSIVE")
    style.background = "linear-gradient(90deg, var(--color-sage) 50%, var(--color-terracotta) 50%)";
  if (kind === "UNSURE") style.boxShadow = "inset 0 0 0 1.5px currentColor";
  return <span aria-hidden className="inline-block shrink-0 rounded-full align-middle" style={style} />;
}
