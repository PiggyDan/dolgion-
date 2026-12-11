// Visual + functional QA against a running server.
// Usage: node scripts/qa.mjs <screenshot-dir>   (BASE_URL defaults to http://localhost:3000)
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const outDir = process.argv[2] ?? "qa-screens";
fs.mkdirSync(outDir, { recursive: true });

const routes = [
  "/", "/about", "/experience", "/infrastructure", "/software", "/projects",
  "/projects/itcore", "/projects/enterprise-it-operations", "/projects/steppeum-learn", "/projects/andura",
  "/projects/travelweb", "/projects/odoo-migration", "/projects/infrascope", "/contact", "/resume",
];
const widths = [1440, 1280, 1024, 768, 390, 360];
const problems = [];
const links = new Set();
// SwiftShader gives headless Chromium a software WebGL implementation, so the 3D runs here too.
const GL_ARGS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
const browser = await chromium.launch({ args: GL_ARGS });

for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 500 ? 800 : 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  for (const r of routes) {
    errors.length = 0;
    const res = await page.goto(base + r, { waitUntil: "networkidle" });
    if (!res?.ok()) problems.push(`${w}px ${r}: HTTP ${res?.status()}`);
    // scroll through so lazy images load
    await page.evaluate(async () => {
      // instant: the site uses smooth scrolling, which would make these jumps lag behind
      for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { window.scrollTo({ top: y, behavior: "instant" }); await new Promise((r) => setTimeout(r, 120)); }
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 1200));
      // only images that are actually displayed; hidden lazy images never load
      const shown = [...document.images].filter((i) => i.getClientRects().length > 0);
      await Promise.race([
        Promise.all(shown.map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; })))),
        new Promise((r) => setTimeout(r, 8000)),
      ]);
      window.scrollTo({ top: 0, behavior: "instant" });
    });
    await page.waitForLoadState("networkidle");
    const check = await page.evaluate(() => {
      const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      const wide = [...document.querySelectorAll("body *")]
        .filter((el) => el.getBoundingClientRect().right > document.documentElement.clientWidth + 1 && getComputedStyle(el).position !== "fixed")
        .slice(0, 3).map((el) => el.tagName + "." + el.className);
      const broken = [...document.images].filter((i) => i.getClientRects().length > 0 && i.complete && i.naturalWidth === 0).map((i) => i.src);
      const h1 = document.querySelectorAll("h1").length;
      const noAlt = [...document.images].filter((i) => !i.hasAttribute("alt")).length;
      // content that a scroll reveal never showed
      const hidden = [...document.querySelectorAll("[data-reveal]")].filter((el) => Number(getComputedStyle(el).opacity) < 0.5).length;
      const hrefs = [...document.querySelectorAll("a[href]")].map((a) => a.href);
      return { overflow, wide, broken, h1, noAlt, hrefs, hidden };
    });
    if (check.overflow > 0) problems.push(`${w}px ${r}: horizontal overflow ${check.overflow}px ${check.wide.join(", ")}`);
    if (check.broken.length) problems.push(`${w}px ${r}: broken images ${check.broken.join(", ")}`);
    if (check.h1 !== 1) problems.push(`${w}px ${r}: ${check.h1} h1 elements`);
    if (check.noAlt) problems.push(`${w}px ${r}: ${check.noAlt} images without alt`);
    if (check.hidden) problems.push(`${w}px ${r}: ${check.hidden} [data-reveal] elements still hidden after scrolling`);
    if (errors.length) problems.push(`${w}px ${r}: console errors: ${errors.join(" | ")}`);
    check.hrefs.forEach((h) => links.add(h));
    const name = (r === "/" ? "home" : r.slice(1).replaceAll("/", "_")) + `@${w}.png`;
    if ([1440, 390].includes(w) || r === "/") await page.screenshot({ path: path.join(outDir, name), fullPage: true });
  }
  // mobile menu
  if (w <= 768) {
    await page.goto(base + "/", { waitUntil: "networkidle" });
    const btn = page.getByRole("button", { name: "Open menu" });
    if (!(await btn.isVisible())) problems.push(`${w}px: menu button not visible`);
    else {
      await btn.click();
      const menu = page.locator("#mobile-menu");
      const box = await menu.boundingBox();
      if (!box || box.height < 300) problems.push(`${w}px: menu did not open (height ${box?.height})`);
      if (w === 390) await page.screenshot({ path: path.join(outDir, `menu-open@${w}.png`) });
      await page.keyboard.press("Escape");
      if (await menu.isVisible()) problems.push(`${w}px: Escape did not close menu`);
      await btn.click();
      await menu.getByRole("link", { name: "Infrastructure" }).click();
      await page.waitForURL("**/infrastructure");
      if (await menu.isVisible()) problems.push(`${w}px: menu stayed open after navigation`);
    }
  }
  await ctx.close();
}

// ------------------------------------------------------------------ 3D
const notes = [];
async function scene(label, url, opts, fn) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base + url, { waitUntil: "networkidle" });
  try {
    await fn(page);
  } catch (e) {
    problems.push(`3D ${label}: ${e.message.split("\n")[0]}`);
  }
  if (errors.length) problems.push(`3D ${label}: console errors: ${errors.join(" | ")}`);
  await ctx.close();
}
const desk = { viewport: { width: 1440, height: 900 } };
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };

await scene("home desktop", "/", desk, async (page) => {
  await page.locator(".home-stage[data-ready]").waitFor({ timeout: 30000 });
  if ((await page.locator(".home-stage canvas").count()) !== 1) throw new Error("no canvas");
  const cls = await page.evaluate(() => document.documentElement.className);
  if (!cls.includes("scene-cinematic")) throw new Error("not in cinematic mode at 1440px");
  if (await page.locator(".world-still").first().isVisible()) throw new Error("static stills shown in cinematic mode");
  for (let i = 0; i < 40; i++) { await page.mouse.wheel(0, 250); await page.waitForTimeout(40); }
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(outDir, "3d-home-scrolled@1440.png") });
  notes.push("home desktop: canvas ready, cinematic mode, scroll story ran");
});
await scene("home phone", "/", phone, async (page) => {
  await page.locator(".home-stage[data-ready]").waitFor({ timeout: 30000 });
  const cls = await page.evaluate(() => document.documentElement.className);
  if (cls.includes("scene-cinematic")) throw new Error("cinematic mode on a phone");
  const pos = await page.locator(".home-stage").evaluate((el) => getComputedStyle(el).position);
  if (pos !== "absolute") throw new Error(`stage position ${pos}, expected a hero band`);
  if (!(await page.locator(".world-still").first().isVisible())) throw new Error("stills hidden on phone");
  notes.push("home phone: hero-band canvas, stills for the later chapters");
});
await scene("reduced motion", "/", { ...desk, reducedMotion: "reduce" }, async (page) => {
  await page.locator(".home-stage[data-ready]").waitFor({ timeout: 30000 });
  const cls = await page.evaluate(() => document.documentElement.className);
  if (cls.includes("scene-cinematic")) throw new Error("scroll-driven 3D active under reduced motion");
  const hidden = await page.evaluate(() => [...document.querySelectorAll("[data-reveal]")].filter((el) => getComputedStyle(el).opacity !== "1").length);
  if (hidden) throw new Error(`${hidden} elements hidden without scrolling`);
  notes.push("reduced motion: static scene, no scroll story, all content visible");
});
await scene("no WebGL fallback", "/?tier=none", desk, async (page) => {
  await page.waitForTimeout(2500);
  if (await page.locator("canvas").count()) throw new Error("canvas rendered with tier=none");
  const ok = await page.locator(".home-stage img.scene-poster").evaluate((i) => i.complete && i.naturalWidth > 0);
  if (!ok) throw new Error("poster not shown");
  notes.push("no-WebGL: poster image, no canvas");
});
for (const slug of ["itcore", "steppeum-learn", "andura", "travelweb", "enterprise-it-operations"]) {
  await scene(`case ${slug}`, `/projects/${slug}`, desk, async (page) => {
    await page.locator(".scene-slot").scrollIntoViewIfNeeded();
    await page.locator(".scene-slot[data-ready]").waitFor({ timeout: 30000 });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(outDir, `3d-${slug}@1440.png`) });
  });
}
notes.push("case studies: 5 project scenes reached first frame");
await scene("nav", "/", desk, async (page) => {
  const labels = await page.locator("nav[aria-label=Main] a").allInnerTexts();
  const want = ["HOME", "ABOUT", "INFRASTRUCTURE", "SOFTWARE", "PROJECTS", "EXPERIENCE", "CONTACT"];
  if (labels.map((l) => l.trim().toUpperCase()).join() !== want.join()) throw new Error(`nav is ${labels.join(", ")}`);
  if (!(await page.locator(".header-cta").isVisible())) throw new Error("resume CTA hidden");
  await page.mouse.wheel(0, 3000);
  await page.waitForTimeout(500);
  if (!(await page.locator(".header").isVisible())) throw new Error("header not visible after scrolling");
});

// keyboard: first Tab reaches the skip link
{
  const page = await browser.newPage();
  await page.goto(base + "/");
  await page.keyboard.press("Tab");
  const focused = await page.evaluate(() => document.activeElement?.textContent);
  if (!focused?.includes("Skip to content")) problems.push(`first Tab focused "${focused}", expected skip link`);
  await page.close();
}

// links
const internal = [...links].filter((h) => h.startsWith(base)).map((h) => h.split("#")[0]);
const external = [...links].filter((h) => h.startsWith("http") && !h.startsWith(base));
const req = await chromium.launch().then((b) => b.newContext()).then((c) => c.request);
for (const u of [...new Set(internal)]) {
  const r = await req.get(u, { maxRedirects: 5 });
  if (!r.ok()) problems.push(`internal link ${u}: ${r.status()}`);
}
const extResults = [];
for (const u of [...new Set(external)]) {
  try {
    const r = await req.get(u, { maxRedirects: 5, timeout: 20000 });
    extResults.push(`${r.status()} ${u}`);
  } catch (e) {
    extResults.push(`ERR ${u}: ${e.message.split("\n")[0]}`);
  }
}
// resume download
const pdf = await req.get(base + "/Dolgion_CV.pdf");
if (!pdf.ok() || !(pdf.headers()["content-type"] ?? "").includes("pdf")) problems.push(`CV PDF: ${pdf.status()} ${pdf.headers()["content-type"]}`);

console.log(`Checked ${routes.length} routes x ${widths.length} widths, ${new Set(internal).size} internal links`);
console.log("External links:\n  " + extResults.join("\n  "));
console.log("3D checks:\n  " + notes.join("\n  "));
console.log(problems.length ? "PROBLEMS:\n  " + problems.join("\n  ") : "No problems found.");
await browser.close();
process.exit(problems.length ? 1 : 0);
