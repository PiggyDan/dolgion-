import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { profile, type Role } from "@/data/profile";
import Title3D from "@/components/Title3D";
import type { Project, Shot, Tone } from "@/data/projects";

/** Page opening. `shape` is the 3D object behind it (see components/scene/DotScene). */
export function PageIntro({ eyebrow, title, lead, shape, children }: { eyebrow: string; title: string; lead?: ReactNode; shape: string; children?: ReactNode }) {
  return (
    <header className="page-intro shell" data-shape={shape} data-top="">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="display">
        <Title3D>{title}</Title3D>
      </h1>
      {lead && <p className="lead">{lead}</p>}
      {children}
    </header>
  );
}

export function SectionHead({ index, title, lead, id, action }: { index?: string; title: string; lead?: ReactNode; id?: string; action?: ReactNode }) {
  return (
    <div className="section-head">
      <div>
        {index && <p className="eyebrow">{index}</p>}
        <h2 id={id}>{title}</h2>
        {lead && <p className="section-lead">{lead}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatusBadge({ label, tone }: { label: string; tone: Tone }) {
  return (
    <span className={`status status-${tone}`}>
      <span className="status-dot" aria-hidden="true" />
      {label}
    </span>
  );
}

export function Tags({ items, label = "Technologies" }: { items: string[]; label?: string }) {
  return (
    <ul className="tags" aria-label={label}>
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

export function TextLink({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  if (external || href.startsWith("http")) {
    return (
      <a className="text-link" href={href} target="_blank" rel="noopener noreferrer">
        {children} <ArrowUpRight size={14} aria-hidden="true" />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link className="text-link" href={href}>
      {children} <ArrowRight size={14} aria-hidden="true" />
    </Link>
  );
}

/** A real screenshot in a quiet browser-style frame. */
export function Figure({ shot, priority, sizes, frame = true }: { shot: Shot; priority?: boolean; sizes?: string; frame?: boolean }) {
  const isPhone = shot.height > shot.width;
  return (
    <figure className={`figure${isPhone ? " figure-phone" : ""}`}>
      <div className={frame ? "frame" : "frame frame-bare"}>
        {frame && !isPhone && (
          <div className="frame-bar" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        )}
        <Image
          src={shot.src}
          width={shot.width}
          height={shot.height}
          alt={shot.alt}
          priority={priority}
          sizes={sizes ?? (isPhone ? "(max-width: 768px) 60vw, 300px" : "(max-width: 1024px) 100vw, 1100px")}
        />
      </div>
      <figcaption>{shot.caption}</figcaption>
    </figure>
  );
}

/** Responsibilities grouped by area: what the work is and what it runs on. */
export function ScopeGrid({ scope }: { scope: NonNullable<Role["scope"]> }) {
  return (
    <ul className="scope">
      {scope.map((s) => (
        <li key={s.area}>
          <p className="scope-area">{s.area}</p>
          <p>{s.work}</p>
          <p className="scope-tools">{s.tools.join(" · ")}</p>
        </li>
      ))}
    </ul>
  );
}

/** Anonymised architecture: one row per layer, top to bottom. */
export function LayerDiagram({ layers, note, label }: { layers: { name: string; items: string[] }[]; note?: string; label: string }) {
  return (
    <figure className="layers" aria-label={label}>
      <ol>
        {layers.map((layer, i) => (
          <li key={layer.name} className="layer">
            <span className="layer-index mono" aria-hidden="true">
              L{i + 1}
            </span>
            <span className="layer-name">{layer.name}</span>
            <ul className="layer-items">
              {layer.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      {note && <figcaption className="note">{note}</figcaption>}
    </figure>
  );
}

export function ProjectCard({ project, large, headingLevel = 3 }: { project: Project; large?: boolean; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  const tags = project.stack.flatMap((g) => g.items).slice(0, large ? 6 : 4);
  return (
    <article className={`project-card${large ? " project-card-large" : ""}`}>
      <div className="project-media">
        {project.cover ? (
          <Image
            src={project.cover.src}
            width={project.cover.width}
            height={project.cover.height}
            alt={project.cover.alt}
            sizes={large ? "(max-width: 1024px) 100vw, 760px" : "(max-width: 768px) 100vw, 560px"}
          />
        ) : (
          <DiagramThumb />
        )}
      </div>
      <div className="project-body">
        <div className="project-meta">
          <span className="mono">{project.index}</span>
          <StatusBadge label={project.status.label} tone={project.status.tone} />
        </div>
        <p className="kicker">{project.kicker}</p>
        <H className="project-title">
          <Link href={`/projects/${project.slug}`} className="stretched">
            {project.name}
          </Link>
        </H>
        <p className="project-headline">{project.headline}</p>
        <Tags items={tags} />
        <span className="project-more" aria-hidden="true">
          Read more <ArrowRight size={15} />
        </span>
      </div>
    </article>
  );
}

/** Abstract stand-in for projects whose real systems can't be shown (internal infrastructure). */
function DiagramThumb() {
  const rows = ["Users & sites", "Edge & VPN", "Network", "Compute", "Business systems"];
  return (
    <div className="diagram-thumb" aria-hidden="true">
      {rows.map((r, i) => (
        <div key={r} className="diagram-thumb-row" style={{ marginLeft: `${i * 4}%` }}>
          <span className="mono">L{i + 1}</span>
          {r}
        </div>
      ))}
    </div>
  );
}

export function ContactBand() {
  return (
    <section className="contact-band" aria-labelledby="contact-band-title" data-shape="envelope">
      <div className="shell contact-band-inner">
        <div>
          <p className="eyebrow">Contact</p>
          <h2 id="contact-band-title" className="contact-band-title lit">
            Need someone for IT or software?
          </h2>
          <p className="section-lead">I can work remotely or move, and I&apos;m open to international contracts.</p>
        </div>
        <div className="btn-row">
          <a className="btn btn-primary" href={`mailto:${profile.email}?subject=Opportunity%20for%20Daniel%20Knight`}>
            Email me
          </a>
          <a className="btn btn-ghost" href={profile.cv.href} download={profile.cv.file}>
            Download CV
          </a>
          <TextLink href={profile.linkedin} external>
            LinkedIn
          </TextLink>
        </div>
      </div>
    </section>
  );
}
