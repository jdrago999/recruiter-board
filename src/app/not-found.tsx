import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1 className="text-2xl font-bold">This page doesn&apos;t exist</h1>
      <p className="mt-2 text-muted">
        The role or candidate may have been removed.{" "}
        <Link href="/" className="text-accent underline">
          See all employers
        </Link>
      </p>
    </>
  );
}
