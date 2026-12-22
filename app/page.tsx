import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Download } from "lucide-react";
import HomeStage from "@/components/scene/HomeStage";
import { ContactBand, LayerDiagram, ScopeGrid, StatusBadge, Tags, TextLink } from "@/components/ui";
import { worldInfrastructure, worldSoftware, type WorldItem } from "@/data/disciplines";
import { experience, profile } from "@/data/profile";
import { getProject, type Project } from "@/data/projects";

// The home page is one continuous story over a single 3D scene (components/scene/HomeStage):
// hero → experience → infrastructure → software → selected work.
// Each [data-chapter] tells the scene which arrangement to move to.

function WorldList({ items }: { items: WorldItem[] }) {
  return (
    <ul className="world-list">
      {items.map((it) => (
        <li key={it.name} data-reveal>
          <span className="world-item">{it.name}</span>
          <span className="world-note">{it.note}</span>
        </li>
      ))}
    </ul>
  );
}

function Still({ scene, caption }: { scene: "topology" | "layers"; caption: string }) {
  return (
    <figure className="world-still" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/images/scene/poster-${scene}.jpg`} alt="" loading="lazy" decoding="async" width={1440} height={810} />
      <figcaption className="sr-only">{caption}</figcaption>
    </figure>
  );
}

function Reel({ project, flip }: { project: Project; flip: boolean }) {
  const live = project.links.find((l) => l.href.startsWith("http") && !l.href.includes("github.com"));
  const tags = project.stack.flatMap((g) => g.items).slice(0, 6);
  return (
    <article className={`reel reel-${project.slug}${flip ? " reel-flip" : ""}`}>
      <div className="reel-media" data-clip>
        <div className="reel-media-inner">
          <Image
            src={project.cover!.src}
            width={project.cover!.width}
            height={project.cover!.height}
            alt={project.cover!.alt}
            sizes="(max-width: 900px) 100vw, 720px"
          />
        </div>
      </div>
      <div className="reel-copy">
        <p className="reel-index" data-reveal>
          <span className="mono">{project.index}</span>
          <span>{project.kicker}</span>
        </p>
        <h3 className="reel-title" data-reveal>
          <Link href={`/projects/${project.slug}`}>{project.name}</Link>
        </h3>
        <p className="reel-headline" data-reveal>
          {project.headline}
        </p>
        <dl className="reel-brief" data-reveal>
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
            <dd>
              <StatusBadge label={project.status.label} tone={project.status.tone} />
            </dd>
          </div>
        </dl>
        <div data-reveal>
          <Tags items={tags} />
        </div>
        <div className="btn-row reel-links" data-reveal>
          <Link className="btn btn-sm btn-ghost" href={`/projects/${project.slug}`}>
            Case study <ArrowRight size={14} aria-hidden="true" />
          </Link>
          {live && (
            <a className="text-link" href={live.href} target="_blank" rel="noopener noreferrer">
              Live site <ArrowUpRight size={14} aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default function HomePage() {
  const reel = ["itcore", "steppeum-learn", "travelweb", "andura"].map((s) => getProject(s)!);
  const [current, ...previous] = experience;
  const ops = getProject("enterprise-it-operations")!;

  return (
    <>
      <HomeStage />

      {/* ------------------------------------------------------------ hero */}
      <section className="hero chapter" data-chapter="0" aria-labelledby="hero-title">
        <div className="shell hero-inner">
          <div className="hero-copy">
            <div className="hero-id">
              <div className="hero-portrait">
                <Image src="/images/dolgion-portrait.webp" width={640} height={640} alt={`Portrait of ${profile.name}`} priority sizes="(max-width: 900px) 88px, 128px" />
              </div>
              <h1 id="hero-title" className="hero-heading">
                <span className="hero-name">{profile.name}</span>
                <span className="hero-official">{profile.officialName}</span>
              </h1>
            </div>
            <p className="hero-role">
              {profile.titles.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </p>
            <p className="hero-lead">
              I manage and support IT for a group of about 11 related companies, from VMware hosts and the Check Point firewall to the people who use them. I
              also build and ship full-stack software, including ITCore, my own helpdesk SaaS.
            </p>
            <div className="btn-row hero-ctas">
              <Link className="btn btn-primary" href="/projects">
                See my work <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <a className="btn btn-ghost" href={profile.cv.href} download={profile.cv.file}>
                <Download size={16} aria-hidden="true" /> Download CV
              </a>
            </div>
            <ul className="hero-links" aria-label="Contact and profiles">
              <li>
                <a href={`mailto:${profile.email}`}>Email</a>
              </li>
              <li>
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                  LinkedIn<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a href={profile.github} target="_blank" rel="noopener noreferrer">
                  GitHub<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            </ul>
            <p className="hero-meta">
              <span className="avail-dot" aria-hidden="true" />
              {profile.location}. Open to remote work, relocation and international contracts.
            </p>
          </div>
        </div>
        <span className="scroll-cue mono" aria-hidden="true">
          Scroll
        </span>
      </section>

      {/* ------------------------------------------------------------ experience */}
      <section className="section home-exp" aria-labelledby="exp-title">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow">Professional experience</p>
              <h2 id="exp-title">IT management across about 11 related companies</h2>
            </div>
            <TextLink href="/experience">Full experience</TextLink>
          </div>
          <div className="now">
            <div className="now-side">
              <p className="mono now-period">{current.period}</p>
              <h3 className="now-role">{current.role}</h3>
              <p className="now-company">{current.company}</p>
              <p className="muted now-summary">{current.summary}</p>
              <TextLink href="/projects/enterprise-it-operations">Read the case study</TextLink>
            </div>
            <ScopeGrid scope={current.scope!} />
          </div>
          <ol className="timeline" aria-label="Previous roles">
            {previous.map((r) => (
              <li key={r.company + r.period} className="timeline-row">
                <span className="timeline-period mono">{r.period}</span>
                <span>
                  <span className="timeline-role">{r.role}</span>
                  <span className="timeline-company">{r.company}</span>
                </span>
                <span className="timeline-text">{r.summary}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ------------------------------------------------------------ world 01 */}
      <section id="infrastructure-world" className="chapter world" data-chapter="1" aria-labelledby="w1-title">
        <div className="shell world-grid">
          <div className="world-copy">
            <p className="world-kicker" data-reveal>
              <span className="mono">IT infrastructure &amp; enterprise operations</span>
            </p>
            <h2 id="w1-title" className="world-title" data-reveal>
              The systems a business runs on.
            </h2>
            <p className="world-lead" data-reveal>
              This is my day job: servers and virtualisation, the network edge, endpoints, cameras and business applications, down to the
              person whose laptop won&apos;t boot.
            </p>
            <Still scene="topology" caption="Rendered still of the infrastructure scene: an abstract network, not a real topology." />
            <WorldList items={worldInfrastructure} />
            <div className="world-diagram" data-reveal>
              <LayerDiagram layers={ops.architecture.layers} note="Anonymised: the kinds of systems in my current role, not the real topology." label="Anonymised infrastructure layers" />
            </div>
            <div className="btn-row" data-reveal>
              <TextLink href="/infrastructure">Infrastructure portfolio</TextLink>
              <TextLink href="/projects/enterprise-it-operations">Enterprise IT operations case study</TextLink>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ world 02 */}
      <section id="software-world" className="chapter world" data-chapter="2" aria-labelledby="w2-title">
        <div className="shell world-grid">
          <div className="world-copy">
            <p className="world-kicker" data-reveal>
              <span className="mono">Software engineering</span>
            </p>
            <h2 id="w2-title" className="world-title" data-reveal>
              Software built on that foundation.
            </h2>
            <p className="world-lead" data-reveal>
              I build complete applications: data model, API, interface, deployment and upkeep. The panes in the scene carry real screenshots
              of ITCore, Steppeum and ANDURA.
            </p>
            <Still scene="layers" caption="Rendered still of the software scene, with real screenshots of ITCore, Steppeum and ANDURA." />
            <WorldList items={worldSoftware} />
            <div className="btn-row" data-reveal>
              <TextLink href="/software">Software portfolio</TextLink>
              <TextLink href={profile.github} external>
                GitHub
              </TextLink>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ work */}
      <section id="work" className="chapter chapter-work" data-chapter="3" aria-labelledby="work-title">
        <div className="shell">
          <div className="work-head">
            <p className="world-kicker" data-reveal>
              <span className="mono">Selected work</span> Real products, described honestly
            </p>
            <h2 id="work-title" className="world-title" data-reveal>
              What I&apos;ve built and run.
            </h2>
            <p className="world-lead" data-reveal>
              Each project states the problem, the solution and where it really stands, including what hasn&apos;t happened yet.
            </p>
          </div>
          <div className="reels" data-scene-dim>
            {reel.map((p, i) => (
              <Reel key={p.slug} project={p} flip={i % 2 === 1} />
            ))}
          </div>
          <div className="work-more" data-reveal>
            <TextLink href="/projects">All seven projects</TextLink>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ beyond technology */}
      <section className="home-beyond" aria-labelledby="beyond-teaser-title">
        <div className="shell home-beyond-inner">
          <div className="home-beyond-photo" data-reveal>
            <Image src="/images/beyond/dolgion-guitar.webp" alt="Daniel Knight playing an acoustic guitar" width={1536} height={1024} sizes="(min-width: 900px) 45vw, 100vw" />
          </div>
          <div>
            <p className="eyebrow">Beyond Technology</p>
            <h2 id="beyond-teaser-title" data-reveal>
              A life shaped by creativity, exploration, and curiosity.
            </h2>
            <p className="muted" data-reveal>
              Away from servers and code, I play music, take photographs, film, travel and fly a drone.
            </p>
            <ul data-reveal>
              {["Music", "Photography", "Film", "Travel", "Drone"].map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <div data-reveal>
              <TextLink href="/talent">Step inside</TextLink>
            </div>
          </div>
        </div>
      </section>

      <ContactBand />
    </>
  );
}
