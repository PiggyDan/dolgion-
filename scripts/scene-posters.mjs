// Renders a still of every 3D scene into public/images/scene/poster-*.jpg.
// Posters are what visitors without WebGL see, the first paint before three.js loads,
// and the "stills" used in the phone layout of the home page. They are real renders of
// the same scenes, not illustrations.
//
// Usage: npm run build && npm start   (in one terminal)
//        npm run posters              (in another; BASE_URL defaults to http://localhost:3000)
// Restart `npm start` afterwards so the new files are served.

import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public/images/scene");

// Show only the scene being captured.
const ISOLATE = `
  body * { visibility: hidden !important; }
  .scene-slot, .scene-slot *, .home-stage, .home-stage * { visibility: visible !important; }
  .scene-slot::after, .home-stage::after { display: none !important; }
  .scene-poster { display: none !important; }
`;

const jobs = [
  { file: "poster-home-wide.jpg", url: "/", selector: ".home-stage", viewport: { width: 1440, height: 900 }, full: true },
  { file: "poster-home.jpg", url: "/", selector: ".home-stage", viewport: { width: 860, height: 1000 } },
  { file: "poster-topology.jpg", url: "/infrastructure", selector: ".scene-slot" },
  { file: "poster-layers.jpg", url: "/software", selector: ".scene-slot" },
  { file: "poster-itcore.jpg", url: "/projects/itcore", selector: ".scene-slot" },
  { file: "poster-steppeum.jpg", url: "/projects/steppeum-learn", selector: ".scene-slot" },
  { file: "poster-andura.jpg", url: "/projects/andura", selector: ".scene-slot" },
  { file: "poster-travelweb.jpg", url: "/projects/travelweb", selector: ".scene-slot" },
  // Beyond Technology
  { file: "poster-exhibit.jpg", url: "/talent", selector: '.scene-slot[data-scene="exhibit"]' },
  { file: "poster-studio.jpg", url: "/talent", selector: '.scene-slot[data-scene="studio"]' },
  { file: "poster-globe.jpg", url: "/talent", selector: '.scene-slot[data-scene="globe"]' },
  { file: "poster-drone.jpg", url: "/talent", selector: '.scene-slot[data-scene="drone"]' },
];
const only = process.env.ONLY?.split(",");

const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const job of jobs.filter((j) => !only || only.some((o) => j.file.includes(o)))) {
  const page = await browser.newPage({ viewport: job.viewport ?? { width: 1440, height: 900 } });
  await page.goto(`${BASE}${job.url}?poster&tier=high`, { waitUntil: "networkidle" });
  const el = page.locator(job.selector).first();
  await el.scrollIntoViewIfNeeded();
  await page.locator(`${job.selector}[data-ready]`).first().waitFor({ timeout: 60000 });
  await page.addStyleTag({ content: ISOLATE });
  await page.waitForTimeout(3500); // textures, damping
  const file = path.join(OUT, job.file);
  if (job.full) await page.screenshot({ path: file, type: "jpeg", quality: 80 });
  else await el.screenshot({ path: file, type: "jpeg", quality: 80 });
  console.log("wrote", job.file);
  await page.close();
}
await browser.close();
