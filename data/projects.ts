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
    headline: "A helpdesk app I built because nothing was being written down",
    discipline: "software",
    kicker: "SaaS product · Independently developed",
    summary:
      "When something breaks, staff send a request from a Windows app, a phone or a browser. IT sees the tickets, the chat and the health of every PC in one place, and each company only sees its own. I designed it, built it and run it myself.",
    brief: {
      problem: "Several companies shared one IT team, and requests came in by phone and chat. Nobody had a record of what was fixed, or what shape each computer was in.",
      solution: "One app for tickets, chat and checking on every Windows PC. It works in three languages and keeps each company's data separate.",
      business: "It's live, with public pricing. Our related companies use it as a pilot. No outside paying customers yet.",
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
      "I was supporting several companies at once, and requests came by phone calls and messages. There was no history of what I'd fixed, and no one place to see how each computer was doing.",
      "Ready-made helpdesks didn't fit. Each company's data has to stay separate, and staff need it in Mongolian, English or Chinese. So I built ITCore for my own work, and made it so other companies could use it too.",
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
      intro: "I picked services that look after themselves, so one person can run the whole thing.",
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
        title: "Proving companies can't see each other's data",
        text: "The server ties every request to one company. I also wrote tests that try to open another company's tickets and files, so I know it holds instead of hoping it does.",
      },
      {
        title: "Getting an agent approved by IT teams",
        text: "The Sentinel agent joins with a token and reports how the PC is doing. IT can only do two things with it: restart the PC after a 5-minute warning on screen, or run an internet test. No command line, no files, no screen control. If an account is ever stolen, there isn't much it can do.",
      },
      {
        title: "Three languages from the start",
        text: "The app, the notifications and the invoices all work in Mongolian, English and Chinese. That had to be planned from day one, not added at the end.",
      },
    ],
    decisions: [
      {
        title: "Serverless API and managed PostgreSQL",
        text: "Cloudflare Workers and Neon mean one person can keep it running. I get less control and some limits in return. For now, that's fine.",
      },
      {
        title: "Two remote actions, nothing more",
        text: "Running any command on any PC would sell well, but it would also make ITCore a great target for hackers. I left it out on purpose.",
      },
      {
        title: "JSON ticket metadata for now",
        text: "Ticket details are stored as JSON, which is fine for a small helpdesk. For bigger customers, the next step is proper indexed tables and separate file storage.",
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
    headline: "Learn Mongolian online, or plan a trip to Mongolia",
    discipline: "software",
    kicker: "Web platform · Learning and tourism",
    summary:
      "Steppeum is two websites that share one Python backend. Steppeum Learn teaches Mongolian language, script, history, culture and arts to anyone, and foreign languages to Mongolians. Steppeum Tour is about travel. This page is about the learning site; TravelWeb is the travel one.",
    brief: {
      problem: "There aren't many good ways to study Mongolian from abroad, and many payment companies don't work with sellers in Mongolia.",
      solution: "A course site in English and Mongolian that shares accounts, orders and staff tools with the travel site. A course opens only after the server confirms the payment.",
      business: "Both sites are live. I haven't confirmed card payments on the live site yet, so I don't claim any sales.",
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
      "I wanted people abroad to have a proper way to learn Mongolian, and Mongolians to have beginner courses in other languages. Every course goes lesson by lesson, so you always know what comes next.",
      "It also had to take payments in a way that works from Mongolia, where several of the usual companies don't.",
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
      intro: "The site is built with Next.js. Behind it is a FastAPI backend that also runs the travel site and its staff area.",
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
        text: "Several of the usual payment companies don't support sellers in Mongolia. So you can pay by card through Polar, or by bank transfer that staff check by hand.",
      },
      {
        title: "Nothing unlocks from the browser",
        text: "The checkout page can't charge you or open a course by itself. That only happens after the payment company or a staff member confirms it to the server.",
      },
      {
        title: "Two languages, two audiences",
        text: "English speakers come to learn Mongolian, and Mongolians come to learn other languages. The menus, prices and courses have to make sense to both.",
      },
    ],
    decisions: [
      {
        title: "Share one backend with the travel site",
        text: "Accounts, orders and staff tools are in one place, so there aren't two admin systems to run. The downside is that a change for one site can affect the other.",
      },
      {
        title: "Server-confirmed enrolment",
        text: "Waiting for the server to confirm is a bit slower than trusting the browser, but with money it's the only safe way.",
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
    headline: "A travel website for Mongolia, in six languages",
    discipline: "software",
    kicker: "Travel website · Steppeum Tour",
    summary:
      "TravelWeb is the code behind Steppeum Tour. You can look through places, tours, stays and transfers, plan a trip, and send a booking request. A real person confirms it, and nothing is charged online.",
    brief: {
      problem: "Travellers want clear information about Mongolia in their own language, and a small team needs requests it can answer personally.",
      solution: "A travel site in six languages, with tours, places, a trip builder and booking requests that go straight to the staff.",
      business: "It's live. Staff confirm requests by hand and nothing is charged online. I have no booking numbers to share.",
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
      "I wanted to show Mongolia's places and tours clearly to people abroad, and make it easy to ask for a trip that a small team can confirm personally.",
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
      intro: "Pages get their content from one service layer, and anything under /api/* goes to the FastAPI backend.",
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
        text: "The opening scene is 3D, so it loads separately. The text and content show up without waiting for it.",
      },
      {
        title: "Translations that can't drift",
        text: "Every language is checked against the English one. If a translation is missing, the site won't build, so nobody ever sees a blank label.",
      },
      {
        title: "Third-party limits",
        text: "Free map services only allow so much use. So I save results in the browser and on the CDN, and limit how often each visitor can ask.",
      },
    ],
    decisions: [
      {
        title: "Requests, not online payment",
        text: "Staff confirm every trip personally and nothing is charged online. That's how the tours really work, and there's no payment risk for now.",
      },
      {
        title: "Service layer before a real API",
        text: "Content comes from local files through one layer. If I move it to a database later, I change that layer and not every page.",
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
    headline: "My day job: IT for about 11 related companies",
    discipline: "infrastructure",
    kicker: "Professional experience · Current role",
    summary:
      "This one isn't a product, it's my job. I look after the servers, network, security, cameras and business apps for a group of related companies, and the people who use them.",
    brief: {
      problem: "About 11 related companies share the same systems and one IT team. When a disk, the VPN or a printer fails, people can't work.",
      solution: "I work on all of it myself, follow problems wherever they lead, and keep testing away from the live systems.",
      business: "It's my job, not a product. I don't publish uptime, incident or cost numbers.",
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
      "About 11 related companies share the same systems and IT team. When something fails, even just the printer at the front desk, people can't work.",
      "My job is to keep it all working, and to follow a problem to the end instead of passing it on.",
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
      intro: "The kinds of systems I look after. It isn't the real network map.",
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
        title: "When a live server breaks",
        text: "Swapping dead disks and reinstalling systems on PowerEdge servers, while keeping the companies offline for as short a time as I can.",
      },
      {
        title: "Remote access across companies",
        text: "Staff need to reach our systems from outside the office. I keep the VPN working for them without opening more of the firewall than we need.",
      },
      {
        title: "No two hours are the same",
        text: "One day can be a server, a firewall rule, a camera recorder that stopped and a laptop that won't turn on. Knowing what to fix first matters as much as knowing how.",
      },
    ],
    decisions: [
      {
        title: "Troubleshoot by layer",
        text: "I start with what the person sees, then check the app, database, system, network and firewall until I find the cause.",
      },
      {
        title: "Separate test from production",
        text: "The ERP move happens on its own test servers. I won't touch the live system until the data is checked and there's a way back.",
      },
      {
        title: "Publish nothing sensitive",
        text: "I don't share uptime, incident or cost numbers, because I can't show the data behind them.",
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
    shotsNote: "I don't show screenshots of internal systems, and the diagram above leaves out the private details.",
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "andura",
    index: "05",
    name: "ANDURA",
    headline: "An online shop that gets its prices and stock from the supplier",
    discipline: "software",
    kicker: "E-commerce platform · Development stage",
    summary:
      "ANDURA is an international dropshipping shop. I built the store, the admin side, the part that works out prices and the part that handles orders. Right now you can look around, but you can't buy yet.",
    brief: {
      problem: "Prices and stock typed in by hand go out of date, and an order sent twice can charge someone twice.",
      solution: "A shop and admin that use the supplier's own data, set prices in one place, and keep a record of every step of an order.",
      business: "You can browse it, but checkout is closed. No customers or sales yet.",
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
      "I wanted a shop where products, prices and stock come from the supplier instead of being typed in, and where you can follow every order from payment to delivery.",
      "And it must never charge someone twice, sell something that's out of stock, or order the same thing twice from the supplier.",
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
      intro: "It's one Next.js app. The rules for prices and orders are kept separate from the website, so I can test them on their own with an in-memory database.",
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
        text: "If an order to the supplier fails, the system doesn't just try again. It marks it as failed and saves the error. A person then retries it safely, without ordering twice.",
      },
      {
        title: "Payments from Mongolia",
        text: "The usual payment companies either don't support sellers in Mongolia or need approvals I don't have yet. It works in test mode, and real payments stay off until I have a yes in writing.",
      },
      {
        title: "Being honest about what's connected",
        text: "Each supplier and marketplace is marked as done, waiting for access, waiting for approval or not possible. I check the official docs instead of guessing.",
      },
    ],
    decisions: [
      {
        title: "Supplier order creation disabled by default",
        text: "The code to order from CJdropshipping is there, but it's switched off. Nothing gets ordered until the business side is ready.",
      },
      {
        title: "Integer money maths",
        text: "Prices are stored in whole cents. It takes a bit more code, but I don't want rounding mistakes with money.",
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
    headline: "Moving a heavily customised ERP from Odoo 13 to 19",
    discipline: "infrastructure",
    kicker: "ERP migration · In progress",
    summary:
      "Accounting, inventory, HR, payroll, transport and maintenance for the whole group run on a heavily customised Odoo 13. I'm moving it to Odoo 19 Community. The audit is done, and I'm now moving and testing the modules on a separate server. Everyone still works on Odoo 13.",
    brief: {
      problem: "Accounting, HR, payroll and transport all run on a heavily customised Odoo 13, and that version hasn't been supported for a long time.",
      solution: "Check every module, move only what people use, and prove it works on separate test servers first.",
      business: "Still in progress. The companies still use Odoo 13, and we haven't switched over.",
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
      "Odoo stopped supporting version 13 a long time ago, but the group's daily work lives inside it. Much of what our custom modules rely on is gone in Odoo 19, so we can't just press upgrade.",
    ],
    implemented: [
      "Audited 375 module manifests and traced the real dependency chain of the custom modules: 46 third-party modules.",
      "Wrote the migration report recording every Odoo 13 → 19 incompatibility found.",
      "Reviewed licensing and found six Enterprise-sourced modules that can't move into a Community deployment.",
      "Built and maintain a separate Ubuntu 24.04 test application server and a PostgreSQL 16 test database server.",
      "Porting custom modules (Python models, XML views, security rules, reports) and runtime-testing them on fresh Odoo 19 databases.",
    ],
    architecture: {
      intro: "All of this happens next to the live system. Odoo 13 keeps running, and I install nothing on it.",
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
        text: "One assets module pulled Enterprise code into transport, stock, timetable and salary. I have to untangle that before those can move.",
      },
      {
        title: "HR contracts became versions",
        text: "Odoo 19 merges hr.contract into hr.version. Every HR and payroll module that reads contracts has to change, including the raw SQL reports.",
      },
      {
        title: "Bugs that only happened on the server",
        text: "Some things broke only on the test server, because the modules installed in a different order there. I tracked down each one, fixed it and wrote it in the log.",
      },
    ],
    decisions: [
      {
        title: "Community, not Enterprise",
        text: "Anything that came from Enterprise will be replaced with a Community or OCA version, or rewritten.",
      },
      {
        title: "Migrate only what is used",
        text: "I traced which modules are really needed. That cut the job from everything installed down to a clear list.",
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
    shotsNote: "A nice new home screen doesn't prove the move works. The proof is the modules installing and passing tests on the test databases.",
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "infrascope",
    index: "07",
    name: "InfraScope",
    headline: "A free tool that tells you when a website or service goes down",
    discipline: "software",
    kicker: "Open source · DevOps",
    summary:
      "InfraScope checks your websites and services on a schedule and saves every result. When one goes down it opens an incident, and closes it when the service is back. It runs with Docker Compose, with a FastAPI backend, a React dashboard and automatic tests for the whole thing.",
    brief: {
      problem: "In a small IT team, you often find out something is down because someone calls you.",
      solution: "A monitor you run yourself. It records response times, opens and closes incidents on its own, and creates tickets in ITCore.",
      business: "Free and open on GitHub. It isn't for sale, and I don't claim any user numbers.",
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
      "Small IT teams often have no monitoring, so they learn something is down when the phone rings. I wanted a monitor I fully understand. It should record real response times, not cry wolf, and be able to open tickets.",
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
      intro: "One command starts it: docker compose up. The database sits on its own network with no internet access.",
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
        text: "It takes two failed checks in a row to call something down, and two good ones to call it back up. The database allows only one open incident per service.",
      },
      {
        title: "Making sure nobody can misuse it",
        text: "By default it only checks addresses on an approved list. It always refuses internal and reserved ones, so nobody can use it to poke around a private network (SSRF).",
      },
    ],
    decisions: [
      {
        title: "Single host by design",
        text: "It runs on one server. That keeps it simple to set up and understand, but it can't spread across many machines.",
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
    text: "Our company website. Job openings come straight from the ERP, and CVs go back into Odoo HR.",
    stack: ["React", "Vite", "Odoo API"],
    href: "https://www.gkllc.mn",
  },
  {
    name: "Sakers Resources Mongolia",
    kind: "Corporate website",
    text: "A website in Mongolian and English for the group's coal mining company: projects, sustainability, procurement and jobs.",
    stack: ["Next.js", "Vercel"],
    href: "https://saker-resources.vercel.app/mn",
  },
  {
    name: "Manlai Trading",
    kind: "Client project",
    text: "For a client who imports used cars from Korea. You can search cars, see their inspection history, see prices in won and tögrög, and work out the import cost.",
    stack: ["Next.js", "Vercel"],
    href: "https://manlaitrading.com",
  },
];
