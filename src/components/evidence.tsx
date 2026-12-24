import type { Evidence, Profile } from "@/lib/profile";

/** A role's requirements checked against a candidate, plus proof points. */
export function EvidenceList({
  profile,
  requirements,
  evidence,
  highlights,
}: {
  profile: Profile | null;
  requirements: string[];
  evidence: Evidence[];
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
  const met = new Set(evidence.map((e) => e.requirement));
  const missing = requirements.filter((r) => !met.has(r));
  return (
    <div className="space-y-2.5 text-sm">
      <ul aria-label="Requirements met" className="flex flex-wrap gap-1.5">
        {evidence.map(({ requirement, detail }) => (
          <li key={requirement} className="rounded bg-track px-2 py-0.5">
            <span className="font-bold">{requirement}</span>: {detail}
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
        {missing.length > 0 && <>Not shown: {missing.join(", ")}. </>}
        Source: {profile.sources.join(", ")}
      </p>
    </div>
  );
}
