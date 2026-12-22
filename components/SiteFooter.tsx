import Link from "next/link";
import { nav, profile } from "@/data/profile";

export default function SiteFooter() {
  return (
    <footer className="footer">
      <div className="shell">
        <div className="footer-top">
          <div className="footer-id">
            <p className="footer-name">{profile.name}</p>
            <p className="footer-official">{profile.officialName}</p>
            <p className="muted">{profile.title}</p>
            <p className="muted">
              {profile.location} · {profile.availability}
            </p>
          </div>

          <nav aria-label="Footer" className="footer-col">
            <p className="eyebrow">Site</p>
            <ul>
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
              <li>
                <Link href="/resume">Resume</Link>
              </li>
            </ul>
          </nav>

          <div className="footer-col">
            <p className="eyebrow">Contact</p>
            <ul>
              <li>
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
              </li>
              <li>
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>
              </li>
              <li>
                <a href={profile.github} target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
              </li>
              <li>
                <a href={profile.cv.href} download={profile.cv.file}>
                  Resume (PDF)
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {profile.name}
          </span>
          <span className="powered">
            Powered by <strong>Daniel Knight</strong>
          </span>
        </div>
      </div>
    </footer>
  );
}
