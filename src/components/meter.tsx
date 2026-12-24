/** Decorative bar. Always render the value as text beside it. */
export function Meter({ value, max }: { value: number; max: number }) {
  return (
    <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-track">
      <div
        className="h-full rounded-full bg-accent"
        style={{ width: `${(value / max) * 100}%` }}
      />
    </div>
  );
}
