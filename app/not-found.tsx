import Link from "next/link";
import Title3D from "@/components/Title3D";

export default function NotFound() {
  return (
    <section className="shell not-found" data-shape="doc" data-top="">
      <p className="eyebrow">404</p>
      <h1 className="display">
        <Title3D>Nothing here</Title3D>
      </h1>
      <p className="lead">This page doesn&apos;t exist, or I moved it.</p>
      <div className="btn-row">
        <Link href="/" className="btn btn-primary">
          Back to home
        </Link>
        <Link href="/projects" className="btn btn-ghost">
          See my work
        </Link>
      </div>
    </section>
  );
}
