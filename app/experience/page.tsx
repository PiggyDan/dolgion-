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
      <PageIntro shape="steps"
        eyebrow="Experience"
        title="From a mining site to IT for 11 companies"
        lead="Four IT jobs so far. I started at a mining exploration company, and now I look after IT for a group of about 11 related companies. When I kept running into the same problem, I wrote software for it."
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
        <SectionHead id="other-exp" index="Earlier" title="Before IT" />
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
        <SectionHead id="edu" index="Education" title="What I studied" />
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
