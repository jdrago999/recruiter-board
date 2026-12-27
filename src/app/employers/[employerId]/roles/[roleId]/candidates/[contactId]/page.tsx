import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { EvidenceList } from "@/components/evidence";
import { ActivityTimeline } from "@/components/activity-timeline";
import { Meter } from "@/components/meter";
import {
  type Candidate,
  getEmployer,
  getGithubActivity,
  getRole,
  listCandidates,
  listEmployers,
  listRoles,
} from "@/data/queries";
import { getJevRole } from "@/data/jev";
import { count, formatDate } from "@/lib/format";
import { buildTimeline } from "@/lib/timeline";
import { CRITERIA, MAX_LEVEL } from "@/lib/scoring";

type Props =
  PageProps<"/employers/[employerId]/roles/[roleId]/candidates/[contactId]">;

const fullName = ({ contact }: Candidate) =>
  `${contact.firstName} ${contact.lastName}`;

export async function generateStaticParams() {
  const employers = await listEmployers();
  const roles = (
    await Promise.all(employers.map((e) => listRoles(e.id)))
  ).flat();
  const params = await Promise.all(
    roles.map(async (r) =>
      (await listCandidates(r.id)).map((c) => ({
        employerId: r.employerId,
        roleId: r.id,
        contactId: c.contactId,
      })),
    ),
  );
  return params.flat();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { roleId, contactId } = await params;
  const candidates = await listCandidates(roleId);
  const candidate = candidates.find((c) => c.contactId === contactId);
  return { title: candidate && fullName(candidate) };
}

export default async function CandidatePage({ params }: Props) {
  const { employerId, roleId, contactId } = await params;
  const [employer, role, candidates] = await Promise.all([
    getEmployer(employerId),
    getRole(employerId, roleId),
    listCandidates(roleId),
  ]);
  const position = candidates.findIndex((c) => c.contactId === contactId);
  if (!employer || !role || position === -1) notFound();

  const candidate = candidates[position];
  const { contact, criteria, evidence, explanation, highlights, score } =
    candidate;
  const { profile } = contact;
  const activity =
    contact.githubUrl && (await getGithubActivity(contact.githubUrl));
  const previous = candidates[position - 1];
  const next = candidates[position + 1];
  const rolePath = `/employers/${employerId}/roles/${roleId}`;

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Employers", href: "/" },
          { label: employer.name, href: `/employers/${employerId}` },
          { label: role.title, href: rolePath },
        ]}
      />
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div>
          <h1 className="text-3xl font-bold">{fullName(candidate)}</h1>
          <p className="mt-1 text-muted">
            {contact.position} at {contact.company}
          </p>
          {contact.isSample && (
            <p className="mt-1 text-sm text-muted">
              Invented sample candidate
            </p>
          )}
        </div>
        <div className="w-44">
          <p className="mb-1.5 text-sm text-muted">
            <span className="text-3xl font-bold text-ink tabular-nums">
              {score}
            </span>{" "}
            out of 100
          </p>
          <Meter value={score} max={100} />
          {getJevRole(roleId) && (
            <Link
              href={`${rolePath}/candidates/${contactId}/x-ray`}
              className="mt-4 block rounded-md bg-accent px-4 py-2 text-center font-bold text-surface hover:opacity-90"
            >
              See the Jev X-ray
            </Link>
          )}
        </div>
      </div>

      {contact.githubUrl && activity && (
        <section className="mt-8 rounded-lg border border-line bg-surface px-4 py-4 sm:px-5">
          <h2 className="text-lg font-bold">
            {profile ? "GitHub activity and work history" : "GitHub activity"}
          </h2>
          <p className="mt-1 mb-4 text-sm text-muted">
            Public contributions per quarter by{" "}
            {contact.githubUrl.replace("https://", "")}, as of{" "}
            {formatDate(activity.fetchedOn)}.
            {contact.isSample &&
              ` Sample pairing: the account belongs to someone else, not ${contact.firstName}.`}
          </p>
          <ActivityTimeline
            {...buildTimeline(
              activity.months,
              profile?.history ?? [],
              activity.fetchedOn,
            )}
          />
        </section>
      )}

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-8">
          <section>
            <h2 className="mb-2 text-lg font-bold">
              How {contact.firstName} fits this role
            </h2>
            {explanation ? (
              <div className="max-w-prose space-y-4 leading-relaxed">
                <p>{explanation.summary}</p>
                <div>
                  <h3 className="font-bold">Ask about</h3>
                  <p>{explanation.askAbout}</p>
                </div>
              </div>
            ) : (
              <p className="text-muted">No explanation has been written yet.</p>
            )}
          </section>

          <section>
            <h2 className="mb-3 text-lg font-bold">
              Evidence for this role
            </h2>
            <EvidenceList
              profile={profile}
              requirements={role.requirements}
              evidence={evidence}
              highlights={highlights}
              roleId={roleId}
              contactId={contactId}
            />
          </section>

          <section>
            <h2 className="mb-3 text-lg font-bold">Score breakdown</h2>
            <dl className="divide-y divide-line rounded-lg border border-line bg-surface">
              {CRITERIA.map((c) => (
                <div
                  key={c.key}
                  className="grid gap-x-6 gap-y-2 px-4 py-4 sm:grid-cols-[8rem_1fr] sm:px-5"
                >
                  <dt>
                    <span className="font-bold">{c.label}</span>
                    <span className="block text-sm text-muted">
                      {c.weight * 100}% of score
                    </span>
                  </dt>
                  <dd>
                    <div className="mb-1.5 flex items-baseline justify-between gap-4 text-sm">
                      <span>
                        {c.key === "role" && !profile
                          ? "Judged from current title only"
                          : c.levels[Math.round(criteria[c.key])]}
                      </span>
                      <span className="shrink-0 font-bold tabular-nums">
                        {criteria[c.key].toFixed(1)} / {MAX_LEVEL}
                      </span>
                    </div>
                    <Meter value={criteria[c.key]} max={MAX_LEVEL} />
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-lg border border-line bg-surface px-5 py-4">
          <h2 className="mb-3 text-lg font-bold">Contact</h2>
          <dl className="space-y-3 text-sm">
            {profile && (
              <div>
                <dt className="text-muted">Location</dt>
                <dd>{profile.location}</dd>
              </div>
            )}
            <div>
              <dt className="text-muted">Email</dt>
              <dd className="break-words">
                {contact.email ??
                  (contact.connectedOn ? "Not shared on LinkedIn" : "Not on file")}
              </dd>
            </div>
            <div>
              <dt className="text-muted">LinkedIn</dt>
              <dd className="break-words">
                {contact.linkedinUrl.replace("https://", "")}
              </dd>
            </div>
            {contact.githubUrl && (
              <div>
                <dt className="text-muted">GitHub</dt>
                <dd className="break-words">
                  <a href={contact.githubUrl} className="text-accent underline">
                    {contact.githubUrl.replace("https://", "")}
                  </a>
                </dd>
              </div>
            )}
            {contact.connectedOn && (
              <div>
                <dt className="text-muted">Connected</dt>
                <dd>{formatDate(contact.connectedOn)}</dd>
              </div>
            )}
          </dl>
          </section>

          {profile && (
            <section className="rounded-lg border border-line bg-surface px-5 py-4">
              <h2 className="mb-3 text-lg font-bold">
                {count(profile.yearsExperience, "year")} of experience
              </h2>
              <ol className="space-y-3 text-sm">
                {profile.history.map((job, i) => (
                  <li key={i}>
                    <p className="font-bold">{job.title}</p>
                    <p className="text-muted">
                      {job.company}, {job.years}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      </div>

      <nav
        aria-label="Other candidates"
        className="mt-10 flex justify-between gap-6 border-t border-line pt-4 text-sm"
      >
        {previous ? (
          <Link
            href={`${rolePath}/candidates/${previous.contactId}`}
            className="text-accent hover:underline"
          >
            Previous: {fullName(previous)}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            href={`${rolePath}/candidates/${next.contactId}`}
            className="text-right text-accent hover:underline"
          >
            Next: {fullName(next)}
          </Link>
        )}
      </nav>
    </>
  );
}
