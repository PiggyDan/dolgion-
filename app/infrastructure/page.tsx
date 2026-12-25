import AreaList, { AreaIndex } from "@/components/AreaList";
import JsonLd from "@/components/JsonLd";
import SceneSlot from "@/components/scene/SceneSlot";
import { ContactBand, LayerDiagram, PageIntro, SectionHead, TextLink } from "@/components/ui";
import { infrastructureAreas, troubleshootingLayers } from "@/data/disciplines";
import { getProject } from "@/data/projects";
import { skills } from "@/data/profile";
import { breadcrumbs, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Infrastructure & Systems Engineering",
  description:
    "IT infrastructure portfolio: systems administration, Windows Server and Active Directory, Ubuntu Linux, VMware ESXi, networking, Check Point firewall and VPN, endpoint management and IT service management.",
  path: "/infrastructure",
});

export default function InfrastructurePage() {
  const ops = getProject("enterprise-it-operations")!;
  const infra = skills.find((s) => s.group === "Infrastructure")!;
  return (
    <>
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Infrastructure" }])} />
      <PageIntro shape="rack"
        eyebrow="Work · The IT side"
        title="I keep the systems running"
        lead="I look after IT for about 11 related companies: the servers, the network, the firewall, the cameras, the business apps, and the person whose laptop won't turn on."
      >
        <div className="btn-row">
          <TextLink href="/projects">All my work</TextLink>
          <TextLink href="/projects/enterprise-it-operations">More about this job</TextLink>
          <TextLink href="/software">The software side</TextLink>
        </div>
      </PageIntro>

      <div className="page-stage">
        <SceneSlot scene="topology" />
        <p className="shell scene-note">Just a 3D picture of connected systems, not a real network map.</p>
      </div>

      <section className="section shell" aria-labelledby="env-title">
        <SectionHead
          id="env-title"
          index="Where I work"
          title="What I look after"
          lead="The kinds of systems in my current job, with the private details left out."
        />
        <LayerDiagram layers={ops.architecture.layers} note={ops.architecture.note} label="Anonymised infrastructure layers" />
      </section>

      <AreaIndex areas={infrastructureAreas} />
      <div className="shell">
        <AreaList areas={infrastructureAreas} />
      </div>

      <section className="section shell" aria-labelledby="layers-title">
        <SectionHead id="layers-title" index="How I fix things" title="What I ask first" lead="When I see a problem for the first time, I go through these in order." />
        <ol className="trouble">
          {troubleshootingLayers.map((l, i) => (
            <li key={l.name} className="trouble-row">
              <span className="mono muted">{String(i + 1).padStart(2, "0")}</span>
              <span className="trouble-name">{l.name}</span>
              <span className="muted">{l.text}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="section shell" aria-labelledby="inf-skills-title">
        <SectionHead id="inf-skills-title" index="Tools" title="What I work with" lead={infra.context} />
        <ul className="pill-cloud">
          {infra.items.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>

      <ContactBand />
    </>
  );
}
