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
      <PageIntro shape="laptop" eyebrow="About" title="I fix things. When there's no tool for it, I build one." />

      <section className="shell about" aria-label="Background">
        <div className="about-text">
          <p className="lead-lg">
            I&apos;m Daniel Knight, an IT infrastructure engineer and software developer based in Ulaanbaatar, Mongolia. My official Mongolian name
            is Dolgion Oldokh.
          </p>
          <p>
            I started in IT support at a mining exploration company. Out on site there was often nobody to call. If something broke, I had
            to work it out myself. I still work that way: I stay with a problem until I understand it.
          </p>
          <p>
            After that I looked after the tills, kiosks and branch systems at KFC restaurants, where everyone sees it when something stops
            working. Now I&apos;m System Engineer &amp; IT Manager at Govikhangai Khudulmur LLC. I look after IT for about 11 related companies:
            the servers, the firewall, the cameras, and the laptop that won&apos;t turn on.
          </p>
          <p>
            I also write software. ITCore, my helpdesk app, exists because requests kept coming in by phone and chat and nobody wrote them
            down. I&apos;ve also built learning, travel and online shop websites, and I&apos;m leading our move from Odoo 13 to Odoo 19.
          </p>
          <p>
            Next, I&apos;d like to do this with an international team. It could be systems, infrastructure or software. Remote is good, and
            I&apos;m happy to move.
          </p>
          <div className="btn-row">
            <TextLink href="/experience">Experience</TextLink>
            <TextLink href="/projects">Work</TextLink>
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
        <SectionHead id="philosophy" index="How I work" title="Four things I stick to" />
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
