import AreaList, { AreaIndex } from "@/components/AreaList";
import JsonLd from "@/components/JsonLd";
import SceneSlot from "@/components/scene/SceneSlot";
import { ContactBand, Figure, PageIntro, ProjectCard, SectionHead, TextLink } from "@/components/ui";
import { softwareAreas } from "@/data/disciplines";
import { getProject } from "@/data/projects";
import { skills } from "@/data/profile";
import { breadcrumbs, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Software Engineering & Development",
  description:
    "Software portfolio: full-stack and SaaS development with Next.js, React, TypeScript, PostgreSQL, Python and FastAPI. ITCore, Steppeum, ANDURA, TravelWeb and InfraScope.",
  path: "/software",
});

export default function SoftwarePage() {
  const built = ["itcore", "steppeum-learn", "travelweb", "andura"].map((s) => getProject(s)!);
  const dev = skills.find((s) => s.group === "Development")!;
  return (
    <>
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Software" }])} />
      <PageIntro shape="code"
        eyebrow="Work · The software side"
        title="I build the whole app"
        lead="A helpdesk, a language-learning site, a travel site, an online shop and a monitoring tool. I plan the data, write the code, put it online and look after it."
      >
        <div className="btn-row">
          <TextLink href="/projects">All my work</TextLink>
          <TextLink href="/infrastructure">The IT side</TextLink>
        </div>
      </PageIntro>

      <div className="page-stage">
        <SceneSlot scene="layers" />
        <p className="shell scene-note">The screens in this 3D picture are real: ITCore, Steppeum Learn and ANDURA. Bigger versions are below.</p>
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
        <SectionHead id="sw-projects-title" index="Projects" title="What I've built" />
        <div className="work-grid">
          {built.map((p, i) => (
            <ProjectCard key={p.slug} project={p} large={i === 0} />
          ))}
        </div>
      </section>

      <section className="section shell" aria-labelledby="sw-skills-title">
        <SectionHead id="sw-skills-title" index="Tools" title="What I build with" lead={dev.context} />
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
