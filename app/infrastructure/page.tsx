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
      <PageIntro
        eyebrow="01 — Infrastructure & Systems"
        title="Keeping the technology a business runs on working"
        lead="Day to day, I support IT operations for a group of about 11 related companies: servers and virtualisation, the network edge, endpoints, cameras and business applications, down to the person whose laptop won't boot."
      >
        <div className="btn-row">
          <TextLink href="/projects/enterprise-it-operations">Enterprise IT operations case study</TextLink>
          <TextLink href="/experience">Experience</TextLink>
        </div>
      </PageIntro>

      <div className="page-stage">
        <SceneSlot scene="topology" />
        <p className="shell scene-note">Abstract 3D illustration of connected systems. Not a real network map.</p>
      </div>

      <section className="section shell" aria-labelledby="env-title">
        <SectionHead
          id="env-title"
          index="Environment"
          title="The layers I work across"
          lead="An anonymised view of the environment in my current role. It shows the kinds of systems involved, not the real topology."
        />
        <LayerDiagram layers={ops.architecture.layers} note={ops.architecture.note} label="Anonymised infrastructure layers" />
      </section>

      <AreaIndex areas={infrastructureAreas} />
      <div className="shell">
        <AreaList areas={infrastructureAreas} />
      </div>

      <section className="section shell" aria-labelledby="layers-title">
        <SectionHead id="layers-title" index="Method" title="Troubleshooting by layer" lead="How I approach a problem I haven't seen before." />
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
        <SectionHead id="inf-skills-title" index="Skills" title="Infrastructure toolkit" lead={infra.context} />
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
