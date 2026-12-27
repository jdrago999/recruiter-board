import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { type ComponentProps, Suspense } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { XRay } from "@/components/x-ray";
import {
  answeredBy,
  answers,
  AS_OF_YEAR,
  getJevRole,
  resumeFor,
} from "@/data/jev";
import {
  getEmployer,
  getRole,
  listAddedRequirements,
  listCandidates,
  listEmployers,
  listRoles,
} from "@/data/queries";

type Props =
  PageProps<"/employers/[employerId]/roles/[roleId]/candidates/[contactId]/x-ray">;

export async function generateStaticParams() {
  const employers = await listEmployers();
  const roles = (
    await Promise.all(employers.map((e) => listRoles(e.id)))
  ).flat();
  const params = await Promise.all(
    roles
      .filter((r) => getJevRole(r.id))
      .map(async (r) =>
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
  const contact = candidates.find((c) => c.contactId === contactId)?.contact;
  return {
    title: contact && `Jev X-ray: ${contact.firstName} ${contact.lastName}`,
  };
}

export default async function XRayPage({ params }: Props) {
  const { employerId, roleId, contactId } = await params;
  const jevRole = getJevRole(roleId);
  if (!jevRole) notFound();
  const [employer, role, candidates] = await Promise.all([
    getEmployer(employerId),
    getRole(employerId, roleId),
    listCandidates(roleId),
  ]);
  const candidate = candidates.find((c) => c.contactId === contactId);
  if (!employer || !role || !candidate) notFound();
  const { contact } = candidate;
  const name = `${contact.firstName} ${contact.lastName}`;
  const rolePath = `/employers/${employerId}/roles/${roleId}`;

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Employers", href: "/" },
          { label: employer.name, href: `/employers/${employerId}` },
          { label: role.title, href: rolePath },
          { label: name, href: `${rolePath}/candidates/${contactId}` },
        ]}
      />
      <h1 className="text-3xl font-bold">Jev X-ray: {name}</h1>
      <p className="mt-1 max-w-prose text-muted">
        How TypeSafe&apos;s Jev would judge {contact.firstName} for{" "}
        {role.title}, one question at a time, and how code turns the answers
        into a rank.
      </p>
      <p className="mt-4 max-w-prose rounded-lg border border-line bg-surface px-4 py-3 text-sm">
        {!contact.isSample ? (
          <>
            <strong>Based on job titles, dates and listed skills.</strong>{" "}
            There&apos;s no full resume on file for {contact.firstName}, so
            &ldquo;No&rdquo; often means &ldquo;not shown&rdquo;. Source:{" "}
            {contact.profile?.sources.join(", ") ?? "LinkedIn export"}.
          </>
        ) : answeredBy ? (
          <>
            <strong>The answers are real; {contact.firstName} is not.</strong>{" "}
            Every probability came from {answeredBy}, reading an invented
            resume.
          </>
        ) : (
          <>
            <strong>Jev hasn&apos;t run yet.</strong> The questions are ready to
            send, but the probabilities below were written by hand to show how
            the answers would be used. Scores, confidence and ranks are
            calculated from them. The people and resumes are invented.
          </>
        )}
      </p>
      <Suspense
        fallback={<p className="mt-8 text-muted">Loading the X-ray...</p>}
      >
        <XRayWithAdditions
          role={jevRole}
          contactId={contactId}
          rolePath={rolePath}
          year={AS_OF_YEAR}
          candidates={candidates.map((c) => ({
            id: c.contactId,
            firstName: c.contact.firstName,
            name: `${c.contact.firstName} ${c.contact.lastName}`,
            position: `${c.contact.position} at ${c.contact.company}`,
            resume: resumeFor(jevRole, c.contact),
            answers: c.contact.isSample
              ? (answers[roleId]?.[c.contactId] ?? null)
              : c.jevAnswers,
            claims: jevRole.candidates[c.contactId]?.claims ?? [],
            noResume: !c.contact.isSample,
          }))}
        />
      </Suspense>
    </>
  );
}

async function XRayWithAdditions(
  props: Omit<ComponentProps<typeof XRay>, "added">,
) {
  return <XRay {...props} added={await listAddedRequirements(props.role.id)} />;
}
