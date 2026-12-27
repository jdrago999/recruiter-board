import { Suspense } from "react";
import { VerdictTag } from "@/components/verdict-tag";
import { listAddedRequirements } from "@/data/queries";
import { DEFAULT_CUTOFF, verdictOf } from "@/lib/jev";
import type { Evidence, Profile } from "@/lib/profile";

/** A role's requirements checked against a candidate, plus proof points. */
export function EvidenceList({
  profile,
  requirements,
  evidence,
  highlights,
  roleId,
  contactId,
}: {
  profile: Profile | null;
  requirements: string[];
  evidence: Evidence[];
  highlights: string[];
  roleId: string;
  contactId: string;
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
      <Suspense>
        <AddedEvidence roleId={roleId} contactId={contactId} />
      </Suspense>
      <p className="text-muted">
        {missing.length > 0 && <>Not shown: {missing.join(", ")}. </>}
        Source: {profile.sources.join(", ")}
      </p>
    </div>
  );
}

/** The recruiter's own requirements, as Jev judged them for one candidate. */
async function AddedEvidence({
  roleId,
  contactId,
}: {
  roleId: string;
  contactId: string;
}) {
  const added = await listAddedRequirements(roleId);
  if (added.length === 0) return null;
  return (
    <div>
      <p className="mb-1.5 text-muted">Added by you, checked by Jev</p>
      <ul className="space-y-1.5">
        {added.map(({ id, label, checks }) => (
          <li key={id} className="flex items-start gap-3">
            {checks[contactId] === undefined ? (
              <span className="shrink-0 text-muted">Not checked</span>
            ) : (
              <VerdictTag
                verdict={verdictOf(checks[contactId], DEFAULT_CUTOFF)}
              />
            )}
            <span className="min-w-0 break-words">{label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
