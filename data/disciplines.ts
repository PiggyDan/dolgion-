// Content for /infrastructure and /software. Only list what is backed by real work.

export type Area = {
  id: string;
  title: string;
  lead: string;
  work: string[];
  tools: string[];
  evidence?: { label: string; href: string }[];
};

export const infrastructureAreas: Area[] = [
  {
    id: "systems-administration",
    title: "Systems Administration",
    lead: "I keep the servers updated and healthy, make sure we can recover them, and know what each one is for.",
    work: [
      "Administer servers and endpoints across a group of related companies.",
      "Rebuild systems after hardware failure and bring services back with as little downtime as possible.",
      "Keep test environments separate from production for any significant change.",
    ],
    tools: ["Windows Server", "Ubuntu", "VMware ESXi", "Dell PowerEdge"],
    evidence: [{ label: "Enterprise IT Operations", href: "/projects/enterprise-it-operations" }],
  },
  {
    id: "windows-infrastructure",
    title: "Windows Infrastructure",
    lead: "Most people I help use Windows, so that's where most problems start.",
    work: [
      "Windows 10/11 deployment, rebuilds, updates and troubleshooting.",
      "Windows Server and Active Directory: user and computer accounts, groups and access.",
      "Microsoft 365 / Outlook and Office support.",
      "Built ITCore's Windows enrolment and inventory, so I know the endpoint data model from both sides.",
    ],
    tools: ["Windows 10 / 11", "Windows Server", "Active Directory", "Microsoft 365", "PowerShell"],
  },
  {
    id: "linux-administration",
    title: "Linux Administration",
    lead: "Ubuntu servers for business apps and for testing.",
    work: [
      "Built and maintain the Ubuntu 24.04 test application server for the Odoo 19 migration.",
      "PostgreSQL 16 on a separate test database server.",
      "nginx reverse proxy, TLS and UFW firewall rules.",
    ],
    tools: ["Ubuntu 24.04", "PostgreSQL", "nginx", "UFW", "Bash"],
    evidence: [{ label: "Odoo 13 → 19 Migration", href: "/projects/odoo-migration" }],
  },
  {
    id: "virtualization",
    title: "Virtualization",
    lead: "The live systems run as virtual machines on Dell PowerEdge servers.",
    work: [
      "Operate VMware ESXi hosts and their Windows Server and Ubuntu VMs.",
      "Replace failed SSDs and HDDs, reinstall operating systems and check host health.",
    ],
    tools: ["VMware ESXi", "Dell PowerEdge", "Docker (development)"],
  },
  {
    id: "network-infrastructure",
    title: "Network Infrastructure",
    lead: "Offices, Wi-Fi, phones and cameras all need the network. Nobody notices it until it stops.",
    work: [
      "Troubleshoot connectivity across offices: addressing, DNS, DHCP and routing.",
      "Wi-Fi and switching managed through Grandstream GWN.Cloud.",
      "Printers and IP telephony.",
    ],
    tools: ["TCP/IP", "DNS · DHCP", "Grandstream GWN.Cloud", "Nmap", "Wireshark"],
  },
  {
    id: "firewall-and-vpn",
    title: "Firewall and VPN",
    lead: "The front door of the network, and how people get in from outside.",
    work: [
      "Work with the Check Point security gateway: firewall policy, NAT and routing.",
      "Support Remote Access VPN for staff who reach internal systems from outside the office.",
    ],
    tools: ["Check Point", "Remote Access VPN", "NAT"],
  },
  {
    id: "infrastructure-monitoring",
    title: "Infrastructure Monitoring",
    lead: "I'd rather find the problem before someone calls me about it.",
    work: [
      "Check the health of VMware ESXi hosts and their disks.",
      "Built InfraScope: scheduled HTTP(S) checks, stored response times and automatic incidents.",
      "Built Windows health reporting into ITCore: CPU, memory, disk, Defender, firewall and updates.",
    ],
    tools: ["VMware ESXi", "InfraScope", "ITCore Sentinel"],
    evidence: [{ label: "InfraScope", href: "/projects/infrascope" }],
  },
  {
    id: "endpoint-management",
    title: "Endpoints, POS, CCTV and Access",
    lead: "The things people touch every day: PCs, laptops, tills, kiosks, printers, cameras and door access.",
    work: [
      "Endpoint setup, rebuilds and hardware swaps.",
      "POS terminals and self-service kiosks across a restaurant network (previous role).",
      "CCTV cameras and NVR recorders: installation, recording, storage and recovery.",
      "Windows device enrolment and health reporting through ITCore Sentinel.",
    ],
    tools: ["Windows endpoints", "r_keeper POS", "CCTV / NVR", "ITCore"],
    evidence: [{ label: "ITCore", href: "/projects/itcore" }],
  },
  {
    id: "it-service-management",
    title: "IT Service Management",
    lead: "If nobody owns a request or writes it down, the same problem comes back. So I built a helpdesk.",
    work: [
      "Built ITCore, a helpdesk with tickets, priorities, assignment and reporting, and use it in an internal pilot.",
      "Coordinate IT requests across several companies and prioritise by business impact.",
      "Connected monitoring to ticketing: InfraScope incidents open and close ITCore tickets.",
    ],
    tools: ["ITCore", "InfraScope", "Odoo"],
    evidence: [
      { label: "ITCore", href: "/projects/itcore" },
      { label: "InfraScope", href: "/projects/infrascope" },
    ],
  },
  {
    id: "troubleshooting-and-operations",
    title: "Troubleshooting and Operations",
    lead: "I follow a problem until I find what's really causing it.",
    work: [
      "Start from what the user sees, then work down through application, database, operating system, network and firewall.",
      "Restore service first, then find the cause and document it.",
      "Business application troubleshooting, including Odoo and POS / back-office systems.",
    ],
    tools: ["Layered diagnosis", "Event logs", "Packet capture", "Documentation"],
  },
];

export const troubleshootingLayers = [
  { name: "User", text: "What exactly do you see, and when did it start?" },
  { name: "Application", text: "Is it one app, one feature, or everything?" },
  { name: "Database", text: "Is it slow, stuck or out of space?" },
  { name: "Operating system", text: "Is a service down? A full disk? A bad update? What do the logs say?" },
  { name: "Network", text: "Can it reach anything? Check the IP, DNS, routing, Wi-Fi and switches." },
  { name: "Firewall & VPN", text: "Is a rule, NAT or the VPN blocking it?" },
];

export const softwareAreas: Area[] = [
  {
    id: "full-stack-development",
    title: "Full-Stack Development",
    lead: "I build the whole thing myself, from the database to the screen people use.",
    work: [
      "ITCore: React frontend, Cloudflare Workers API, PostgreSQL and a Windows desktop client.",
      "ANDURA: storefront, admin, commerce engine and database in one Next.js application.",
      "Steppeum: Next.js sites in front of a shared FastAPI backend.",
    ],
    tools: ["TypeScript", "React", "Next.js", "Node.js", "Python"],
    evidence: [
      { label: "ITCore", href: "/projects/itcore" },
      { label: "ANDURA", href: "/projects/andura" },
    ],
  },
  {
    id: "saas-architecture",
    title: "SaaS Architecture",
    lead: "Many companies use the same app, and none of them can ever see another's data.",
    work: [
      "Tenant isolation enforced in the API, with integration tests for cross-tenant access.",
      "Organisations, users and roles; per-tenant enrolment tokens for devices.",
      "Serverless API and managed database, so one engineer can operate the product.",
    ],
    tools: ["Cloudflare Workers", "PostgreSQL", "Role-based access"],
    evidence: [{ label: "ITCore", href: "/projects/itcore" }],
  },
  {
    id: "database-systems",
    title: "Database Systems",
    lead: "I use PostgreSQL, and I'm careful with it.",
    work: [
      "ANDURA: Prisma schema and migrations, append-only snapshots, conditional updates that prevent overselling.",
      "InfraScope: PostgreSQL 16 with Alembic migrations and a unique index that allows one open incident per target.",
      "Odoo: PostgreSQL 16 test database server for the ERP migration.",
    ],
    tools: ["PostgreSQL", "Prisma", "Alembic", "Neon"],
    evidence: [
      { label: "ANDURA", href: "/projects/andura" },
      { label: "InfraScope", href: "/projects/infrascope" },
    ],
  },
  {
    id: "api-integration",
    title: "API Integration",
    lead: "Getting systems to talk when nobody designed them to.",
    work: [
      "CJdropshipping supplier API: auth, product detail, inventory and freight quotes.",
      "Payment provider adapters, with live payments gated until eligibility is confirmed.",
      "HMAC-signed webhooks between InfraScope and ITCore.",
      "A jobs API that publishes ERP vacancies to the company website.",
    ],
    tools: ["REST APIs", "Webhooks", "OAuth / API keys", "Odoo API"],
    evidence: [
      { label: "ANDURA", href: "/projects/andura" },
      { label: "InfraScope", href: "/projects/infrascope" },
    ],
  },
  {
    id: "application-deployment",
    title: "Application Deployment",
    lead: "It isn't finished until it's online and people can use it.",
    work: [
      "Cloudflare Workers deployments for ITCore.",
      "Vercel for the Next.js sites; Netlify for this portfolio.",
      "Docker Compose for InfraScope, with CI that brings up the full stack.",
      "Secrets in environment variables, never in client code.",
    ],
    tools: ["Cloudflare", "Vercel", "Netlify", "Docker", "GitHub Actions"],
  },
  {
    id: "automation",
    title: "Automation",
    lead: "If I keep doing the same task by hand, I write something to do it for me.",
    work: [
      "Database-backed job queue for repricing, inventory sync and tracking in ANDURA.",
      "Monitoring that opens and closes tickets without anyone touching them.",
      "Scripts for builds, data transfer and smoke tests; PowerShell and Bash for day-to-day IT.",
    ],
    tools: ["Node.js scripts", "PowerShell", "Bash", "CI/CD"],
  },
  {
    id: "web-application-development",
    title: "Multilingual Web Applications",
    lead: "Websites that load fast and read well in every language they come in.",
    work: [
      "Steppeum Tour in six languages, with typed translation dictionaries.",
      "Steppeum Learn in English and Mongolian, with checkout.",
      "Company and client sites: gkllc.mn, Sakers Resources Mongolia, Manlai Trading.",
      "SEO foundations: metadata, structured data, sitemaps and canonical URLs.",
    ],
    tools: ["Next.js", "Tailwind CSS", "i18n", "SEO"],
    evidence: [
      { label: "TravelWeb", href: "/projects/travelweb" },
      { label: "Steppeum", href: "/projects/steppeum-learn" },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Home page "worlds": one line of real context per technology.        */
/* Sources: data/profile.ts (experience) and data/projects.ts.         */
/* ------------------------------------------------------------------ */

export type WorldItem = { name: string; note: string };

export const worldInfrastructure: WorldItem[] = [
  { name: "Windows Server & Active Directory", note: "Servers behind the group's ERP and shared services; accounts, groups and access." },
  { name: "VMware ESXi", note: "Dell PowerEdge hosts: disk replacement, reinstalls and health checks." },
  { name: "Ubuntu / Linux", note: "Ubuntu servers, including the test servers for the Odoo 13 → 19 migration." },
  { name: "Networking & VPN", note: "Routing, NAT, switching, managed Wi-Fi and Remote Access VPN across offices." },
  { name: "Check Point", note: "Firewall policy and connectivity troubleshooting at the network edge." },
  { name: "Monitoring", note: "Host health checks, PC health through ITCore, and InfraScope for HTTP services." },
  { name: "CCTV & access systems", note: "Cameras and NVR recorders: installation, recording, storage and recovery." },
  { name: "POS & enterprise support", note: "r_keeper, Macromatix and self-service kiosks at KFC Mongolia; Odoo today." },
  { name: "IT management", note: "Equipment, priorities and daily operations for about 11 related companies." },
];

export const worldSoftware: WorldItem[] = [
  { name: "Full-stack applications", note: "Database to interface with Next.js, React and TypeScript: ITCore, Steppeum, ANDURA." },
  { name: "SaaS architecture", note: "ITCore: multi-tenant data, roles and company separation enforced in the API." },
  { name: "PostgreSQL", note: "Neon for ITCore, Prisma for ANDURA, Alembic migrations for InfraScope." },
  { name: "Python", note: "FastAPI backends for Steppeum and InfraScope; Odoo modules at work." },
  { name: "Docker", note: "InfraScope ships as a Docker Compose stack." },
  { name: "Git & CI/CD", note: "GitHub Actions: tests against real PostgreSQL and an end-to-end Compose check." },
  { name: "Deployment & hosting", note: "Cloudflare Workers, Vercel and Netlify; nginx and TLS on Ubuntu." },
  { name: "API integrations", note: "Supplier, payment and ERP APIs, plus signed webhooks between my own systems." },
  { name: "Multilingual web apps", note: "Six languages on Steppeum Tour; Mongolian, English and Chinese in ITCore." },
];
