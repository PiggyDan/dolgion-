import { Tags, TextLink } from "@/components/ui";
import type { Area } from "@/data/disciplines";

/** Numbered capability sections used on /infrastructure and /software. */
export default function AreaList({ areas }: { areas: Area[] }) {
  return (
    <div className="areas">
      {areas.map((a, i) => (
        <section key={a.id} id={a.id} className="area" aria-labelledby={`${a.id}-title`}>
          <p className="area-index mono">{String(i + 1).padStart(2, "0")}</p>
          <div className="area-head">
            <h2 id={`${a.id}-title`}>{a.title}</h2>
            <p className="muted">{a.lead}</p>
          </div>
          <div className="area-body">
            <ul className="bullets">
              {a.work.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
            <Tags items={a.tools} />
            {a.evidence && (
              <p className="area-evidence">
                <span className="muted small">See:</span>
                {a.evidence.map((e) => (
                  <TextLink key={e.href} href={e.href}>
                    {e.label}
                  </TextLink>
                ))}
              </p>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}

export function AreaIndex({ areas }: { areas: Area[] }) {
  return (
    <nav className="area-index-nav shell" aria-label="Sections">
      <ol>
        {areas.map((a, i) => (
          <li key={a.id}>
            <a href={`#${a.id}`}>
              <span className="mono">{String(i + 1).padStart(2, "0")}</span> {a.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
