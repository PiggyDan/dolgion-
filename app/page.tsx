import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import LocalClock from "@/components/home/LocalClock";
import Title3D from "@/components/Title3D";
import { worldInfrastructure, worldSoftware } from "@/data/disciplines";
import { experience, profile } from "@/data/profile";
import { getProject, type Project } from "@/data/projects";

// Home: name and role first, then the work, the two disciplines, experience and contact.
// The look (dots, bracket labels, big capitals) lives in theme.css. data-shape picks the 3D object
// behind each section (components/scene/DotScene).

const ORDER = ["itcore", "enterprise-it-operations", "steppeum-learn", "travelweb", "andura", "odoo-migration", "infrascope"];

function Label({ children }: { children: React.ReactNode }) {
  return <p className="hx-label">[ {children} ]</p>;
}

function Row({ project }: { project: Project }) {
  const live = project.links.find((l) => l.href.startsWith("http"));
  const shots = [project.cover, ...project.shots].filter((s) => s !== undefined);
  const tools = project.stack.flatMap((g) => g.items).slice(0, 6);
  return (
    <details className="hx-row" name="work">
      <summary>
        <h3>{project.name}</h3>
        <span className="hx-chips">
          {project.kicker.split(" · ").map((k) => (
            <span key={k}>{k}</span>
          ))}
        </span>
        <span className="hx-plus" aria-hidden="true" />
        <span className="hx-strip" aria-hidden="true">
          {shots.length > 0
            ? shots.map((s) => <Image key={s.src} src={s.src} alt="" width={s.width} height={s.height} sizes="220px" />)
            : tools.map((t) => (
                <span key={t} className="hx-tile">
                  {t}
                </span>
              ))}
        </span>
      </summary>
      <div className="hx-open">
        <div className="hx-open-copy">
          <p className="hx-open-head">{project.headline}</p>
          <dl>
            <div>
              <dt>Problem</dt>
              <dd>{project.brief.problem}</dd>
            </div>
            <div>
              <dt>Solution</dt>
              <dd>{project.brief.solution}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{project.status.label}</dd>
            </div>
          </dl>
          <div className="hx-btns">
            <Link className="hx-btn is-solid" href={`/projects/${project.slug}`}>
              Case study<span className="sr-only">: {project.name}</span>
            </Link>
            {live && (
              <a className="hx-btn" href={live.href} target="_blank" rel="noopener noreferrer">
                {live.href.includes("github.com") ? "GitHub" : "Live site"} <ArrowUpRight size={12} aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </div>
        </div>
        {project.cover && (
          <Image src={project.cover.src} alt={project.cover.alt} width={project.cover.width} height={project.cover.height} sizes="(min-width: 900px) 55vw, 100vw" />
        )}
      </div>
    </details>
  );
}

export default function HomePage() {
  return (
    <div className="hx">
      {/* ------------------------------------------------------------ hero */}
      <section className="hx-hero" aria-labelledby="hero-title" data-shape="rack" data-x="0.63" data-top="">
        <div className="hx-wrap hx-hero-main">
          <div>
            <p className="hx-label hx-roles">
              {profile.titles.map((t) => (
                <span key={t}>[ {t} ]</span>
              ))}
            </p>
            <h1 id="hero-title">
              <Title3D>{profile.name}</Title3D>
            </h1>
            <p className="hx-official">{profile.officialName}</p>
          </div>
          <div className="hx-intro">
            <p>
              I look after IT for a group of about 11 related companies. I also build my own software, like ITCore, a helpdesk app.
            </p>
            <div className="hx-btns">
              <a className="hx-btn is-solid" href="#work">
                See my work
              </a>
              <a className="hx-btn" href={profile.cv.href} download={profile.cv.file}>
                Download CV
              </a>
            </div>
          </div>
        </div>
        <div className="hx-wrap">
          <div className="hx-bar">
            <span>{profile.location}</span>
            <LocalClock />
            <span>Open to remote &amp; relocation</span>
            <span className="hx-bar-links">
              <a href={`mailto:${profile.email}`}>Email +</a>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn +<span className="sr-only"> (opens in a new tab)</span>
              </a>
              <a href={profile.github} target="_blank" rel="noopener noreferrer">
                GitHub +<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </span>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ work */}
      <section id="work" className="hx-work" data-shape="windows" data-glow="0.5" aria-labelledby="work-title">
        <div className="hx-wrap hx-statement">
          <h2 id="work-title" className="hx-lead lit">
            I keep companies online, and I build my own software. These are the real projects: what works, and what still isn&apos;t finished.
          </h2>
          <Label>Projects ({ORDER.length})</Label>
        </div>
        <div className="hx-rows">
          {ORDER.map((slug) => (
            <Row key={slug} project={getProject(slug)!} />
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------ disciplines */}
      <section className="hx-wrap hx-do" aria-labelledby="do-title" data-shape="code" data-x="0.72">
        <h2 id="do-title" className="hx-big">
          <Title3D>What I actually do.</Title3D>
        </h2>
        <p className="hx-lead lit">
          At work, I look after servers, networks and the laptop that won&apos;t turn on. When I write software, I do the whole thing: the database, the screens,
          putting it online, and fixing it later.
        </p>
        <div className="hx-cols">
          <div>
            <h3 className="hx-label">[ Infrastructure ]</h3>
            <ul>
              {worldInfrastructure.map((w) => (
                <li key={w.name}>{w.name}</li>
              ))}
            </ul>
            <Link className="hx-btn" href="/infrastructure">
              Infrastructure <ArrowUpRight size={12} aria-hidden="true" />
            </Link>
          </div>
          <div>
            <h3 className="hx-label">[ Software ]</h3>
            <ul>
              {worldSoftware.map((w) => (
                <li key={w.name}>{w.name}</li>
              ))}
            </ul>
            <Link className="hx-btn" href="/software">
              Software <ArrowUpRight size={12} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ experience */}
      <section className="hx-exp" data-shape="steps" data-glow="0.28" aria-labelledby="exp-title">
        <div className="hx-wrap hx-exp-head">
          <h2 id="exp-title" className="hx-big">
            <Title3D>Experience.</Title3D>
          </h2>
          <Link className="hx-btn" href="/experience">
            Full experience <ArrowUpRight size={12} aria-hidden="true" />
          </Link>
        </div>
        <ol>
          {experience.map((r) => (
            <li key={r.company + r.period}>
              <div className="hx-wrap hx-job">
                <span className="hx-label">{r.period}</span>
                <div>
                  <h3>{r.role}</h3>
                  <p>{r.company}</p>
                </div>
                <p className="hx-job-text">{r.summary}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ------------------------------------------------------------ beyond technology */}
      <section className="hx-wrap hx-beyond" data-shape="note" data-x="0.3" data-glow="0.6" aria-labelledby="beyond-title">
        <div>
          <Label>Beyond technology</Label>
          <h2 id="beyond-title" className="hx-lead lit">
            Away from servers and code, I play music, take photographs, film, travel and fly a drone.
          </h2>
          <Link className="hx-btn" href="/talent">
            Step inside <ArrowUpRight size={12} aria-hidden="true" />
          </Link>
        </div>
        <Image src="/images/beyond/dolgion-guitar.webp" alt="Daniel Knight playing an acoustic guitar" width={1536} height={1024} sizes="(min-width: 900px) 55vw, 100vw" />
      </section>

      {/* ------------------------------------------------------------ contact */}
      <section className="hx-wrap hx-contact" data-shape="envelope" data-x="0.68" aria-labelledby="contact-title">
        <h2 id="contact-title" className="hx-big">
          <Title3D>{"Let's work together."}</Title3D>
        </h2>
        <div>
          <Label>Get in touch</Label>
          <p>Need someone for IT or software? I can work remotely or move, and I&apos;m open to international contracts.</p>
          <div className="hx-btns">
            <a className="hx-btn is-solid" href={`mailto:${profile.email}?subject=Opportunity%20for%20Daniel%20Knight`}>
              Email me
            </a>
            <a className="hx-btn" href={profile.cv.href} download={profile.cv.file}>
              Download CV
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
