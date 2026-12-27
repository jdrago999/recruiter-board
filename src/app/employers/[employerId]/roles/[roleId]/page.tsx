import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AddedRequirements } from "@/components/added-requirements";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CandidateCard } from "@/components/candidate-card";
import { JobDescription } from "@/components/job-description";
import { RequirementList } from "@/components/requirement-list";
import { Tabs } from "@/components/tabs";
import {
  type Candidate,
  getEmployer,
  getRole,
  listAddedRequirements,
  listCandidates,
  listEmployers,
  listRoles,
} from "@/data/queries";
import { getJevRole, resumeFor } from "@/data/jev";
import { canEdit } from "@/lib/site-password";
import { formatDate } from "@/lib/format";

type Props = PageProps<"/employers/[employerId]/roles/[roleId]">;

export async function generateStaticParams() {
  const employers = await listEmployers();
  const roles = await Promise.all(employers.map((e) => listRoles(e.id)));
  return roles.flat().map((r) => ({ employerId: r.employerId, roleId: r.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { employerId, roleId } = await params;
  return { title: (await getRole(employerId, roleId))?.title };
}

export default async function RolePage({ params }: Props) {
  const { employerId, roleId } = await params;
  const [employer, role, candidates] = await Promise.all([
    getEmployer(employerId),
    getRole(employerId, roleId),
    listCandidates(roleId),
  ]);
  if (!employer || !role) notFound();
  const rolePath = `/employers/${employerId}/roles/${roleId}`;

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Employers", href: "/" },
          { label: employer.name, href: `/employers/${employerId}` },
        ]}
      />
      <h1 className="text-3xl font-bold">{role.title}</h1>
      <p className="mt-1 text-muted">
        {role.department}, {role.location}. Posted {formatDate(role.postedOn)}
      </p>
      <p className="mt-1 text-muted">
        {role.salary && <>{role.salary}. </>}
        <a href={role.url} className="text-accent underline">
          View original posting
        </a>
      </p>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section aria-labelledby="candidates">
          <h2 id="candidates" className="mb-3 text-lg font-bold">
            Best matches from your contacts
          </h2>
          {candidates.length === 0 ? (
            <p className="rounded-lg border border-line bg-surface px-5 py-8 text-muted">
              None of your contacts have been matched to this role yet.
            </p>
          ) : (
            <ol className="space-y-3">
              {candidates.map((candidate) => (
                <li key={candidate.contactId}>
                  <CandidateCard
                    candidate={candidate}
                    requirements={role.requirements}
                    href={`${rolePath}/candidates/${candidate.contactId}`}
                  />
                </li>
              ))}
            </ol>
          )}
        </section>

        <section
          aria-labelledby="about"
          className="lg:sticky lg:top-6 lg:flex lg:max-h-[calc(100dvh-3rem)] lg:flex-col"
        >
          <h2 id="about" className="sr-only">
            About this role
          </h2>
          <Tabs
            labelledBy="about"
            tabs={[
              {
                label: "Key requirements",
                content: (
                  <>
                    {role.requirements.length > 0 ? (
                      <RequirementList
                        requirements={role.requirements}
                        niceToHaves={role.niceToHaves}
                      />
                    ) : (
                      <p className="text-muted">
                        No key requirements have been listed for this role yet.
                      </p>
                    )}
                    <Suspense
                      fallback={
                        <p className="mt-6 text-sm text-muted">
                          Loading your additions...
                        </p>
                      }
                    >
                      <Additions
                        roleId={roleId}
                        candidates={candidates}
                      />
                    </Suspense>
                  </>
                ),
              },
              {
                label: "Full description",
                content: <JobDescription text={role.description} />,
              },
            ]}
          />
        </section>
      </div>
    </>
  );
}

async function Additions({
  roleId,
  candidates,
}: {
  roleId: string;
  candidates: Candidate[];
}) {
  const jevRole = getJevRole(roleId);
  return (
    <AddedRequirements
      roleId={roleId}
      requirements={await listAddedRequirements(roleId)}
      resumeIds={candidates
        .filter((c) => jevRole && resumeFor(jevRole, c.contact))
        .map((c) => c.contactId)}
      editable={canEdit()}
    />
  );
}
