import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import JsonLd from "@/components/JsonLd";
import DotScene from "@/components/scene/DotScene";
import ScrollFx from "@/components/motion/ScrollFx";
import { experience, profile } from "@/data/profile";
import "./globals.css";
import "./theme.css";

const sans = Geist({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

const title = `${profile.name} | ${profile.titles.join(" & ")}`;
const description =
  "Daniel Knight (Dolgion Oldokh), IT Infrastructure Engineer and Software Developer in Mongolia. Windows Server, Linux, VMware, Check Point and full-stack SaaS. Open to international roles.";

export const metadata: Metadata = {
  metadataBase: new URL(profile.site),
  title: { default: title, template: `%s · ${profile.name}` },
  description,
  applicationName: profile.name,
  alternates: { canonical: "/" },
  authors: [{ name: profile.name, url: profile.site }],
  creator: profile.name,
  keywords: [
    profile.name,
    profile.officialName,
    "IT Infrastructure Engineer",
    "IT Systems Engineer",
    "Systems Administrator",
    "Infrastructure Engineer",
    "IT Support Engineer",
    "Full-Stack Developer",
    "Software Engineer",
    "SaaS Developer",
    "Windows Server",
    "VMware ESXi",
    "Next.js",
    "PostgreSQL",
    "Mongolia",
  ],
  openGraph: { title, description, url: "/", siteName: profile.name, type: "profile", locale: "en_GB" },
  twitter: { card: "summary_large_image", title, description },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#1a1c1c",
  colorScheme: "dark",
};

const current = experience[0];

// Netlify's edge inserts an HTML comment ("This site is hosted on Netlify...") into <head> after the
// build, with a newline text node before it. React rendered neither, so hydration fails (React error
// #418). Drop both (comments and whitespace-only text in <head>) before React hydrates.
const FX_BOOT = `(function(d){for(var n=d.head.firstChild,x;n;n=x){x=n.nextSibling;if(n.nodeType===8||(n.nodeType===3&&!/\\S/.test(n.nodeValue)))n.remove()}d.documentElement.classList.add("js");setTimeout(function(){if(!window.__fx)d.documentElement.classList.add("fx-off")},4000)})(document)`;

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  alternateName: profile.officialName,
  jobTitle: profile.titles,
  description: profile.description,
  url: profile.site,
  email: `mailto:${profile.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Ulaanbaatar", addressCountry: "MN" },
  worksFor: { "@type": "Organization", name: current.company },
  knowsLanguage: ["mn", "en"],
  knowsAbout: [
    "Systems administration",
    "Windows Server",
    "Linux",
    "VMware ESXi",
    "Networking",
    "Firewall administration",
    "Full-stack web development",
    "Next.js",
    "TypeScript",
    "PostgreSQL",
    "Python",
  ],
  sameAs: [profile.linkedin, profile.github],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Marks JS as available before first paint so scroll reveals don't flash. If the motion
            script hasn't started within 4 s, everything is shown (fx-off). */}
        <script dangerouslySetInnerHTML={{ __html: FX_BOOT }} />
      </head>
      <body>
        <JsonLd data={personJsonLd} />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <DotScene />
        <SiteHeader />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
        <ScrollFx />
      </body>
    </html>
  );
}
