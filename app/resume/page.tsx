import { Download } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import { education, experience, otherExperience, profile, skills } from "@/data/profile";
import { getProject } from "@/data/projects";
import { breadcrumbs, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Resume",
  description:
    "Resume of Daniel Knight (Dolgion Oldokh), IT Infrastructure Engineer and Software Developer: experience, skills, projects and education. Download as a PDF.",
  path: "/resume",
});

// The same markup is printed to PDF by scripts/build-cv.mjs, so it stays single-column,
// uses real text and standard section headings that applicant tracking systems recognise.
const selected = [
  { slug: "itcore", url: "itcore.dev" },
  { slug: "steppeum-learn", url: "learn.steppeum.com" },
  { slug: "travelweb", url: "steppeum.com" },
  { slug: "andura", url: "andura-five.vercel.app" },
  { slug: "odoo-migration", url: "" },
  { slug: "infrascope", url: "github.com/PiggyDan/infrascope" },
].map((s) => ({ ...s, project: getProject(s.slug)! }));

const oneLine: Record<string, string> = {
  itcore:
    "Multi-tenant IT helpdesk and Windows device-inventory SaaS: ticketing, device enrolment and health reporting, support chat, three languages. React, Cloudflare Workers, PostgreSQL. Live; used in an internal multi-company pilot.",
  "steppeum-learn":
    "Learning and tourism platform. The learning side has English and Mongolian interfaces, course and lesson structure, learner accounts and a checkout flow (card via Polar, bank transfer). Next.js, TypeScript, FastAPI.",
  andura:
    "E-commerce platform with CJdropshipping supplier API integration, product sync, pricing engine and an audited order state machine. Next.js, Prisma, PostgreSQL. Catalogue stage; checkout not open.",
  travelweb:
    "Six-language travel website with destinations, tours, booking requests, trip planner and map explorer. Next.js, TypeScript, FastAPI.",
  "odoo-migration":
    "Leading a customised ERP migration from Odoo 13 to Odoo 19 Community on separate Ubuntu / PostgreSQL test servers. Audit complete; porting in progress; no production cutover yet.",
  infrascope:
    "Open-source HTTP monitoring with incident detection and signed webhooks. FastAPI, PostgreSQL, React, Docker Compose, GitHub Actions CI.",
};

export default function ResumePage() {
  return (
    <>
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Resume" }])} />
      <div className="shell resume-toolbar" data-shape="doc" data-top="">
        <div>
          <p className="eyebrow">Resume</p>
          <h1 className="resume-page-title">Curriculum vitae</h1>
          <p className="muted">Two pages, plain and easy to read. Updated December 2026.</p>
        </div>
        <a className="btn btn-primary" href={profile.cv.href} download={profile.cv.file}>
          <Download size={16} aria-hidden="true" /> Download PDF
        </a>
      </div>

      <div className="shell">
        <article className="cv" aria-label={`Resume of ${profile.name}`}>
          <header className="cv-head">
            <h2 className="cv-name">{profile.name}</h2>
            <p className="cv-official">{profile.officialName}</p>
            <p className="cv-title">{profile.title}</p>
            <p className="cv-contact">
              <span>{profile.location}</span>
              <span>
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
              </span>
              <span>
                <a href={profile.linkedin}>linkedin.com/in/dolgion-o</a>
              </span>
              <span>
                <a href={profile.github}>github.com/PiggyDan</a>
              </span>
              <span>
                <a href={profile.site}>daniel70.netlify.app</a>
              </span>
            </p>
          </header>

          <section>
            <h3 className="cv-h">Summary</h3>
            <p>
              IT Infrastructure Engineer and Software Developer with hands-on experience across enterprise IT operations and full-stack
              development. Currently supporting IT operations for a group of about 11 related companies: Windows and Linux systems,
              VMware ESXi, networking, Check Point firewall and VPN, CCTV and business applications. Independently built and operate ITCore,
              an IT helpdesk and device-inventory SaaS, plus learning, travel and e-commerce platforms using Next.js, TypeScript, PostgreSQL
              and Python. Open to international opportunities, remote work and relocation.
            </p>
          </section>

          <section>
            <h3 className="cv-h">Technical Skills</h3>
            <ul className="cv-skills">
              {skills.map((g) => (
                <li key={g.group}>
                  <strong>{g.group}:</strong> {g.items.join(", ")}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="cv-h">Professional Experience</h3>
            {experience.map((r) => (
              <div key={r.company + r.period} className="cv-job">
                <p className="cv-job-head">
                  <strong>{r.role}</strong>
                  <span>{r.period}</span>
                </p>
                <p className="cv-job-org">
                  {r.company}, {r.location}
                </p>
                <ul>
                  {r.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
            {otherExperience.map((o) => (
              <div key={o.role} className="cv-job">
                <p className="cv-job-head">
                  <strong>{o.role}</strong>
                  <span>{o.period}</span>
                </p>
              </div>
            ))}
          </section>

          <section>
            <h3 className="cv-h">Selected Projects</h3>
            {selected.map(({ slug, url, project }) => (
              <div key={slug} className="cv-project">
                <p>
                  <strong>{project.name}</strong>
                  {url && <span className="cv-url"> | {url}</span>}
                </p>
                <p>{oneLine[slug]}</p>
              </div>
            ))}
          </section>

          <section>
            <h3 className="cv-h">Education</h3>
            <p className="cv-job-head">
              <strong>
                {education.degree}, {education.field}
              </strong>
            </p>
            <p>{education.school}</p>
          </section>

          <section>
            <h3 className="cv-h">Languages</h3>
            <p>{profile.languages.map((l) => `${l.name} (${l.level.toLowerCase()})`).join("; ")}</p>
          </section>
        </article>
      </div>
    </>
  );
}
