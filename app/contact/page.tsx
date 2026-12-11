import { ArrowUpRight, Mail } from "lucide-react";
import CopyEmail from "@/components/CopyEmail";
import JsonLd from "@/components/JsonLd";
import { PageIntro } from "@/components/ui";
import { profile } from "@/data/profile";
import { breadcrumbs, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Contact",
  description: "Contact Dolgion, IT Systems Engineer & Software Developer in Ulaanbaatar, Mongolia. Open to international opportunities.",
  path: "/contact",
});

const channels = [
  { label: "LinkedIn", value: "linkedin.com/in/dolgion-o", href: profile.linkedin },
  { label: "GitHub", value: "github.com/PiggyDan", href: profile.github },
];

export default function ContactPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          url: `${profile.site}/contact`,
          mainEntity: { "@type": "Person", name: profile.name, email: `mailto:${profile.email}`, sameAs: [profile.linkedin, profile.github] },
        }}
      />
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Contact" }])} />
      <PageIntro
        eyebrow="Contact"
        title="Let's talk"
        lead="If you're hiring for infrastructure, systems administration, IT support engineering or software development, email is the best way to reach me."
      />

      <section className="shell contact" aria-label="Contact details">
        <div className="contact-main">
          <p className="eyebrow">Email</p>
          <a className="contact-email" href={`mailto:${profile.email}?subject=Opportunity%20for%20Dolgion`}>
            {profile.email}
          </a>
          <div className="btn-row">
            <a className="btn btn-primary" href={`mailto:${profile.email}?subject=Opportunity%20for%20Dolgion`}>
              <Mail size={16} aria-hidden="true" /> Write an email
            </a>
            <CopyEmail email={profile.email} />
          </div>
          <p className="muted small contact-hint">
            Helpful to include: the role, the team, whether it&apos;s remote or on-site, and the country of employment.
          </p>
        </div>

        <dl className="contact-list">
          {channels.map((c) => (
            <div key={c.label}>
              <dt>{c.label}</dt>
              <dd>
                <a href={c.href} target="_blank" rel="noopener noreferrer" className="contact-link">
                  {c.value} <ArrowUpRight size={15} aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </dd>
            </div>
          ))}
          <div>
            <dt>Name</dt>
            <dd>{profile.name}</dd>
          </div>
          <div>
            <dt>Location</dt>
            <dd>{profile.location} (UTC+8)</dd>
          </div>
          <div>
            <dt>Availability</dt>
            <dd>{profile.availabilityLong}</dd>
          </div>
          <div>
            <dt>Languages</dt>
            <dd>{profile.languages.map((l) => `${l.name} (${l.level.toLowerCase()})`).join(" · ")}</dd>
          </div>
        </dl>
      </section>
    </>
  );
}
