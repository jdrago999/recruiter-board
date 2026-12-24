import { matchKeywords, type Profile } from "@/lib/profile";

/** The role's keywords checked against a profile, plus proof points. */
export function Evidence({
  profile,
  keywords,
  highlights,
}: {
  profile: Profile | null;
  keywords: string[];
  highlights: string[];
}) {
  if (!profile) {
    return (
      <p className="text-sm text-muted">
        Only the LinkedIn export is on file, so skills and past jobs are
        unknown.
      </p>
    );
  }
  const { found, missing } = matchKeywords(keywords, profile);
  return (
    <div className="space-y-2.5 text-sm">
      <ul aria-label="Matching skills" className="flex flex-wrap gap-1.5">
        {found.map(({ name, years }) => (
          <li key={name} className="rounded bg-track px-2 py-0.5">
            <span className="font-bold">{name}</span>{" "}
            <span className="tabular-nums">
              {years} {years === 1 ? "yr" : "yrs"}
            </span>
          </li>
        ))}
      </ul>
      {highlights.length > 0 && (
        <ul className="list-disc space-y-0.5 pl-4 marker:text-muted">
          {highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      )}
      <p className="text-muted">
        {missing.length > 0 && <>Not mentioned: {missing.join(", ")}. </>}
        Source: {profile.sources.join(", ")}
      </p>
    </div>
  );
}
