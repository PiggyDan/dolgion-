// Personal and career content. Every claim here must be verifiable:
// no invented metrics, dates, degrees, certifications or endorsements.

export const profile = {
  // Two genuine names: the English professional name and the official Mongolian one. Show both.
  name: "Daniel Knight",
  officialName: "Dolgion Oldokh",
  title: "IT Infrastructure Engineer | Software Developer",
  titles: ["IT Infrastructure Engineer", "Software Developer"],
  statement: "Building systems. Solving problems. Delivering technology.",
  description:
    "I design, build, manage, and maintain technology solutions — from enterprise IT infrastructure and systems administration to full-stack applications and SaaS platforms.",
  email: "odolgion222@gmail.com",
  linkedin: "https://www.linkedin.com/in/dolgion-o",
  github: "https://github.com/PiggyDan",
  site: "https://daniel70.netlify.app",
  location: "Ulaanbaatar, Mongolia",
  availability: "Open to international opportunities",
  availabilityLong:
    "Open to international opportunities, remote employment, relocation and eligible international contracts.",
  languages: [
    { name: "Mongolian", level: "Native" },
    { name: "English", level: "Professional working proficiency" },
  ],
  cv: { href: "/Dolgion_CV.pdf", file: "Daniel_Knight_Dolgion_Oldokh_CV.pdf" },
};

export const nav: { label: string; href: string; also?: string[] }[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  // one entry for all the work: /infrastructure and /software are detail pages linked from it
  { label: "Work", href: "/projects", also: ["/infrastructure", "/software"] },
  { label: "Experience", href: "/experience" },
  { label: "Talent", href: "/talent" },
  { label: "Contact", href: "/contact" },
];

/* ------------------------------------------------------------------ */
/* Experience                                                          */
/* ------------------------------------------------------------------ */

export type Role = {
  role: string;
  company: string;
  location: string;
  period: string;
  context: string;
  summary: string;
  bullets: string[];
  tags: string[];
  /** The same responsibilities grouped by area, for the web pages (the CV prints `bullets`). */
  scope?: { area: string; work: string; tools: string[] }[];
};

export const experience: Role[] = [
  {
    role: "System Engineer & IT Manager",
    company: "Govikhangai Khudulmur LLC",
    location: "Ulaanbaatar, Mongolia",
    period: "Apr 2026 – Present",
    context: "IT operations for a group of about 11 related companies",
    summary:
      "About 11 related companies share the same servers, systems and IT team, and I keep it all running. One hour it's a server disk or the firewall, the next it's someone's laptop.",
    bullets: [
      "Support infrastructure and end users across about 11 related companies, including Sakers Resources Mongolia, IDMN, MNService, Guulingovi, Erkhet Tunsh, Unud Tunsh, Tsagaankhad, Urnukh Undes and Zasagchandimani.",
      "Administer Windows 10/11 endpoints, Windows Server and Ubuntu Linux systems, including the servers behind the group's ERP.",
      "Maintain Dell PowerEdge servers running VMware ESXi: disk replacement, operating system reinstalls and host health checks.",
      "Work with the Check Point firewall, Remote Access VPN, NAT and routing; troubleshoot connectivity across offices and remote users.",
      "Look after Wi-Fi and switching (Grandstream GWN.Cloud), printers, IP telephony and NVR / CCTV systems.",
      "Support business applications, including the Odoo ERP, and lead its in-progress migration from Odoo 13 to Odoo 19 Community on separate test servers.",
      "Manage IT equipment and endpoints, and coordinate day-to-day technology operations with staff across the companies.",
    ],
    tags: ["Windows Server", "Active Directory", "Ubuntu", "VMware ESXi", "Check Point", "VPN", "CCTV / NVR", "Odoo"],
    scope: [
      {
        area: "Servers & virtualisation",
        work: "I look after the Dell PowerEdge servers and the Windows Server and Ubuntu machines on them: swapping dead disks, reinstalling systems and checking their health.",
        tools: ["VMware ESXi", "Dell PowerEdge", "Windows Server", "Ubuntu"],
      },
      {
        area: "Network & security edge",
        work: "I work with the Check Point firewall, routing, NAT and VPN. When an office or someone at home can't connect, I find out why.",
        tools: ["Check Point", "Remote Access VPN", "NAT & routing", "Grandstream GWN.Cloud"],
      },
      {
        area: "Users & endpoints",
        work: "Windows computers, accounts and access for staff. Also the printers, the Wi-Fi and the phones.",
        tools: ["Active Directory", "Windows 10 / 11", "Microsoft 365"],
      },
      {
        area: "CCTV & access systems",
        work: "I look after the cameras and recorders at our sites, and make sure they're recording and can be viewed remotely.",
        tools: ["CCTV", "NVR", "Access systems"],
      },
      {
        area: "Business applications",
        work: "I support the Odoo ERP and lead its move from version 13 to 19 Community. It's still in progress, on separate test servers. The live system hasn't been touched.",
        tools: ["Odoo", "PostgreSQL", "Python"],
      },
      {
        area: "IT management",
        work: "I manage the equipment, decide what gets fixed first, and work with people in each company day to day.",
        tools: ["Multi-company operations", "ITCore helpdesk"],
      },
    ],
  },
  {
    role: "IT Specialist",
    company: "Tavan Bogd Foods LLC (KFC Mongolia)",
    location: "Ulaanbaatar, Mongolia",
    period: "Mar 2025 – Mar 2026",
    context: "Multi-branch restaurant network",
    summary:
      "I kept the tech running in KFC restaurants: branch servers, tills, self-service kiosks and back-office systems. When something broke, customers saw it right away.",
    bullets: [
      "Kept branch servers, POS terminals, self-service kiosks and back-office systems running across the restaurant network.",
      "Set up the Macromatix back-office system (inventory, ordering, reporting): initial data import, configuration and user accounts, then supported it day to day.",
      "Supported r_keeper POS across branches and resolved hardware, software and network issues during live service.",
      "Installed CCTV cameras and restored NVR recorders when recording failed.",
    ],
    tags: ["Endpoint support", "POS / kiosks", "Business systems", "Networking", "CCTV"],
  },
  {
    role: "IT Specialist",
    company: "Ayenix LTD",
    location: "Ulaanbaatar, Mongolia",
    period: "Nov 2024 – Mar 2025",
    context: "Short-term role",
    summary: "Everyday IT support for a growing office, and helping set up its new server.",
    bullets: [
      "Helped set up the company's new server and brought the office's computers onto it.",
      "Handled day-to-day technical support for staff.",
      "Designed the company website (no longer online).",
    ],
    tags: ["IT support", "Windows", "Server setup"],
  },
  {
    role: "IT Support Specialist & Office Driver",
    company: "Bayan-Airag Exploration LLC",
    location: "Mongolia",
    period: "2022 – 2024",
    context: "Mining exploration company",
    summary:
      "Half IT, half driving. I looked after the office computers and network, helped people when things broke, and drove for the team.",
    bullets: [
      "Provided IT support for users, workstations, printers and the office network.",
      "Ran office technology operations and fixed problems on site, often without anyone to escalate to.",
      "Provided driving and operational support for staff and field logistics.",
    ],
    tags: ["IT support", "Troubleshooting", "Office IT"],
  },
];

export const otherExperience = [
  {
    role: "Delivery Truck Driver",
    period: "2017 – 2019",
    text: "I drove deliveries. It taught me to show up on time and take care of what people trust me with.",
  },
];

export const education = {
  school: "Mongolian International University",
  field: "Computer Science",
  degree: "Bachelor's degree",
};

/* ------------------------------------------------------------------ */
/* Skills (descriptive categories, no percentage bars)                 */
/* ------------------------------------------------------------------ */

export type SkillGroup = { group: string; context: string; items: string[] };

export const skills: SkillGroup[] = [
  {
    group: "Infrastructure",
    context: "What I've used at work, now and in earlier jobs.",
    items: [
      "Windows 10 / 11",
      "Windows Server",
      "Active Directory",
      "Ubuntu / Linux",
      "VMware ESXi",
      "Dell PowerEdge",
      "Networking (TCP/IP, DNS, DHCP)",
      "Check Point firewall",
      "Remote Access VPN",
      "CCTV / NVR",
      "Endpoint support",
    ],
  },
  {
    group: "Development",
    context: "What I used to build ITCore, InfraScope, Steppeum, ANDURA and client sites.",
    items: [
      "TypeScript",
      "JavaScript",
      "React",
      "Next.js",
      "Python / FastAPI",
      "PostgreSQL",
      "Prisma",
      "REST APIs",
      "Docker",
      "Git",
      "CI/CD (GitHub Actions)",
      "Cloudflare Workers",
      "Vercel",
    ],
  },
  {
    group: "Business systems",
    context: "Supported or built in production work",
    items: ["Odoo ERP", "IT helpdesk", "Inventory management", "Business application support", "System integration", "POS / back-office systems"],
  },
];

export const principles = [
  {
    title: "Work down, one layer at a time",
    text: "I start with what the person sees, then check the app, the database, the system, the network and the firewall. A lot of \"the app is broken\" turns out to be something else.",
  },
  {
    title: "Fix the real cause, then write it down",
    text: "First I get people working again. Then I find out why it broke, and do what I can so it doesn't happen twice.",
  },
  {
    title: "Never test on the live system",
    text: "I build and try new things on separate servers. The systems people are working on stay out of it.",
  },
  {
    title: "Say where things really stand",
    text: "Planned, half done and done are three different things. If something isn't finished, I say so.",
  },
];
