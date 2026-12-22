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

export const nav = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Infrastructure", href: "/infrastructure" },
  { label: "Software", href: "/software" },
  { label: "Projects", href: "/projects" },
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
      "I support IT operations across a group of related companies that share infrastructure, business systems and an IT function. The work runs from server hardware and the network edge down to individual users.",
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
        work: "Maintain Dell PowerEdge hosts and the Windows Server and Ubuntu machines on them: disk replacement, operating system reinstalls and host health checks.",
        tools: ["VMware ESXi", "Dell PowerEdge", "Windows Server", "Ubuntu"],
      },
      {
        area: "Network & security edge",
        work: "Work with the Check Point firewall, NAT, routing and Remote Access VPN. Troubleshoot connectivity across offices and for remote users.",
        tools: ["Check Point", "Remote Access VPN", "NAT & routing", "Grandstream GWN.Cloud"],
      },
      {
        area: "Users & endpoints",
        work: "Administer Windows 10/11 computers, accounts and access for staff, plus printers, Wi-Fi and IP telephony.",
        tools: ["Active Directory", "Windows 10 / 11", "Microsoft 365"],
      },
      {
        area: "CCTV & access systems",
        work: "Look after cameras and NVR recorders across sites, including recording, storage and remote viewing.",
        tools: ["CCTV", "NVR", "Access systems"],
      },
      {
        area: "Business applications",
        work: "Support the Odoo ERP and lead its in-progress migration from Odoo 13 to 19 Community on separate test servers. Production is untouched.",
        tools: ["Odoo", "PostgreSQL", "Python"],
      },
      {
        area: "IT management",
        work: "Manage equipment, set priorities by business impact and coordinate day-to-day technology operations with staff in each company.",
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
      "Technology support for a restaurant network where downtime happens in front of customers: branch servers, point-of-sale terminals, self-service kiosks and back-office systems.",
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
    summary: "General IT support and a server rollout for a growing office.",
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
      "A combined IT support and operations role: office technology, user support and troubleshooting, alongside driving and operational support for the team.",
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
    text: "Commercial delivery driving. Early work experience in logistics, responsibility and keeping to a schedule.",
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
    context: "Used in my current and previous IT roles",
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
    context: "Used in ITCore, InfraScope, Steppeum, ANDURA and client sites",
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
    title: "Troubleshoot by layer",
    text: "Start with what the user sees, then work down through application, database, operating system, network and firewall. Most problems that look like application bugs live somewhere else.",
  },
  {
    title: "Fix the cause, then write it down",
    text: "Service comes back first. A problem is closed only when I know why it happened and have done what I can to stop it coming back.",
  },
  {
    title: "Keep test away from production",
    text: "New systems are built and tested on separate servers and databases, never on the systems a business runs on.",
  },
  {
    title: "Be precise about status",
    text: "Planned, in progress and done are different things. I describe my work the way it actually is.",
  },
];
