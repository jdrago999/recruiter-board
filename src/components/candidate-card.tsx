import Link from "next/link";
import type { Candidate } from "@/data/queries";
import { formatDate } from "@/lib/format";
import { EvidenceList } from "./evidence";
import { Meter } from "./meter";

export function CandidateCard({
  candidate: { roleId, contact, evidence, highlights, score },
  requirements,
  href,
}: {
  candidate: Candidate;
  requirements: string[];
  href: string;
}) {
  const { profile } = contact;
  const previousJob = profile?.history[1];
  const facts = [
    profile && `${profile.yearsExperience} yrs experience`,
    profile?.location,
    contact.email ?? "No email",
    contact.connectedOn !== "" && `Connected ${formatDate(contact.connectedOn)}`,
    contact.isSample && "Invented sample",
  ].filter((fact) => typeof fact === "string");

  return (
    <article className="relative rounded-lg border border-line bg-surface px-4 py-4 hover:border-accent sm:px-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-bold">
            {/* The link's ::after covers the card, so all of it is clickable. */}
            <Link href={href} className="after:absolute after:inset-0">
              {contact.firstName} {contact.lastName}
            </Link>
          </h3>
          <p className="text-sm">
            {contact.position} at {contact.company}
          </p>
          {previousJob && (
            <p className="text-sm text-muted">
              Before: {previousJob.title} at {previousJob.company}
            </p>
          )}
        </div>
        <div className="w-20 shrink-0 text-right sm:w-28">
          <p className="mb-1 text-xl leading-tight font-bold tabular-nums">
            <span className="sr-only">Match score </span>
            {score}
          </p>
          <Meter value={score} max={100} />
          {profile && (
            <p className="mt-1 text-xs text-muted tabular-nums">
              {evidence.length} of {requirements.length} met
            </p>
          )}
        </div>
      </div>
      <ul className="mt-2 mb-3 flex flex-wrap gap-x-4 gap-y-0.5 text-sm text-muted">
        {facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
      <EvidenceList
        profile={profile}
        requirements={requirements}
        evidence={evidence}
        highlights={highlights}
        roleId={roleId}
        contactId={contact.id}
      />
    </article>
  );
}
