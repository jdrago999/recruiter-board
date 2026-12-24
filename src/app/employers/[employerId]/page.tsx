import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { LinkList, LinkRow } from "@/components/link-list";
import { getEmployer, listEmployers, listRoles } from "@/data/queries";
import { count, formatDate } from "@/lib/format";

type Props = PageProps<"/employers/[employerId]">;

export async function generateStaticParams() {
  return (await listEmployers()).map((e) => ({ employerId: e.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { employerId } = await params;
  return { title: (await getEmployer(employerId))?.name };
}

export default async function EmployerPage({ params }: Props) {
  const { employerId } = await params;
  const employer = await getEmployer(employerId);
  if (!employer) notFound();
  const roles = await listRoles(employerId);
  // Largest department first.
  const departments = [...Map.groupBy(roles, (r) => r.department)].sort(
    ([, a], [, b]) => b.length - a.length,
  );

  return (
    <>
      <Breadcrumbs items={[{ label: "Employers", href: "/" }]} />
      <h1 className="text-3xl font-bold">{employer.name}</h1>
      <p className="mt-1 text-muted">
        {employer.industry}, {employer.location}.{" "}
        {count(roles.length, "open role")}.{" "}
        <a href={employer.careersUrl} className="text-accent underline">
          Careers page
        </a>
      </p>
      {departments.map(([department, open]) => (
        <section key={department} className="mt-8">
          <h2 className="mb-3 text-lg font-bold">{department}</h2>
          <LinkList>
            {open.map((r) => (
              <LinkRow
                key={r.id}
                href={`/employers/${employerId}/roles/${r.id}`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <div>
                    <h3 className="font-bold">{r.title}</h3>
                    <p className="text-sm text-muted">
                      {r.salary && <>{r.salary}. </>}
                      Posted {formatDate(r.postedOn)}
                    </p>
                  </div>
                  <p className="text-sm tabular-nums">
                    {r.candidateCount === 0 ? (
                      <span className="text-muted">No candidates yet</span>
                    ) : (
                      <>
                        {count(r.candidateCount, "candidate")}
                        <span className="ml-4 text-muted">
                          {r.strongCount} strong
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </LinkRow>
            ))}
          </LinkList>
        </section>
      ))}
    </>
  );
}
