import { ArrowUpRight } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import { ContactBand, PageIntro, ProjectCard, SectionHead, Tags } from "@/components/ui";
import { otherWork, projects } from "@/data/projects";
import { profile } from "@/data/profile";
import { breadcrumbs, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Projects",
  description:
    "Case studies by Dolgion: ITCore (IT helpdesk SaaS), enterprise IT operations, Steppeum Learn, ANDURA e-commerce, TravelWeb, an Odoo ERP migration and InfraScope monitoring.",
  path: "/projects",
});

export default function ProjectsPage() {
  const list = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${profile.site}/projects/${p.slug}`, name: p.name })),
  };
  return (
    <>
      <JsonLd data={list} />
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Projects" }])} />
      <PageIntro
        eyebrow="Projects"
        title="Work across infrastructure and software"
        lead="Products I've built, systems I run and a migration in progress. Each case study says what I did myself and what state the project is really in."
      />

      <section className="section shell" aria-label="Case studies">
        <div className="work-grid work-grid-all">
          {projects.map((p, i) => (
            <ProjectCard key={p.slug} project={p} large={i === 0} headingLevel={2} />
          ))}
        </div>
      </section>

      <section className="section shell" aria-labelledby="other-title">
        <SectionHead id="other-title" index="Also built" title="Company and client websites" lead="Smaller projects without a full case study." />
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
