import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { XRay } from "@/components/x-ray";
import {
  answeredBy,
  answers,
  AS_OF_YEAR,
  claims,
  JEV_ROLE_ID,
  resumes,
} from "@/data/jev/platform-infra";
import {
  getEmployer,
  getRole,
  listCandidates,
  listEmployers,
} from "@/data/queries";

type Props =
  PageProps<"/employers/[employerId]/roles/[roleId]/candidates/[contactId]/x-ray">;

export async function generateStaticParams() {
  const employers = await listEmployers();
  const candidates = await listCandidates(JEV_ROLE_ID);
  return employers.flatMap((e) =>
    candidates.map((c) => ({
      employerId: e.id,
      roleId: JEV_ROLE_ID,
      contactId: c.contactId,
    })),
  );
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
  if (roleId !== JEV_ROLE_ID) notFound();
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
        {answeredBy ? (
          <>
            <strong>The answers are real; the people are not.</strong> Every
            probability came from {answeredBy}, reading invented resumes.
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
      <XRay
        contactId={contactId}
        rolePath={rolePath}
        year={AS_OF_YEAR}
        candidates={candidates.map((c) => ({
          id: c.contactId,
          firstName: c.contact.firstName,
          name: `${c.contact.firstName} ${c.contact.lastName}`,
          position: `${c.contact.position} at ${c.contact.company}`,
          resume: resumes[c.contactId] ?? null,
          answers: answers[c.contactId] ?? null,
          claims: claims[c.contactId] ?? [],
        }))}
      />
    </>
  );
}
