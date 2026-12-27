import type { Verdict } from "@/lib/jev";

const VERDICTS: Record<Verdict, { label: string; className: string }> = {
  yes: { label: "Yes", className: "bg-accent text-surface" },
  unsure: { label: "Unsure", className: "border border-accent text-accent" },
  no: { label: "No", className: "bg-track text-ink" },
};

export function VerdictTag({ verdict }: { verdict: Verdict }) {
  const { label, className } = VERDICTS[verdict];
  return (
    <span
      className={`inline-block w-16 shrink-0 rounded px-2 py-0.5 text-center text-xs font-bold ${className}`}
    >
      {label}
    </span>
  );
}
