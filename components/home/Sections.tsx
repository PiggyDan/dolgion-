"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Download, Facebook, Github, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import { profile, type Tone } from "@/data/profile";
import Console from "./Console";
import { useData } from "./i18n";

function Head({ id, n, eyebrow, title, lead }: { id: string; n: string; eyebrow: string; title: string; lead?: string }) {
  return (
    <header className="sec-head">
      <p className="kick">
        <span className="kick-n">{n}</span> {eyebrow}
      </p>
      <h2 id={`${id}-title`} className="sec-title">
        {title}
      </h2>
      {lead && <p className="sec-lead">{lead}</p>}
    </header>
  );
}

export const Dot = ({ tone }: { tone: Tone }) => <span className={`dot dot-${tone}`} aria-hidden="true" />;

/* ---------- Work ---------- */

export function Work() {
  const { t: T, caseStudies, otherWork } = useData();
  return (
    <section id="work" className="sec" aria-labelledby="work-title">
      <div className="shell-x">
        <Head id="work" n="A" eyebrow={T.work.eyebrow} title={T.work.title} lead={T.work.lead} />
        <ol className="cases">
          {caseStudies.map((s) => (
            <li key={s.slug} className="case">
              <div className="case-top">
                <span className="case-i">{s.index}</span>
                <span className="case-k">{s.kicker}</span>
              </div>
              <h3 className="case-t">
                <Link href={`/work/${s.slug}`}>{s.title}</Link>
              </h3>
              <p className="case-s">{s.summary}</p>
              <p className="case-status">
                <Dot tone={s.status.tone} /> {s.status.label}
              </p>
              {s.facts && (
                <ul className="case-facts">
                  {s.facts.slice(0, 3).map((f) => (
                    <li key={f.label}>
                      <strong>{f.value}</strong>
                      <span>{f.label}</span>
                    </li>
                  ))}
                </ul>
              )}
              <ul className="chips" aria-label={T.stack}>
                {s.stack.slice(0, 6).map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <Link className="go" href={`/work/${s.slug}`}>
                {T.work.read} <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ol>

        <h3 className="sub-title">{T.work.other}</h3>
        <p className="sub-lead">{T.work.otherLead}</p>
        <ul className="projs">
          {otherWork.map((w) => (
            <li key={w.name} className="proj">
              <p className="proj-k">{w.kind}</p>
              <h4 className="proj-t">{w.name}</h4>
              <p className="proj-s">{w.text}</p>
              <ul className="chips chips-sm">
                {w.stack.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              {w.links.map((l) => (
                <a key={l.href} className="go go-sm" href={l.href} target="_blank" rel="noopener">
                  {l.label} <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              ))}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Experience ---------- */

export function Experience() {
  const { t: T, experience } = useData();
  return (
    <section id="experience" className="sec" aria-labelledby="experience-title">
      <div className="shell-x">
        <Head id="experience" n="B" eyebrow={T.exp.eyebrow} title={T.exp.title} />
        <ol className="roles">
          {experience.map((e) => (
            <li key={e.company + e.period} className="role">
              <div className="role-when">
                <span className="role-period">{e.period}</span>
                <span className="role-ctx">{e.context}</span>
              </div>
              <div className="role-main">
                <h3 className="role-t">{e.role}</h3>
                <p className="role-co">{e.company}</p>
                <ul className="ticks">
                  {e.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- Skills ---------- */

export function Skills() {
  const { t: T, skills } = useData();
  return (
    <section id="skills" className="sec" aria-labelledby="skills-title">
      <div className="shell-x">
        <Head id="skills" n="C" eyebrow={T.skills.eyebrow} title={T.skills.title} />
        <div className="skills">
          <ul className="groups">
            {skills.map((g) => (
              <li key={g.group} className="group">
                <h3 className="group-t">{g.group}</h3>
                <p className="group-c">{g.context}</p>
                <ul className="chips">
                  {g.items.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <Console />
        </div>
      </div>
    </section>
  );
}

/* ---------- About ---------- */

export function About() {
  const { t: T, about, me } = useData();
  return (
    <section id="about" className="sec" aria-labelledby="about-title">
      <div className="shell-x">
        <Head id="about" n="D" eyebrow={T.about.eyebrow} title={T.about.title} />
        <div className="bio">
          <div className="me">
            <Image src="/dolgion-avatar.webp" alt={me.name} width={96} height={96} />
            <div>
              <p className="me-n">{me.name}</p>
              <p className="me-p">{me.positioning.join(" · ")}</p>
            </div>
          </div>
          <div className="story">
            {about.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <dl className="meta">
            {about.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/* ---------- Contact ---------- */

const svg = (children: ReactNode) => (
  <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const WhatsApp = () =>
  svg(
    <>
      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
      <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
    </>,
  );
const Telegram = () => svg(<path d="M15 10l-4 4 6 6 4-16-18 7 4 2 2 6 3-4" />);
const Viber = () =>
  svg(
    <>
      <path d="M12 3c-5 0-8 2.2-8 7.2 0 3 1.1 4.8 3 5.9V20l3-2.5c.6.1 1.3.1 2 .1 5 0 8-2.2 8-7.4S17 3 12 3z" />
      <path d="M9.6 8.3c.4-.5 1-.4 1.3 0l.5.8c.2.4.1.8-.2 1.1l-.3.2c.3.9 1 1.6 1.9 1.9l.2-.3c.3-.3.7-.4 1.1-.2l.8.5c.4.3.5.9 0 1.3-.6.6-1.5.8-2.3.4a6.5 6.5 0 0 1-3.4-3.4c-.4-.8-.2-1.7.4-2.3z" />
      <path d="M13 6.6a3.4 3.4 0 0 1 2.9 2.9" />
    </>,
  );

const SOCIALS: { label: string; href: string; icon: ReactNode; external?: boolean }[] = [
  { label: "LinkedIn", href: profile.linkedin, icon: <Linkedin size={22} />, external: true },
  { label: "GitHub", href: profile.github, icon: <Github size={22} />, external: true },
  { label: "WhatsApp", href: profile.whatsapp, icon: <WhatsApp />, external: true },
  { label: "Telegram", href: profile.telegram, icon: <Telegram />, external: true },
  { label: "Viber", href: profile.viber, icon: <Viber /> },
  { label: "Facebook", href: profile.facebook, icon: <Facebook size={22} />, external: true },
];

export function Contact() {
  const { t: T, me } = useData();
  return (
    <section id="contact" className="sec sec-contact" aria-labelledby="contact-title">
      <div className="shell-x">
        <Head id="contact" n="E" eyebrow={T.contact.eyebrow} title={T.contact.title} lead={T.contact.lead} />
        <div className="contact">
          <div className="contact-main">
            <a className="mail" href={`mailto:${profile.email}`}>
              <Mail size={22} aria-hidden="true" /> {profile.email}
            </a>
            <a className="phone" href={`tel:${profile.phone.replace(/\s/g, "")}`}>
              <Phone size={17} aria-hidden="true" /> {profile.phone}
            </a>
            <p className="avail">
              <Dot tone="live" /> {me.availability}
            </p>
            <p className="loc">
              <MapPin size={15} aria-hidden="true" /> {me.location}
            </p>
            <div className="cv-row">
              <a className="cta cta-solid" href={profile.cv.href} target="_blank" rel="noopener">
                <Download size={15} aria-hidden="true" /> {T.cvEn}
              </a>
              <a className="cta cta-line" href={profile.cvMn.href} target="_blank" rel="noopener">
                <Download size={15} aria-hidden="true" /> {T.cvMn}
              </a>
            </div>
          </div>
          <ul className="socials">
            {SOCIALS.map((s) => (
              <li key={s.label}>
                <a href={s.href} {...(s.external ? { target: "_blank", rel: "noopener" } : {})}>
                  {s.icon}
                  <span>{s.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="foot">
      <div className="shell-x foot-in">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <span className="pwr">
          Powered by <strong>Daniel Knight</strong>
        </span>
      </div>
    </footer>
  );
}
