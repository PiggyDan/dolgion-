import AreaList, { AreaIndex } from "@/components/AreaList";
import JsonLd from "@/components/JsonLd";
import SceneSlot from "@/components/scene/SceneSlot";
import { ContactBand, Figure, PageIntro, ProjectCard, SectionHead } from "@/components/ui";
import { softwareAreas } from "@/data/disciplines";
import { getProject } from "@/data/projects";
import { skills } from "@/data/profile";
import { breadcrumbs, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Software Engineering & Development",
  description:
    "Software portfolio: full-stack and SaaS development with Next.js, React, TypeScript, PostgreSQL, Python and FastAPI. ITCore, Steppeum Learn, ANDURA, TravelWeb and InfraScope.",
  path: "/software",
});

export default function SoftwarePage() {
  const built = ["itcore", "steppeum-learn", "andura", "travelweb"].map((s) => getProject(s)!);
  const dev = skills.find((s) => s.group === "Development")!;
  return (
    <>
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Software" }])} />
      <PageIntro
        eyebrow="02 — Software Engineering"
        title="Building complete applications, end to end"
        lead="I build the tools that are missing: a helpdesk SaaS, learning and travel platforms, an e-commerce engine and open-source monitoring. I design the data model, write the code, deploy it and keep it running."
      />

      <div className="page-stage">
        <SceneSlot scene="layers" />
        <p className="shell scene-note">3D panes carry real screenshots of ITCore, Steppeum Learn and ANDURA. Full-size captures follow below.</p>
      </div>

      <section className="shell showcase" aria-label="Screenshots of live products">
        <div className="showcase-main">
          <Figure shot={built[0].cover!} priority sizes="(max-width: 1024px) 100vw, 760px" />
        </div>
        <div className="showcase-side">
          <Figure shot={built[1].cover!} sizes="(max-width: 1024px) 100vw, 420px" />
          <Figure shot={built[2].cover!} sizes="(max-width: 1024px) 100vw, 420px" />
        </div>
      </section>

      <AreaIndex areas={softwareAreas} />
      <div className="shell">
        <AreaList areas={softwareAreas} />
      </div>

      <section className="section shell" aria-labelledby="sw-projects-title">
        <SectionHead id="sw-projects-title" index="Case studies" title="Software I've built" />
        <div className="work-grid">
          {built.map((p, i) => (
            <ProjectCard key={p.slug} project={p} large={i === 0} />
          ))}
        </div>
      </section>

      <section className="section shell" aria-labelledby="sw-skills-title">
        <SectionHead id="sw-skills-title" index="Skills" title="Development toolkit" lead={dev.context} />
        <ul className="pill-cloud">
          {dev.items.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>

      <ContactBand />
    </>
  );
}
