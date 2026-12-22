import JsonLd from "@/components/JsonLd";
import { ContactBand, PageIntro, ScopeGrid, SectionHead, Tags } from "@/components/ui";
import { education, experience, otherExperience } from "@/data/profile";
import { breadcrumbs, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Experience",
  description:
    "Experience of Daniel Knight (Dolgion Oldokh): System Engineer & IT Manager for about 11 related companies, KFC Mongolia, Ayenix and Bayan-Airag Exploration.",
  path: "/experience",
});

export default function ExperiencePage() {
  return (
    <>
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Experience" }])} />
      <PageIntro
        eyebrow="Experience"
        title="Four technical roles, from remote-site support to group IT"
        lead="I started with IT support at a mining exploration company and now support IT operations for a group of related companies. Along the way I've built software for the problems I kept running into."
      />

      <section className="section shell" aria-label="Employment history">
        <ol className="roles">
          {experience.map((r) => (
            <li key={r.company + r.period} className="role">
              <div className="role-side">
                <p className="mono role-period">{r.period}</p>
                <p className="muted small">{r.location}</p>
              </div>
              <div className="role-main">
                <h2 className="role-title">{r.role}</h2>
                <p className="role-company">{r.company}</p>
                <p className="kicker">{r.context}</p>
                <p className="role-summary">{r.summary}</p>
                {r.scope ? (
                  <>
                    <ScopeGrid scope={r.scope} />
                    <p className="note">{r.bullets[0]}</p>
                  </>
                ) : (
                  <>
                    <ul className="bullets">
                      {r.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                    <Tags items={r.tags} label="Skills used" />
                  </>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="section shell" aria-labelledby="other-exp">
        <SectionHead id="other-exp" index="Earlier" title="Other experience" />
        <ul className="roles roles-compact">
          {otherExperience.map((o) => (
            <li key={o.role} className="role">
              <div className="role-side">
                <p className="mono role-period">{o.period}</p>
              </div>
              <div className="role-main">
                <h3 className="role-title">{o.role}</h3>
                <p className="muted">{o.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="section shell" aria-labelledby="edu">
        <SectionHead id="edu" index="Education" title="Education" />
        <div className="role">
          <div className="role-side">
            <p className="mono role-period">{education.degree}</p>
          </div>
          <div className="role-main">
            <h3 className="role-title">{education.field}</h3>
            <p className="role-company">{education.school}</p>
          </div>
        </div>
      </section>

      <ContactBand />
    </>
  );
}
