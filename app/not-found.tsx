import Link from "next/link";

export default function NotFound() {
  return (
    <section className="shell not-found">
      <p className="eyebrow">404</p>
      <h1 className="display">Page not found</h1>
      <p className="lead">That page doesn&apos;t exist or has moved.</p>
      <div className="btn-row">
        <Link href="/" className="btn btn-primary">
          Back to home
        </Link>
        <Link href="/projects" className="btn btn-ghost">
          See projects
        </Link>
      </div>
    </section>
  );
}
