import { LinkList, LinkRow } from "@/components/link-list";
import { listEmployers } from "@/data/queries";
import { count } from "@/lib/format";

export default async function EmployersPage() {
  const employers = await listEmployers();
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold">Employers</h1>
      <LinkList>
        {employers.map((e) => (
          <LinkRow key={e.id} href={`/employers/${e.id}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <div>
                <h2 className="text-lg font-bold">{e.name}</h2>
                <p className="text-sm text-muted">
                  {e.industry}, {e.location}
                </p>
              </div>
              <p className="text-sm tabular-nums">
                {count(e.roleCount, "open role")}
                <span className="ml-4 text-muted">
                  {count(e.strongCount, "strong match", "strong matches")}
                </span>
              </p>
            </div>
          </LinkRow>
        ))}
      </LinkList>
    </>
  );
}
