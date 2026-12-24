import Link from "next/link";

export function Breadcrumbs({
  items,
}: {
  items: { label: string; href: string }[];
}) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
      <ol className="flex flex-wrap gap-x-2">
        {items.map((item) => (
          <li
            key={item.href}
            className="after:ml-2 after:text-line after:content-['/'] last:after:hidden"
          >
            <Link href={item.href} className="hover:text-ink hover:underline">
              {item.label}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
