import Image from "next/image";
import JsonLd from "@/components/JsonLd";
import { ContactBand, PageIntro, SectionHead, TextLink } from "@/components/ui";
import { education, principles, profile } from "@/data/profile";
import { breadcrumbs, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "About",
  description:
    "About Daniel Knight (Dolgion Oldokh), an IT Infrastructure Engineer and Software Developer in Ulaanbaatar, Mongolia: background, approach and what I'm looking for next.",
  path: "/about",
});

const facts = [
  { label: "Name", value: `${profile.name} (professional name) · ${profile.officialName} (official Mongolian name)` },
  { label: "Based in", value: profile.location },
  { label: "Current role", value: "System Engineer & IT Manager, Govikhangai Khudulmur LLC" },
  { label: "Languages", value: profile.languages.map((l) => `${l.name} (${l.level.toLowerCase()})`).join(" · ") },
  { label: "Education", value: `${education.degree}, ${education.field}, ${education.school}` },
  { label: "Looking for", value: "Systems, infrastructure, IT support engineering or software roles with an international team" },
  { label: "Availability", value: profile.availabilityLong },
];

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          url: `${profile.site}/about`,
          mainEntity: { "@type": "Person", name: profile.name, alternateName: profile.officialName, jobTitle: profile.titles },
        }}
      />
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "About" }])} />
      <PageIntro eyebrow="About" title="I fix what's broken, and build what's missing" />

      <section className="shell about" aria-label="Background">
        <div className="about-text">
          <p className="lead-lg">
            I&apos;m Daniel Knight, an IT infrastructure engineer and software developer based in Ulaanbaatar, Mongolia. My official Mongolian name
            is Dolgion Oldokh.
          </p>
          <p>
            I started in IT support at a mining exploration company. On a remote site there was often nobody to escalate to: if something
            broke, I had to work it out. That habit of following a problem until I understand it is still the one I rely on most.
          </p>
          <p>
            From there I supported POS terminals, self-service kiosks and branch systems across a KFC restaurant network, where downtime
            happens in front of customers. Today I&apos;m System Engineer &amp; IT Manager at Govikhangai Khudulmur LLC, supporting IT operations
            across a group of about 11 related companies, from Dell PowerEdge servers and the Check Point firewall to CCTV and the laptop
            that won&apos;t boot.
          </p>
          <p>
            I also write software when there&apos;s a gap no tool fills. ITCore, my helpdesk and device inventory SaaS, came directly out of
            my support work. Alongside it I&apos;ve built learning, travel and e-commerce platforms, and I&apos;m leading the group&apos;s ERP migration
            from Odoo 13 to Odoo 19.
          </p>
          <p>
            Next, I want to do this work with an international team: systems, infrastructure or software engineering, remote or with
            relocation.
          </p>
          <div className="btn-row">
            <TextLink href="/experience">Experience</TextLink>
            <TextLink href="/projects">Projects</TextLink>
            <TextLink href="/resume">Resume</TextLink>
          </div>
        </div>

        <aside className="about-side" aria-label="Quick facts">
          <Image src="/images/dolgion-portrait.webp" alt={`Portrait of ${profile.name}`} width={640} height={640} sizes="240px" className="portrait portrait-lg" />
          <dl className="facts">
            {facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </section>

      <section className="section shell" aria-labelledby="philosophy">
        <SectionHead id="philosophy" index="Technical philosophy" title="How I approach the work" />
        <div className="principles">
          {principles.map((p, i) => (
            <div key={p.title} className="principle">
              <p className="mono muted small">0{i + 1}</p>
              <h3>{p.title}</h3>
              <p className="muted">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <ContactBand />
    </>
  );
}
