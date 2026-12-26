/** A role's requirements, split into must-haves and nice-to-haves. */
export function RequirementList({
  requirements,
  niceToHaves,
}: {
  requirements: string[];
  niceToHaves: string[];
}) {
  const groups = [
    {
      label: "Must have",
      items: requirements.filter((r) => !niceToHaves.includes(r)),
    },
    { label: "Nice to have", items: niceToHaves },
  ].filter((group) => group.items.length > 0);

  return (
    <div className="space-y-5">
      <p className="mb-3 text-sm text-muted">Most important first</p>
      {groups.map(({ label, items }) => (
        <div key={label}>
          <h3 className="mb-1.5 font-bold">{label}</h3>
          <ul className="list-disc space-y-1.5 pl-5 marker:text-muted">
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
