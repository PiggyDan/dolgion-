// Project case studies. Screenshots are real captures of the live sites (see README).
// Keep every claim verifiable: no invented users, customers, revenue or uptime.

export type Tone = "live" | "done" | "progress" | "planned" | "pilot";

export type Shot = { src: string; width: number; height: number; alt: string; caption: string };

export type Project = {
  slug: string;
  index: string;
  name: string;
  headline: string;
  discipline: "software" | "infrastructure";
  kicker: string;
  summary: string;
  /** Shown at the top of the case study and on the home page. */
  brief: { problem: string; solution: string; business: string };
  status: { label: string; tone: Tone };
  role: string;
  period: string;
  links: { href: string; label: string }[];
  stack: { group: string; items: string[] }[];
  objective: string[];
  implemented: string[];
  architecture: { intro: string; layers: { name: string; items: string[] }[]; note?: string };
  challenges: { title: string; text: string }[];
  decisions: { title: string; text: string }[];
  progress: { label: string; tone: Tone; items: string[] }[];
  cover?: Shot;
  shots: Shot[];
  shotsNote?: string;
  featured?: boolean;
};

const desk = (name: string, alt: string, caption: string): Shot => ({
  src: `/images/projects/${name}.jpg`,
  width: 1440,
  height: 900,
  alt,
  caption,
});
const phone = (name: string, alt: string, caption: string): Shot => ({
  src: `/images/projects/${name}.jpg`,
  width: 780,
  height: 1688,
  alt,
  caption,
});

export const projects: Project[] = [
  /* ---------------------------------------------------------------- */
  {
    slug: "itcore",
    index: "01",
    name: "ITCore",
    headline: "An IT helpdesk and device-inventory SaaS, built and operated end to end",
    discipline: "software",
    kicker: "SaaS product · Independently developed",
    summary:
      "ITCore is a multi-tenant IT helpdesk and Windows endpoint inventory platform. Staff raise requests from a Windows app, a phone or a browser; IT gets tickets, chat, announcements, device health and reports in one place, separated per company. I designed, built and run it myself.",
    brief: {
      problem: "Several companies shared one IT function, but requests came in by phone and chat. Nothing recorded what was fixed, or what state each computer was in.",
      solution: "One multi-tenant platform for tickets, chat, Windows device inventory and health, in three languages, with each company's data kept separate.",
      business: "Live, with public pricing. Used in an internal pilot across related companies. No external paying customers yet.",
    },
    status: { label: "Live · internal multi-company pilot", tone: "pilot" },
    role: "Sole developer: product design, data model, code, infrastructure, releases",
    period: "2026 – Present",
    links: [
      { href: "https://itcore.dev", label: "itcore.dev" },
      { href: "https://sup.itcore.dev", label: "sup.itcore.dev (sign-in required)" },
    ],
    stack: [
      { group: "Frontend", items: ["React", "Vite", "TypeScript / JavaScript"] },
      { group: "Backend", items: ["Cloudflare Workers", "Node.js", "REST API"] },
      { group: "Data", items: ["PostgreSQL (Neon)", "Per-tenant data separation"] },
      { group: "Clients", items: ["Windows desktop app (Electron)", "ITCore Sentinel agent (Go)"] },
    ],
    objective: [
      "Supporting several companies at once, IT requests arrived by phone calls and messages with no shared record. There was no history of what had been fixed and no single view of each computer's condition.",
      "Off-the-shelf helpdesks didn't fit a group where each company's data must stay separate and staff need the interface in Mongolian, English or Chinese. I built ITCore to solve that for my own work, and designed it so other organisations could use it.",
    ],
    implemented: [
      "Multi-tenant data model: organisations, users and four roles, with company separation enforced in the API rather than the interface.",
      "Helpdesk: tickets with status, priority, assignment, comments and attachments; support chat, group chat and announcements.",
      "Device enrolment: Windows PCs enrol with a company token and report hardware and health (CPU, memory, disk, Defender, firewall, updates).",
      "Windows endpoint inventory and device reporting built from those check-ins.",
      "Multilingual interface (Mongolian, English, Chinese), technician reports and invoices.",
      "Security controls with integration tests: salted scrypt password hashing, HttpOnly sessions, CSRF checks, login rate limits and tenant isolation.",
      "Deployment on Cloudflare Workers with PostgreSQL on Neon, and the public marketing site at itcore.dev.",
    ],
    architecture: {
      intro: "Managed, serverless building blocks, chosen so one engineer can operate the whole product.",
      layers: [
        { name: "Clients", items: ["Web app", "Windows desktop app", "Sentinel agent on each PC"] },
        { name: "API", items: ["Cloudflare Workers", "Tenant-scoped sessions and roles", "CSRF checks · rate limits"] },
        { name: "Data", items: ["PostgreSQL (Neon)", "Per-company separation", "Attachments with access checks"] },
        { name: "Integrations", items: ["Signed webhooks from InfraScope", "Incidents open and close tickets"] },
      ],
      note: "Simplified view. No hostnames, credentials or customer data are shown.",
    },
    challenges: [
      {
        title: "Tenant isolation that can be proven",
        text: "Every request is scoped to a company on the server. Integration tests cover cross-tenant access to tickets and attachments, so isolation is tested rather than assumed.",
      },
      {
        title: "Getting an agent approved by IT teams",
        text: "Sentinel enrols with a token and reports device details and health. IT can start only two actions: a restart after a 5-minute on-screen warning, and an internet test. There is no command line, file access or screen control, which limits the damage if an account is ever compromised.",
      },
      {
        title: "Three languages from the start",
        text: "Interface text, notifications and invoices work in Mongolian, English and Chinese, so translations had to be part of the data model, not added later.",
      },
    ],
    decisions: [
      {
        title: "Serverless API and managed PostgreSQL",
        text: "Cloudflare Workers and Neon keep operational work small enough for one person. The trade-off is less control over the runtime and some platform limits, which I accepted for a product at this stage.",
      },
      {
        title: "Two remote actions, nothing more",
        text: "General remote execution would be a selling point, but it would also make ITCore a high-value attack target. I left it out on purpose and kept to a restart and an internet test.",
      },
      {
        title: "JSON ticket metadata for now",
        text: "Ticket metadata is stored as a JSON document, which suits a small helpdesk. The documented next step for larger installations is indexed relational tables and object storage for attachments.",
      },
    ],
    progress: [
      {
        label: "Built and deployed",
        tone: "done",
        items: [
          "Helpdesk, chat and announcements",
          "Multi-tenant organisations, users and roles",
          "Windows device enrolment and inventory",
          "Device health reporting",
          "Multilingual interface",
          "Marketing site at itcore.dev",
        ],
      },
      {
        label: "Current stage",
        tone: "pilot",
        items: [
          "Used in an internal pilot across related companies",
          "No established external paying customers yet",
          "I don't publish usage figures",
        ],
      },
      {
        label: "Not built yet",
        tone: "planned",
        items: ["Agents for macOS and Linux", "A documented public API for integrations"],
      },
    ],
    cover: desk("itcore-home", "The ITCore website home page with a product preview", "itcore.dev, the product website. The app preview on the page uses sample data."),
    shots: [
      {
        src: "/images/projects/itcore-app.jpg",
        width: 2238,
        height: 1054,
        alt: "ITCore helpdesk screen with tickets, device health and a weekly chart",
        caption: "The helpdesk screen as previewed on itcore.dev, with sample data.",
      },
      desk("itcore-features", "ITCore features page", "Features page: helpdesk, device management, health monitoring and reporting."),
      desk("itcore-platform", "ITCore platform overview page", "Platform overview."),
      desk("itcore-security", "ITCore security page", "Security page describing company separation, access controls and the limits on remote actions."),
      phone("itcore-home-mobile", "ITCore website on a phone", "Responsive layout at 390 px."),
    ],
    shotsNote:
      "Captured from the live public website. The signed-in app at sup.itcore.dev holds real company data, so it isn't shown here.",
    featured: true,
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "steppeum-learn",
    index: "02",
    name: "Steppeum",
    headline: "A multilingual learning and tourism platform built around Mongolia",
    discipline: "software",
    kicker: "Web platform · Learning and tourism",
    summary:
      "Steppeum is two connected sites on one Python backend. Steppeum Learn teaches Mongolian language, script, history, culture and arts to learners anywhere, and foreign languages to Mongolian speakers. Steppeum Tour covers travel in Mongolia. This case study is about the learning platform; TravelWeb covers the travel site.",
    brief: {
      problem: "Learners abroad have few structured ways to study Mongolian, and common payment providers don't support merchants in Mongolia.",
      solution: "A course platform in English and Mongolian that shares accounts, orders and staff tools with the Steppeum travel site. Courses unlock only after the server confirms payment.",
      business: "Both sites are live. Card payments aren't verified in production, and I don't claim any completed transactions.",
    },
    status: { label: "Live · payments not verified in production", tone: "progress" },
    role: "Developer: frontend, backend integration, course structure and checkout",
    period: "2026 – Present",
    links: [
      { href: "https://learn.steppeum.com", label: "learn.steppeum.com" },
      { href: "https://steppeum.com", label: "steppeum.com" },
      { href: "https://github.com/PiggyDan/travelweb", label: "Source on GitHub (learn/ and backend/)" },
    ],
    stack: [
      { group: "Frontend", items: ["Next.js (App Router)", "React", "TypeScript", "Tailwind CSS"] },
      { group: "Backend", items: ["Python", "FastAPI", "Shared with Steppeum Tour"] },
      { group: "Payments", items: ["Polar (card checkout)", "Manual bank transfer, confirmed by staff"] },
      { group: "Hosting", items: ["Vercel"] },
    ],
    objective: [
      "Give international learners a structured, serious way to learn Mongolian, and give Mongolian speakers beginner courses in other languages, with every course built lesson by lesson so learners always know what comes next.",
      "Accept payment in a way that actually works from Mongolia, where several common payment providers aren't available.",
    ],
    implemented: [
      "Bilingual interface (English and Mongolian) with locale-prefixed routes.",
      "Course catalogue and course pages with level, modules, lessons, duration and price.",
      "Lesson pages organised by course and module, and a learner area for enrolled courses.",
      "Registration and sign-in through the shared FastAPI backend, proxied through the site so session cookies stay first-party.",
      "Checkout with two paths: card payment through Polar, which unlocks a course only after Polar confirms payment to the server, and manual bank transfer that staff confirm in the admin hub.",
      "Course bundles that unlock each included course.",
      "Responsive layouts for phone and desktop.",
    ],
    architecture: {
      intro: "A Next.js frontend in front of a FastAPI backend that also serves the Steppeum Tour site and its staff hub.",
      layers: [
        { name: "Frontend", items: ["Next.js · EN / MN", "Course and lesson pages", "Checkout and learner area"] },
        { name: "Proxy", items: ["/api/* proxied to the backend", "First-party session cookies"] },
        { name: "Backend", items: ["FastAPI", "Accounts, enrolments, orders", "Payment options per course"] },
        { name: "Payments", items: ["Polar card checkout + server confirmation", "Bank transfer + staff confirmation"] },
      ],
    },
    challenges: [
      {
        title: "Payments from Mongolia",
        text: "Several common payment providers don't support merchants in Mongolia, so checkout supports card payment through Polar plus a manual bank-transfer path.",
      },
      {
        title: "Nothing unlocks from the browser",
        text: "The checkout page never charges money or unlocks a course on its own. Enrolment changes only after the server receives confirmation from the payment provider or from staff.",
      },
      {
        title: "Two languages, two audiences",
        text: "The same platform serves English speakers learning Mongolian and Mongolian speakers learning other languages, so navigation, pricing and course copy all have to read well in both.",
      },
    ],
    decisions: [
      {
        title: "Share one backend with the travel site",
        text: "Accounts, orders and staff tools live in one FastAPI service. That avoids running two admin systems, at the cost of tighter coupling between the two products.",
      },
      {
        title: "Server-confirmed enrolment",
        text: "Unlocking content only after server-side confirmation is slower than trusting the client, but it is the only safe way to handle payments.",
      },
    ],
    progress: [
      {
        label: "Implemented",
        tone: "done",
        items: ["Course catalogue and lesson structure", "Accounts and learner area", "Checkout flow (card and bank transfer)", "EN / MN interface"],
      },
      {
        label: "Not yet verified",
        tone: "progress",
        items: ["Card payments in production. I don't claim any completed transactions."],
      },
      {
        label: "Planned",
        tone: "planned",
        items: ["More lesson content and audio across courses"],
      },
    ],
    cover: desk("steppeum-home", "Steppeum Learn home page", "Home page: Mongolian language and culture courses, taught in English and Mongolian."),
    shots: [
      desk("steppeum-course", "Mongolian for Beginners A1 course page", "Course page with level, modules, lessons and price."),
      desk("steppeum-languages", "Steppeum Learn languages page", "Foreign-language courses for Mongolian speakers."),
      desk("steppeum-pricing", "Steppeum Learn pricing page", "Pricing page."),
      phone("steppeum-home-mobile", "Steppeum Learn on a phone", "Responsive layout at 390 px."),
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "travelweb",
    index: "03",
    name: "TravelWeb",
    headline: "A multilingual travel website for journeys across Mongolia",
    discipline: "software",
    kicker: "Travel website · Steppeum Tour",
    summary:
      "TravelWeb is the codebase behind Steppeum Tour, a travel website for Mongolia: destinations, tours, experiences, stays and transfers, a trip planner, and booking requests that staff confirm personally. Nothing is charged online.",
    brief: {
      problem: "International travellers need clear information on Mongolia in their own language, and a small team needs requests it can confirm personally.",
      solution: "A six-language travel site with tours, destinations, a trip builder and booking requests that reach a staff hub.",
      business: "Live. Staff confirm requests by hand, nothing is charged online, and there are no booking figures to report.",
    },
    status: { label: "Live · booking requests only", tone: "live" },
    role: "Developer: frontend, content architecture, backend integration",
    period: "2026 – Present",
    links: [
      { href: "https://steppeum.com", label: "steppeum.com" },
      { href: "https://github.com/PiggyDan/travelweb", label: "github.com/PiggyDan/travelweb" },
    ],
    stack: [
      { group: "Frontend", items: ["Next.js (App Router)", "React", "TypeScript (strict)", "Tailwind CSS", "Framer Motion"] },
      { group: "Maps & 3D", items: ["MapLibre GL", "React Three Fiber (hero scene)"] },
      { group: "Backend", items: ["Python", "FastAPI", "Staff admin hub"] },
      { group: "Platform", items: ["Vercel", "Six locales", "Multi-currency display"] },
    ],
    objective: [
      "Present Mongolia's destinations and tours clearly to international travellers, and turn interest into booking requests that a small team can confirm personally.",
    ],
    implemented: [
      "Destination, tour, experience, stay and transfer pages backed by a service layer, so mock data can be swapped for an API without touching components.",
      "Booking-oriented workflows: tour search by destination, month and travellers; booking request forms; a trip planner whose requests are stored by the FastAPI backend.",
      "Locale-prefixed routes in six languages, with typed dictionaries so a missing translation fails the build.",
      "Display currencies converted from cached reference rates, clearly marked as approximate, with USD as a fallback.",
      "A world explorer with place search and a multi-stop route planner on MapLibre, with API keys kept server-side and rate-limited.",
      "SEO: canonical URLs, hreflang, Open Graph, JSON-LD structured data and a sitemap.",
      "A staff area for trip requests and traveller chat, with role-based permissions and an audit log.",
    ],
    architecture: {
      intro: "Pages call async services; components only receive props. The site proxies /api/* to the FastAPI backend.",
      layers: [
        { name: "Content", items: ["Destinations, tours, stays", "Service layer over local data"] },
        { name: "Site", items: ["Next.js · 6 locales", "Booking request and trip planner forms", "Map explorer"] },
        { name: "Backend", items: ["FastAPI", "Trip requests and chat", "Staff hub with roles and audit log"] },
        { name: "External services", items: ["Map tiles and geocoding", "Reference exchange rates (cached)"] },
      ],
    },
    challenges: [
      {
        title: "A heavy hero without a slow site",
        text: "The landing scene uses 3D and motion, so it loads as a separate client-only chunk and the content stays server-rendered.",
      },
      {
        title: "Translations that can't drift",
        text: "Every language dictionary is typed against the English source, so a missing key is a build error rather than a blank label in production.",
      },
      {
        title: "Third-party limits",
        text: "Free map and geocoding services have fair-use limits, so results are cached at the CDN and in the browser, and each IP is rate-limited.",
      },
    ],
    decisions: [
      {
        title: "Requests, not online payment",
        text: "Every service is confirmed personally by staff and nothing is charged online. That fits how the tours are actually run and removes payment risk at this stage.",
      },
      {
        title: "Service layer before a real API",
        text: "Content comes from local data through async services, so moving to a database later changes one layer, not every page.",
      },
    ],
    progress: [
      {
        label: "Implemented",
        tone: "done",
        items: ["Destination, tour and experience pages", "Booking request and trip planner flows", "Six-language routing", "Map explorer", "Staff area for requests"],
      },
      {
        label: "Current stage",
        tone: "live",
        items: ["Public website; requests confirmed manually", "No online payments; no booking figures to report"],
      },
    ],
    cover: desk("travelweb-tour", "Gobi Desert Expedition tour page", "Tour page with key facts, itinerary and booking request."),
    shots: [
      desk("travelweb-destination", "Gobi Desert destination page", "Destination page."),
      desk("travelweb-book", "Booking request form", "Booking request form. Staff confirm every request personally."),
      desk("travelweb-planner", "Trip builder with a map of Mongolia and a list of places", "Trip builder. Planners check the route and reply with a quote."),
      desk("travelweb-home", "Earlier Steppeum Tour home page with a search form", "An earlier version of the home page, with the 3D opening scene."),
      phone("travelweb-home-mobile", "Steppeum Tour on a phone", "Responsive layout at 390 px."),
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "enterprise-it-operations",
    index: "04",
    name: "Enterprise IT Operations",
    headline: "Running day-to-day IT for a group of about 11 related companies",
    discipline: "infrastructure",
    kicker: "Professional experience · Current role",
    summary:
      "This isn't a product. It's my current job: supporting the servers, virtualisation, network, security, CCTV, business applications and end users that a group of related companies depends on.",
    brief: {
      problem: "About 11 related companies share infrastructure and one IT function. When a disk, VPN tunnel or printer fails, people can't work.",
      solution: "Hands-on operation of the whole stack, with problems followed across layers and test systems kept apart from production.",
      business: "Employment, not a product. No uptime, incident or cost figures are published.",
    },
    status: { label: "Ongoing · current role", tone: "live" },
    role: "System Engineer & IT Manager, Govikhangai Khudulmur LLC",
    period: "Apr 2026 – Present",
    links: [],
    stack: [
      { group: "Systems", items: ["Windows 10 / 11", "Windows Server", "Active Directory", "Ubuntu Linux"] },
      { group: "Virtualisation", items: ["VMware ESXi", "Dell PowerEdge servers"] },
      { group: "Network & security", items: ["Check Point firewall", "Remote Access VPN", "NAT & routing", "Grandstream GWN.Cloud Wi-Fi"] },
      { group: "Endpoints & sites", items: ["CCTV / NVR", "Printers", "IP telephony", "Business applications (Odoo)"] },
    ],
    objective: [
      "About 11 related companies share infrastructure and an IT function. When something fails, whether a disk, a VPN tunnel or a printer at the front desk, people can't work.",
      "The job is to keep that environment working and to follow problems across layers instead of handing them off.",
    ],
    implemented: [
      "Windows endpoint administration and user support: accounts, email, Office, rebuilds and hardware swaps.",
      "Windows Server, Active Directory and Ubuntu Linux systems, including the servers behind the ERP.",
      "Dell PowerEdge hosts on VMware ESXi: replacing failed disks, reinstalling operating systems and checking host health.",
      "Check Point firewall policy, NAT, routing and Remote Access VPN for staff working outside the office.",
      "Wi-Fi and switching through Grandstream GWN.Cloud, printers and IP telephony.",
      "NVR camera systems across sites: recording, storage and remote viewing.",
      "Business application support, and the Odoo 13 → 19 migration on separate test servers.",
    ],
    architecture: {
      intro: "An anonymised view of the layers I work across. It shows the kinds of systems, not the real topology.",
      layers: [
        { name: "Users & sites", items: ["Office PCs and laptops", "Printers · IP phones", "CCTV cameras"] },
        { name: "Edge & remote access", items: ["Check Point security gateway", "Firewall policy · NAT", "Remote Access VPN"] },
        { name: "Network", items: ["Switching", "Managed Wi-Fi (GWN.Cloud)"] },
        { name: "Compute", items: ["Dell PowerEdge hosts", "VMware ESXi", "Windows Server and Ubuntu VMs", "NVR recording"] },
        { name: "Business systems", items: ["Odoo ERP (production)", "Separate test servers for the migration"] },
      ],
      note: "Illustrative only. Addresses, hostnames, rule sets, credentials and the real topology are deliberately not published.",
    },
    challenges: [
      {
        title: "Hardware failures on production servers",
        text: "Replacing failed SSDs and HDDs and reinstalling operating systems on PowerEdge hosts while keeping downtime for the companies as short as possible.",
      },
      {
        title: "Remote access across companies",
        text: "Keeping VPN access working for staff who need to reach internal systems from outside the office, without widening what the firewall allows.",
      },
      {
        title: "Breadth in a single day",
        text: "One day can cover an ESXi host, a firewall rule, an NVR that stopped recording and a laptop that won't boot. Prioritising by business impact matters as much as technical depth.",
      },
    ],
    decisions: [
      {
        title: "Troubleshoot by layer",
        text: "Start at what the user sees and work down through application, database, operating system, network and firewall until the cause is found.",
      },
      {
        title: "Separate test from production",
        text: "The ERP migration runs on its own test application and database servers. Production isn't touched until data has been validated and a rollback plan exists.",
      },
      {
        title: "Publish nothing sensitive",
        text: "I don't publish uptime, incident or cost figures for this environment, because I can't share the data behind them.",
      },
    ],
    progress: [
      {
        label: "Ongoing",
        tone: "live",
        items: ["Server, virtualisation and storage operations", "Firewall, VPN and network operations", "Endpoint, CCTV and user support"],
      },
      {
        label: "In progress",
        tone: "progress",
        items: ["Odoo 13 → 19 Community migration on test servers"],
      },
    ],
    shots: [],
    shotsNote: "No screenshots of internal systems are published. The diagram above is anonymised.",
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "andura",
    index: "05",
    name: "ANDURA",
    headline: "An e-commerce platform with supplier integration and an order engine",
    discipline: "software",
    kicker: "E-commerce platform · Development stage",
    summary:
      "ANDURA is an international e-commerce and dropshipping platform: an editorial storefront, an operations admin, a central pricing engine and an order-automation engine with pluggable supplier, sales-channel and payment connectors. It currently runs as a catalogue. Checkout is not open.",
    brief: {
      problem: "Prices and stock typed in by hand go stale, and retried orders can charge a customer or a supplier twice.",
      solution: "A storefront and admin driven by supplier data, with a central pricing engine and an audited order state machine.",
      business: "Public catalogue only. Checkout is closed, with no customers or sales to report.",
    },
    status: { label: "Catalogue stage · no live sales", tone: "progress" },
    role: "Sole developer: architecture, database, integrations, storefront and admin",
    period: "2026 – Present",
    links: [{ href: "https://andura-five.vercel.app", label: "andura-five.vercel.app" }],
    stack: [
      { group: "Application", items: ["Next.js (App Router)", "React", "TypeScript"] },
      { group: "Data", items: ["PostgreSQL", "Prisma ORM", "PGlite for local development"] },
      { group: "Integrations", items: ["CJdropshipping API", "Payment provider adapters (sandbox)", "Resend email"] },
      { group: "Quality", items: ["Vitest", "Browser end-to-end smoke tests", "Secret scanning"] },
    ],
    objective: [
      "Build a store whose catalogue, prices and stock come from supplier data rather than manual entry, and whose orders move through a defined, audited lifecycle from payment to delivery.",
      "Do it in a way that can't double-charge a customer, oversell stock or place a duplicate supplier order.",
    ],
    implemented: [
      "Product catalogue architecture: categories, collections, variants, images and per-region delivery.",
      "Supplier API integration with CJdropshipping: authentication, product search and detail, variants, per-country inventory and freight quotes.",
      "Product synchronisation: repricing and inventory sync stored as append-only snapshots.",
      "Central pricing engine: supplier cost + shipping + markup rules, minimum profit and rounding, using integer cents rather than floats.",
      "Order management: a state machine from payment to delivery, with every status change written to an audit log.",
      "Idempotency keys on checkout, payment, supplier orders and ledger entries; stock reserved with a conditional update so it can't be oversold.",
      "Admin dashboard with two-factor sign-in, and a database-backed job queue for background work.",
    ],
    architecture: {
      intro: "One Next.js application. Business logic sits in framework-independent modules that take a database client, so it can be tested against an in-memory PostgreSQL.",
      layers: [
        { name: "Storefront & admin", items: ["Server-rendered storefront", "Admin dashboard (2FA)", "API routes"] },
        { name: "Commerce engine", items: ["Pricing engine", "Order state machine + audit log", "Fulfilment and ledger"] },
        { name: "Connectors", items: ["Supplier connector (CJdropshipping)", "Sales-channel connectors", "Payment provider interface"] },
        { name: "Data", items: ["PostgreSQL via Prisma", "Append-only inventory and shipping snapshots"] },
      ],
    },
    challenges: [
      {
        title: "No blind retries with money involved",
        text: "Supplier-order jobs are not retried automatically. A failure moves the order to Failed with the error recorded, and a person retries it under the same idempotency key.",
      },
      {
        title: "Payments from Mongolia",
        text: "Common payment providers either don't support Mongolian merchants or need approvals I don't have yet. Adapters exist in sandbox mode, and live payments stay switched off until eligibility is confirmed in writing.",
      },
      {
        title: "Honest integration status",
        text: "Each supplier and marketplace is marked as implemented, awaiting credentials, awaiting approval or not possible, based on official documentation rather than guesses.",
      },
    ],
    decisions: [
      {
        title: "Supplier order creation disabled by default",
        text: "The CJdropshipping order call exists but is behind a switch. Nothing is ordered from a supplier until the business side is ready.",
      },
      {
        title: "Integer money maths",
        text: "All prices are handled as integer cents and basis points. It's more verbose than floats, but rounding errors in prices aren't acceptable.",
      },
    ],
    progress: [
      {
        label: "Implemented",
        tone: "done",
        items: ["Catalogue, collections and product pages", "Supplier API client and product sync", "Pricing engine", "Order engine, ledger and audit log (tested)", "Admin with two-factor sign-in"],
      },
      {
        label: "Current stage",
        tone: "progress",
        items: ["Running as a public catalogue", "Checkout not open; no payments taken", "No customers or sales to report"],
      },
      {
        label: "Planned",
        tone: "planned",
        items: ["A live payment provider once eligibility is confirmed", "Opening checkout"],
      },
    ],
    cover: desk("andura-home", "ANDURA storefront home page", "Storefront home page, currently running as a catalogue."),
    shots: [
      desk("andura-shop", "ANDURA catalogue with category filters", "Catalogue with category, price and stock filters."),
      desk("andura-product", "ANDURA product page", "Product page with supplier-quoted shipping."),
      desk("andura-collections", "ANDURA collections page", "Seasonal collections."),
      phone("andura-home-mobile", "ANDURA on a phone", "Responsive layout at 390 px."),
    ],
    shotsNote: "The admin dashboard and order engine aren't publicly accessible, so only the storefront is shown.",
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "odoo-migration",
    index: "06",
    name: "Odoo 13 → 19 Migration",
    headline: "Migrating a customised ERP from Odoo 13 to Odoo 19 Community",
    discipline: "infrastructure",
    kicker: "ERP migration · In progress",
    summary:
      "The company group runs accounting, inventory, HR, payroll, transport and maintenance on a heavily customised Odoo 13. I'm moving it to Odoo 19 Community. The audit is finished; modules are being ported and tested on a separate test server, and Odoo 13 is still the production system.",
    brief: {
      problem: "The group's accounting, HR, payroll and transport run on a heavily customised Odoo 13, which is long out of support.",
      solution: "Audit every module, port only what is used, and prove it on separate Ubuntu and PostgreSQL test servers first.",
      business: "Internal project in progress. Odoo 13 is still production, and there has been no cutover.",
    },
    status: { label: "In progress · no production cutover", tone: "progress" },
    role: "Migration lead (System Engineer & IT Manager)",
    period: "Apr 2026 – Present",
    links: [],
    stack: [
      { group: "ERP", items: ["Odoo 13 / 19 Community", "Python", "XML views / QWeb", "OWL"] },
      { group: "Infrastructure", items: ["Ubuntu 24.04", "PostgreSQL 16", "nginx · TLS · UFW"] },
      { group: "Process", items: ["Git / GitLab", "Throw-away test databases"] },
    ],
    objective: [
      "Odoo 13 is long out of Odoo's support window, and the group's business processes live inside it. Many APIs its custom modules use no longer exist in Odoo 19, so a plain database upgrade isn't possible.",
    ],
    implemented: [
      "Audited 375 module manifests and traced the real dependency chain of the custom modules: 46 third-party modules.",
      "Wrote the migration report recording every Odoo 13 → 19 incompatibility found.",
      "Reviewed licensing and found six Enterprise-sourced modules that can't move into a Community deployment.",
      "Built and maintain a separate Ubuntu 24.04 test application server and a PostgreSQL 16 test database server.",
      "Porting custom modules (Python models, XML views, security rules, reports) and runtime-testing them on fresh Odoo 19 databases.",
    ],
    architecture: {
      intro: "The migration happens entirely beside production. Odoo 13 keeps running and nothing is installed on it.",
      layers: [
        { name: "Production (unchanged)", items: ["Odoo 13 Community", "Production database", "Filestore"] },
        { name: "Code", items: ["Custom modules in Git", "Ported module by module"] },
        { name: "Test application server", items: ["Ubuntu 24.04", "Odoo 19 Community", "nginx · TLS · UFW"] },
        { name: "Test database server", items: ["PostgreSQL 16", "Copied test databases only"] },
      ],
      note: "Simplified. Hostnames, addresses and credentials are left out.",
    },
    challenges: [
      {
        title: "Enterprise code inside Community modules",
        text: "Through one assets module, Enterprise code was a dependency of transport, stock, timetable and salary modules. That has to be unpicked before those modules can move.",
      },
      {
        title: "HR contracts became versions",
        text: "Odoo 19 merges hr.contract into hr.version, so every HR and payroll module that read contracts, including raw SQL reports, has to be re-pointed.",
      },
      {
        title: "Bugs that only happened on the server",
        text: "Some failures appeared only on the test server because modules installed in a different order. I traced and fixed each one and recorded it in the deployment log.",
      },
    ],
    decisions: [
      {
        title: "Community, not Enterprise",
        text: "Enterprise-sourced modules will be replaced with Community or OCA alternatives, or rewritten.",
      },
      {
        title: "Migrate only what is used",
        text: "Tracing the real dependency chain cut the scope from everything installed to a defined set of modules.",
      },
    ],
    progress: [
      { label: "Done", tone: "done", items: ["Module audit and dependency map", "Migration report", "Licensing review"] },
      { label: "In progress", tone: "progress", items: ["Porting and testing custom modules", "Replacing Enterprise-only dependencies"] },
      { label: "Planned", tone: "planned", items: ["Payroll comparison on migrated data", "Key-user acceptance testing", "Cutover with full backup and rollback plan"] },
    ],
    cover: {
      src: "/images/odoo19.png",
      width: 1877,
      height: 881,
      alt: "Odoo 19 Community test environment home screen",
      caption: "Odoo 19 Community test environment with migrated modules installed. The address bar is cropped out.",
    },
    shots: [],
    shotsNote: "A new home screen isn't proof the migration works. The evidence is the module installs and runtime tests on the test databases.",
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "infrascope",
    index: "07",
    name: "InfraScope",
    headline: "Open-source infrastructure monitoring and incident detection",
    discipline: "software",
    kicker: "Open source · DevOps",
    summary:
      "InfraScope checks HTTP(S) endpoints on a schedule, stores every measurement in PostgreSQL, and opens and resolves incidents automatically. It ships as a Docker Compose stack with a FastAPI backend, a React dashboard and CI that tests the whole stack end to end.",
    brief: {
      problem: "Small IT teams often learn that a service is down when users call.",
      solution: "A self-hosted monitor that records response times, opens and resolves incidents by itself, and raises tickets in ITCore.",
      business: "Open source on GitHub. Not a commercial product, and no adoption figures are claimed.",
    },
    status: { label: "Public on GitHub", tone: "live" },
    role: "Sole author: design, code, tests, CI, documentation",
    period: "Oct 2026 – Present",
    links: [{ href: "https://github.com/PiggyDan/infrascope", label: "github.com/PiggyDan/infrascope" }],
    stack: [
      { group: "Backend", items: ["Python 3.12", "FastAPI", "PostgreSQL 16", "Alembic"] },
      { group: "Frontend", items: ["React", "TypeScript"] },
      { group: "Delivery", items: ["Docker Compose", "GitHub Actions", "nginx"] },
    ],
    objective: [
      "In a small IT environment, monitoring is often the first thing missing: people find out a service is down when users call. I wanted a monitor I fully understand, that records real response times, avoids false alarms and can feed a ticketing system.",
    ],
    implemented: [
      "FastAPI REST API, a background monitor engine and incident rules.",
      "PostgreSQL schema with Alembic migrations.",
      "React + TypeScript dashboard with charts and light and dark modes.",
      "API keys stored as SHA-256 hashes with viewer and admin roles.",
      "Signed incident webhooks through a transactional outbox with retries. ITCore consumes them to open and close tickets.",
      "CI that runs linting, the pytest suite against real PostgreSQL, the frontend build and an end-to-end Docker Compose check.",
    ],
    architecture: {
      intro: "One command, docker compose up. The database sits on an internal network with no internet access.",
      layers: [
        { name: "Edge", items: ["nginx + React build", "Bound to localhost by default"] },
        { name: "API & monitor", items: ["FastAPI", "Scheduler + worker pool", "HTTP checks with timeouts"] },
        { name: "Data", items: ["PostgreSQL 16 (internal network)"] },
        { name: "Integrations", items: ["HMAC-signed webhooks", "Outbox with retries"] },
      ],
    },
    challenges: [
      {
        title: "No alerts for one dropped packet",
        text: "A target goes down after two consecutive failed checks and recovers after two successes, and a database index guarantees at most one open incident per target.",
      },
      {
        title: "A URL fetcher that can't be abused",
        text: "Only allowlisted hostnames are checked by default. Loopback, link-local, metadata and reserved addresses are always refused, which closes off SSRF.",
      },
    ],
    decisions: [
      {
        title: "Single host by design",
        text: "InfraScope runs as a single API instance. That keeps it simple to deploy and reason about, at the cost of horizontal scaling.",
      },
    ],
    progress: [
      { label: "Built", tone: "done", items: ["Monitor engine and incident API", "Dashboard", "Webhooks", "CI end to end"] },
      { label: "Scope today", tone: "progress", items: ["HTTP(S) checks only", "Single host"] },
    ],
    cover: {
      src: "/images/infrascope-dashboard-dark.png",
      width: 1440,
      height: 1311,
      alt: "InfraScope dashboard with summary tiles, targets, incidents and a response-time chart",
      caption: "InfraScope dashboard running against the bundled test targets.",
    },
    shots: [
      {
        src: "/images/infrascope-dashboard-light.png",
        width: 1440,
        height: 1311,
        alt: "InfraScope dashboard in light mode",
        caption: "The same dashboard in light mode.",
      },
    ],
  },
];

export const flagship = ["itcore", "enterprise-it-operations", "steppeum-learn", "andura", "travelweb"];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

/* Smaller client and company work, listed on /projects without a case study. */
export const otherWork = [
  {
    name: "gkllc.mn",
    kind: "Corporate website",
    text: "Company website whose job listings are published from the ERP. Applicants' CVs reach Odoo HR through a custom jobs API.",
    stack: ["React", "Vite", "Odoo API"],
    href: "https://www.gkllc.mn",
  },
  {
    name: "Sakers Resources Mongolia",
    kind: "Corporate website",
    text: "Bilingual (MN / EN) site for the group's coal mining company: projects, sustainability, procurement and careers.",
    stack: ["Next.js", "Vercel"],
    href: "https://saker-resources.vercel.app/mn",
  },
  {
    name: "Manlai Trading",
    kind: "Client project",
    text: "Car import platform for a client importing used cars from Korea: search, listings with inspection history, prices in won and tögrög, and an import cost calculator.",
    stack: ["Next.js", "Vercel"],
    href: "https://manlaitrading.com",
  },
];
