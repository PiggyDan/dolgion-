import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import { ContactBand, PageIntro, ProjectCard, SectionHead, Tags } from "@/components/ui";
import { otherWork, projects } from "@/data/projects";
import { profile } from "@/data/profile";
import { breadcrumbs, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Work",
  description:
    "Case studies by Daniel Knight (Dolgion Oldokh): ITCore helpdesk SaaS, Steppeum, TravelWeb, enterprise IT operations, ANDURA, an Odoo migration and InfraScope.",
  path: "/projects",
});

const sides = [
  {
    href: "/infrastructure",
    title: "The IT side",
    text: "Servers, networks, firewall, cameras and helping people. What I look after, and how I find out what's wrong.",
    tools: ["Windows Server", "VMware ESXi", "Check Point", "Ubuntu"],
  },
  {
    href: "/software",
    title: "The software side",
    text: "Apps I plan, write, put online and look after, from the database to the screen.",
    tools: ["TypeScript", "React", "Next.js", "PostgreSQL", "Python"],
  },
];

export default function ProjectsPage() {
  const list = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${profile.site}/projects/${p.slug}`, name: p.name })),
  };
  return (
    <>
      <JsonLd data={list} />
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Work" }])} />
      <PageIntro shape="windows"
        eyebrow="Work"
        title="Things I run and things I built"
        lead="Some of this is my IT job, some of it is my own software. Each one tells you what I did myself and how finished it really is."
      />

      <section className="section shell" aria-label="Case studies">
        <div className="work-grid work-grid-all">
          {projects.map((p, i) => (
            <ProjectCard key={p.slug} project={p} large={i === 0} headingLevel={2} />
          ))}
        </div>
      </section>

      <section className="section shell" aria-labelledby="sides-title">
        <SectionHead id="sides-title" index="In detail" title="Two sides of the same job" lead="Want more detail? Pick a side." />
        <div className="sides">
          {sides.map((s) => (
            <article key={s.href} className="side">
              <h3>
                <Link href={s.href} className="stretched">
                  {s.title}
                </Link>
              </h3>
              <p>{s.text}</p>
              <Tags items={s.tools} />
              <ArrowRight size={22} aria-hidden="true" className="side-arrow" />
            </article>
          ))}
        </div>
      </section>

      <section className="section shell" aria-labelledby="other-title">
        <SectionHead id="other-title" index="Also built" title="Smaller websites" lead="For companies and one client." />
        <ul className="other-list">
          {otherWork.map((w) => (
            <li key={w.name} className="other-row">
              <div>
                <h3>
                  <a href={w.href} target="_blank" rel="noopener noreferrer" className="stretched">
                    {w.name}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </h3>
                <p className="kicker">{w.kind}</p>
              </div>
              <p className="muted">{w.text}</p>
              <div className="other-side">
                <Tags items={w.stack} />
                <ArrowUpRight size={18} aria-hidden="true" className="other-arrow" />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <ContactBand />
    </>
  );
}
