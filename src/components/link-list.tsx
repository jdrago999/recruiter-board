import Link from "next/link";
import type { ReactNode } from "react";

export function LinkList({ children }: { children: ReactNode }) {
  return (
    <ol className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
      {children}
    </ol>
  );
}

export function LinkRow({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        className="block px-4 py-4 -outline-offset-2 hover:bg-canvas sm:px-5"
      >
        {children}
      </Link>
    </li>
  );
}
