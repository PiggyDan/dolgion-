import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import SceneSlot from "@/components/scene/SceneSlot";
import type { SceneKey } from "@/components/three/SceneCanvas";
import { ContactBand, Figure, LayerDiagram, StatusBadge, TextLink } from "@/components/ui";
import { projects } from "@/data/projects";
import { profile } from "@/data/profile";
import { breadcrumbs } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

// Each flagship project gets its own 3D treatment behind its real screenshot.
const SCENES: Record<string, SceneKey> = {
  itcore: "itcore",
  "steppeum-learn": "steppeum",
  andura: "andura",
  travelweb: "travelweb",
  "enterprise-it-operations": "topology",
};

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  const title = `${p.name}: case study`;
  const path = `/projects/${p.slug}`;
  const description = `${p.headline}. Case study by ${profile.name} (${profile.officialName}).`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: `${p.name} · ${profile.name}`, description, url: path, type: "article", siteName: profile.name },
    twitter: { card: "summary_large_image", title: `${p.name} · ${profile.name}`, description },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();
  const p = projects[index];
  const next = projects[(index + 1) % projects.length];
  const scene = SCENES[p.slug];

  const toc = [
    ["objective", "Objective"],
    ["role", "My contribution"],
    ["architecture", "Architecture"],
    ["stack", "Technology"],
    ...(p.shots.length ? [["screens", "Screenshots"]] : []),
    ["challenges", "Challenges"],
    ["decisions", "Decisions"],
    ["status", "Status"],
  ];

  const work = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: p.name,
    headline: p.headline,
    description: p.summary,
    url: `${profile.site}/projects/${p.slug}`,
    author: { "@type": "Person", name: profile.name, url: profile.site },
    keywords: p.stack.flatMap((g) => g.items).join(", "),
    ...(p.cover ? { image: `${profile.site}${p.cover.src}` } : {}),
  };

  return (
    <article className="case">
      <JsonLd data={work} />
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Projects", path: "/projects" }, { name: p.name }])} />

      <header className="case-head shell">
        <nav aria-label="Breadcrumb" className="crumbs">
          <Link href="/projects" className="text-link text-link-back">
            <ArrowLeft size={14} aria-hidden="true" /> All projects
          </Link>
        </nav>
        <p className="eyebrow">
          <span className="mono">{p.index}</span> · {p.kicker}
        </p>
        <h1 className="display case-title">{p.name}</h1>
        <p className="case-headline">{p.headline}</p>
        <p className="lead">{p.summary}</p>

        <dl className="case-meta">
          <div>
            <dt>Status</dt>
            <dd>
              <StatusBadge label={p.status.label} tone={p.status.tone} />
            </dd>
          </div>
          <div>
            <dt>My role</dt>
            <dd>{p.role}</dd>
          </div>
          <div>
            <dt>Period</dt>
            <dd>{p.period}</dd>
          </div>
          <div>
            <dt>Links</dt>
            <dd className="case-links">
              {p.links.length ? (
                p.links.map((l) => (
                  <TextLink key={l.href} href={l.href} external>
                    {l.label}
                  </TextLink>
                ))
              ) : (
                <span className="muted">Internal work: no public link</span>
              )}
            </dd>
          </div>
        </dl>
      </header>

      <section className="shell" aria-label="Summary">
        <dl className="brief">
          <div>
            <dt>Problem</dt>
            <dd>{p.brief.problem}</dd>
          </div>
          <div>
            <dt>Solution</dt>
            <dd>{p.brief.solution}</dd>
          </div>
          <div>
            <dt>Business status</dt>
            <dd>{p.brief.business}</dd>
          </div>
        </dl>
      </section>

      {scene ? (
        <div className={`case-stage${p.cover ? "" : " case-stage-bare"}`}>
          <SceneSlot scene={scene} className="case-stage-scene" />
          {p.cover ? (
            <div className="shell case-stage-shot">
              <Figure shot={p.cover} priority sizes="(max-width: 1280px) 100vw, 1100px" />
            </div>
          ) : (
            <p className="shell scene-note">Abstract 3D illustration of connected systems. Not a real network map.</p>
          )}
        </div>
      ) : (
        p.cover && (
          <div className="shell case-cover">
            <Figure shot={p.cover} priority sizes="(max-width: 1280px) 100vw, 1200px" />
          </div>
        )
      )}

      <div className="shell case-layout">
        <nav className="case-toc" aria-label="On this page">
          <p className="eyebrow">On this page</p>
          <ol>
            {toc.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`}>{label}</a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="case-body">
          <section aria-labelledby="objective">
            <h2 id="objective">Problem and objective</h2>
            {p.objective.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </section>

          <section aria-labelledby="role">
            <h2 id="role">My contribution</h2>
            <p className="muted">{p.role}</p>
            <ul className="bullets">
              {p.implemented.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="architecture">
            <h2 id="architecture">Technical architecture</h2>
            <p>{p.architecture.intro}</p>
            <LayerDiagram layers={p.architecture.layers} note={p.architecture.note} label={`${p.name} architecture, layer by layer`} />
          </section>

          <section aria-labelledby="stack">
            <h2 id="stack">Technology stack</h2>
            <dl className="stack-table">
              {p.stack.map((g) => (
                <div key={g.group}>
                  <dt>{g.group}</dt>
                  <dd>{g.items.join(" · ")}</dd>
                </div>
              ))}
            </dl>
          </section>

          {p.shots.length > 0 && (
            <section aria-labelledby="screens">
              <h2 id="screens">Screenshots</h2>
              <div className="shots">
                {p.shots.map((s) => (
                  <Figure key={s.src} shot={s} />
                ))}
              </div>
            </section>
          )}
          {p.shotsNote && <p className="note">{p.shotsNote}</p>}

          <section aria-labelledby="challenges">
            <h2 id="challenges">Technical challenges</h2>
            <div className="pairs">
              {p.challenges.map((c) => (
                <div key={c.title} className="pair">
                  <h3>{c.title}</h3>
                  <p>{c.text}</p>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="decisions">
            <h2 id="decisions">Decisions and trade-offs</h2>
            <div className="pairs">
              {p.decisions.map((d) => (
                <div key={d.title} className="pair">
                  <h3>{d.title}</h3>
                  <p>{d.text}</p>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="status">
            <h2 id="status">Current status</h2>
            <div className="progress-grid">
              {p.progress.map((g) => (
                <div key={g.label} className="progress-col">
                  <h3>
                    <StatusBadge label={g.label} tone={g.tone} />
                  </h3>
                  <ul className="bullets">
                    {g.items.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <nav className="shell case-next" aria-label="Next project">
        <Link href={`/projects/${next.slug}`} className="next-card">
          <span className="eyebrow">Next project</span>
          <span className="next-title">{next.name}</span>
          <span className="muted">{next.headline}</span>
          <ArrowRight size={22} aria-hidden="true" className="next-arrow" />
        </Link>
      </nav>

      <ContactBand />
    </article>
  );
}
