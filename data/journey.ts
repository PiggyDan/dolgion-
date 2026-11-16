// The seven platforms of the 3D ascent. Every line is drawn from profile.ts:
// no invented roles, dates, metrics or achievements.

export type StageLink = { href: string; label: string; external?: boolean };
export type Stage = {
  id: string;
  /** Short label used on the 3D platform, the rail and the tooltip. */
  short: string;
  title: string;
  period: string;
  context: string;
  text: string;
  tech: string[];
  links: StageLink[];
};

const en: Stage[] = [
  {
    id: "support",
    short: "IT Support",
    title: "IT Support & Technical Operations",
    period: "2022 – Mar 2026",
    context: "Bayan-Airag Exploration · Ayenix · KFC / Tavan Bogd Foods",
    text:
      "It started at a remote mining exploration site, supporting users, endpoints and the network with no one to escalate to. Then bringing 100+ computers onto a new server at Ayenix, and keeping POS terminals, self-service kiosks and branch servers running across a KFC restaurant network, where downtime happens in front of customers.",
    tech: ["Windows endpoints", "r_keeper POS", "Macromatix", "Self-service kiosks", "Microsoft 365", "NVR / CCTV"],
    links: [{ href: "#experience", label: "See every role" }],
  },
  {
    id: "systems",
    short: "Systems",
    title: "Systems Engineering",
    period: "Apr 2026 – present",
    context: "System Engineer & IT Manager · Govikhangai Khudulmur LLC",
    text:
      "Responsible for the systems a group of about 11 related companies runs on: Windows Server and Ubuntu Linux, including the ERP servers. I troubleshoot by layer, from what the user sees down through application, database, operating system, network and firewall, and a problem isn't closed until I know why it happened.",
    tech: ["Windows Server", "Ubuntu Linux", "PostgreSQL", "nginx", "Odoo 13 / 19", "Microsoft 365"],
    links: [{ href: "/work/enterprise-infrastructure", label: "Infrastructure case study" }],
  },
  {
    id: "network",
    short: "Networking",
    title: "Infrastructure & Networking",
    period: "Apr 2026 – present",
    context: "Edge, remote access, Wi-Fi, telephony and CCTV across sites",
    text:
      "A Check Point security gateway with firewall policy, NAT and routing, plus Remote Access VPN for staff who reach internal systems from outside the office. Grandstream GWN Wi-Fi and switches managed through GWN.Cloud, IP telephony, and NVR camera systems across sites.",
    tech: ["Check Point", "Remote Access VPN", "NAT & routing", "TCP/IP · DNS · DHCP", "Grandstream GWN.Cloud", "Nmap · Wireshark"],
    links: [{ href: "/work/enterprise-infrastructure", label: "Infrastructure case study" }],
  },
  {
    id: "servers",
    short: "Servers",
    title: "Virtualization, Servers & Security",
    period: "Apr 2026 – present",
    context: "Dell PowerEdge R740 / R750 · VMware ESXi",
    text:
      "Dell PowerEdge hosts running VMware ESXi: replacing failed SSDs and HDDs, reinstalling operating systems and watching host health, while keeping downtime for the companies as short as possible. New systems such as the Odoo 19 migration run on separate test servers, never on what the business depends on.",
    tech: ["Dell PowerEdge R740 / R750", "VMware ESXi", "Windows Server VMs", "Ubuntu VMs", "nginx · UFW · TLS", "Disk replacement & OS rebuilds"],
    links: [{ href: "/work/enterprise-infrastructure", label: "Infrastructure case study" }],
  },
  {
    id: "devops",
    short: "DevOps",
    title: "DevOps & Automation",
    period: "Oct 2026 – present",
    context: "InfraScope · open source · sole author",
    text:
      "InfraScope is my open-source monitor: scheduled HTTP(S) checks stored in PostgreSQL, incidents opened after two failures and resolved after two successes, and SSRF protection by default. It starts with one docker compose up, and CI runs 141 pytest tests, the frontend build and a full Compose end-to-end check.",
    tech: ["Python 3.12", "FastAPI", "PostgreSQL 16", "Docker Compose", "GitHub Actions", "PowerShell", "Bash"],
    links: [
      { href: "/work/infrascope", label: "InfraScope case study" },
      { href: "https://github.com/PiggyDan/infrascope", label: "GitHub", external: true },
    ],
  },
  {
    id: "itcore",
    short: "ITCore",
    title: "SaaS Product Development: ITCore",
    period: "2026 – present",
    context: "Founder and sole engineer · live at itcore.dev, early stage",
    text:
      "A multi-company help desk and Windows device inventory that I designed, built and run myself. Tickets, chat and announcements, PC health from a Go agent that reports but never executes, and invoices in three currencies. 90+ releases in the first four weeks, with the security-critical paths covered by integration tests.",
    tech: ["TypeScript", "React", "Cloudflare Workers", "Neon PostgreSQL", "Cloudflare R2", "Electron", "Go"],
    links: [
      { href: "/work/itcore", label: "ITCore case study" },
      { href: "https://itcore.dev", label: "itcore.dev", external: true },
    ],
  },
  {
    id: "next",
    short: "Next",
    title: "Engineering Projects & Future Direction",
    period: "In progress",
    context: "Odoo 13 → 19 migration · client and company sites",
    text:
      "In progress now: moving the group's customised ERP from Odoo 13 to Odoo 19 Community beside production, after auditing 375 module manifests. Alongside it, company and client sites such as gkllc.mn and Manlai Trading. Next, I'm looking for systems, infrastructure, IT operations or DevOps-adjacent roles with an international team, remote or with relocation.",
    tech: ["Odoo 19 Community", "Python", "OWL", "PostgreSQL 16", "Ubuntu 24.04", "Next.js"],
    links: [
      { href: "/work/odoo-13-to-19-migration", label: "Odoo migration case study" },
      { href: "#contact", label: "Get in touch" },
    ],
  },
];

const mnText: Pick<Stage, "short" | "title" | "period" | "context" | "text">[] = [
  {
    short: "IT дэмжлэг",
    title: "IT дэмжлэг ба техникийн ажиллагаа",
    period: "2022 – 2026.03",
    context: "Bayan-Airag Exploration · Ayenix · KFC / Tavan Bogd Foods",
    text:
      "Алслагдсан уурхайн хайгуулын талбай дээр, асуудлаа дамжуулах хүнгүй нөхцөлд хэрэглэгч, төхөөрөмж, сүлжээг дэмжиж эхэлсэн. Дараа нь Ayenix-д 100 гаруй компьютерийг шинэ сервер дээр холбож, KFC-ийн ресторанны сүлжээнд POS терминал, өөрөө үйлчлэх киоск, салбарын серверүүдийг ажиллагаатай байлгасан. Тэнд зогсолт бүр үйлчлүүлэгчийн нүдэн дээр болдог.",
  },
  {
    short: "Систем",
    title: "Системийн инженерчлэл",
    period: "2026.04 – одоо",
    context: "Системийн инженер, IT менежер · Govikhangai Khudulmur LLC",
    text:
      "Ойролцоогоор 11 холбоотой компанийн ажилладаг системүүдийг хариуцдаг: ERP серверүүдийг оролцуулаад Windows Server, Ubuntu Linux. Асуудлыг давхаргаар нь хайдаг: хэрэглэгчийн харж буй зүйлээс эхлээд программ, мэдээллийн сан, үйлдлийн систем, сүлжээ, галт хана хүртэл. Яагаад болсныг ойлгох хүртэл асуудал хаагдахгүй.",
  },
  {
    short: "Сүлжээ",
    title: "Дэд бүтэц ба сүлжээ",
    period: "2026.04 – одоо",
    context: "Edge, алсын хандалт, Wi-Fi, IP утас, CCTV",
    text:
      "Check Point хамгаалалтын gateway, галт хананы бодлого, NAT, routing, мөн оффисын гаднаас дотоод системд холбогддог ажилтнуудад зориулсан Remote Access VPN. GWN.Cloud-аар удирддаг Grandstream GWN Wi-Fi ба свитчүүд, IP утас, олон байршлын NVR камерын систем.",
  },
  {
    short: "Сервер",
    title: "Виртуалчлал, сервер ба аюулгүй байдал",
    period: "2026.04 – одоо",
    context: "Dell PowerEdge R740 / R750 · VMware ESXi",
    text:
      "VMware ESXi ажиллуулдаг Dell PowerEdge серверүүд: эвдэрсэн SSD, HDD солих, үйлдлийн систем дахин суулгах, хостын төлөвийг хянах, компаниудын зогсолтыг аль болох богино байлгах. Odoo 19 шилжилт зэрэг шинэ системийг бизнесийн хамаардаг серверүүд дээр биш, тусдаа туршилтын сервер дээр ажиллуулдаг.",
  },
  {
    short: "DevOps",
    title: "DevOps ба автоматжуулалт",
    period: "2026.10 – одоо",
    context: "InfraScope · нээлттэй эх · ганц зохиогч",
    text:
      "InfraScope бол миний нээлттэй эхийн мониторинг: HTTP(S) шалгалтыг хуваарийн дагуу хийж PostgreSQL-д хадгална, хоёр удаа алдаа гарвал инцидент нээж, хоёр удаа амжилттай болвол хаадаг, SSRF хамгаалалт анхнаасаа идэвхтэй. Нэг docker compose up командаар асдаг бөгөөд CI нь 141 pytest тест, frontend build, Compose end-to-end шалгалтыг бүтэн ажиллуулдаг.",
  },
  {
    short: "ITCore",
    title: "SaaS бүтээгдэхүүн: ITCore",
    period: "2026 – одоо",
    context: "Үүсгэн байгуулагч, ганц инженер · itcore.dev, эхний шат",
    text:
      "Миний өөрөө зохиож, бүтээж, ажиллуулдаг олон компанийн help desk ба Windows төхөөрөмжийн бүртгэл. Тикет, чат, мэдэгдэл, зөвхөн тайлагнадаг (команд гүйцэтгэдэггүй) Go агентаас ирэх PC-ийн төлөв, гурван валютаар нэхэмжлэх. Эхний дөрвөн долоо хоногт 90+ хувилбар гаргасан бөгөөд аюулгүй байдлын гол замуудыг интеграцийн тестээр хамруулсан.",
  },
  {
    short: "Цаашид",
    title: "Инженерийн төслүүд ба цаашдын чиглэл",
    period: "Явагдаж байна",
    context: "Odoo 13 → 19 шилжилт · компани ба захиалгат сайтууд",
    text:
      "Одоо: группийн өөрчлөн тохируулсан ERP-г Odoo 13-аас Odoo 19 Community руу production-оос тусад нь шилжүүлж байна. Өмнө нь 375 модулийн manifest аудит хийсэн. Үүний зэрэгцээ gkllc.mn, Manlai Trading зэрэг компани, захиалгат сайтууд. Дараагийн алхам: олон улсын багт систем, дэд бүтэц, IT ажиллагаа эсвэл DevOps чиглэлийн ажил, алсаас эсвэл нүүн суурьшиж.",
  },
];

const mnLinks: Record<string, string> = {
  "See every role": "Бүх ажлыг үзэх",
  "Infrastructure case study": "Дэд бүтцийн кейс (англиар)",
  "InfraScope case study": "InfraScope кейс (англиар)",
  "ITCore case study": "ITCore кейс (англиар)",
  "Odoo migration case study": "Odoo шилжилтийн кейс (англиар)",
  "Get in touch": "Холбогдох",
};

const mn: Stage[] = en.map((s, i) => ({
  ...s,
  ...mnText[i],
  links: s.links.map((l) => ({ ...l, label: mnLinks[l.label] ?? l.label })),
}));

export const stages = { en, mn };
export const STAGE_COUNT = en.length;
