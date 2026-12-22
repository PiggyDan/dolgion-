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
  "/projects/travelweb", "/projects/odoo-migration", "/projects/infrascope", "/contact", "/resume", "/talent",
];
// Split a slow run across terminals: WIDTHS=1440,390 limits the page checks ("none" skips them), SCENES=0 skips the 3D ones.
const widths = process.env.WIDTHS === "none" ? [] : process.env.WIDTHS ? process.env.WIDTHS.split(",").map(Number) : [1440, 1280, 1024, 768, 390, 360];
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
    // a fade can still be running (software WebGL slows the page down): give it time, then recount
    if (check.hidden) {
      await page.waitForTimeout(6000);
      check.hidden = await page.evaluate(() => [...document.querySelectorAll("[data-reveal]")].filter((el) => el.getClientRects().length && Number(getComputedStyle(el).opacity) < 0.5).length);
    }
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
  if (process.env.SCENES === "0" || (process.env.SCENE_MATCH && !new RegExp(process.env.SCENE_MATCH).test(label))) return;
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
  await page.waitForTimeout(3000);
  if (await page.locator("canvas").count()) throw new Error("canvas on a phone: the hero should use the poster");
  if (!(await page.locator(".home-stage img.scene-poster").evaluate((i) => i.complete && i.naturalWidth > 0))) throw new Error("poster not shown");
  const cls = await page.evaluate(() => document.documentElement.className);
  if (cls.includes("scene-cinematic")) throw new Error("cinematic mode on a phone");
  const pos = await page.locator(".home-stage").evaluate((el) => getComputedStyle(el).position);
  if (pos !== "absolute") throw new Error(`stage position ${pos}, expected a hero band`);
  if (!(await page.locator(".world-still").first().isVisible())) throw new Error("stills hidden on phone");
  notes.push("home phone: poster in the hero band, stills for the later chapters, no three.js");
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
if (process.env.SCENES !== "0") notes.push("case studies: project scenes reached first frame");
await scene("nav", "/", desk, async (page) => {
  const labels = await page.locator("nav[aria-label=Main] a").allInnerTexts();
  const want = ["HOME", "ABOUT", "INFRASTRUCTURE", "SOFTWARE", "PROJECTS", "EXPERIENCE", "TALENT", "CONTACT"];
  if (labels.map((l) => l.trim().toUpperCase()).join() !== want.join()) throw new Error(`nav is ${labels.join(", ")}`);
  if (!(await page.locator(".header-cta").isVisible())) throw new Error("resume CTA hidden");
  await page.mouse.wheel(0, 3000);
  await page.waitForTimeout(500);
  if (!(await page.locator(".header").isVisible())) throw new Error("header not visible after scrolling");
});

// ------------------------------------------------------------------ Beyond Technology
const pressed = (loc) => loc.getAttribute("aria-pressed");
const showSel = async (page, sel) => {
  await page.locator(sel).first().evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForTimeout(900);
};
await scene("beyond desktop", "/talent", desk, async (page) => {
  await page.locator('.creative-slot[data-scene="exhibit"][data-ready]').waitFor({ timeout: 30000 });
  // index → chapter, focus moves to its heading
  await page.locator(".bx-index a", { hasText: "Travel" }).click();
  await page.waitForTimeout(1500);
  if (!page.url().endsWith("#travel")) throw new Error(`index link went to ${page.url()}`);
  if ((await page.evaluate(() => document.activeElement?.id)) !== "travel") throw new Error("focus not on the Travel chapter");
  // music: every instrument selectable, studio renders
  await showSel(page, "#music .bx-panel");
  for (const n of ["Piano", "Guitar", "Violin", "Harmonica", "The room"]) {
    const b = page.getByRole("button", { name: n, exact: true });
    await b.click();
    if ((await pressed(b)) !== "true") throw new Error(`${n} not pressed after click`);
  }
  if ((await page.locator("#music [aria-pressed=true]").count()) !== 1) throw new Error("more than one instrument selected");
  await page.locator('.creative-slot[data-scene="studio"][data-ready]').waitFor({ timeout: 30000 });
  // gallery: filter, viewer, keyboard, focus return
  await showSel(page, "#photography .bx-filter");
  await page.getByRole("button", { name: "Travel", exact: true }).click();
  if ((await page.locator(".bx-photo").count()) !== 2) throw new Error("Travel filter did not narrow the gallery");
  // every sample is credited on the page
  await page.getByRole("button", { name: "All", exact: true }).click();
  if ((await page.locator(".bx-photo").count()) !== (await page.locator(".bx-photo .sample-credit").count())) throw new Error("a sample photo has no credit");
  await page.getByRole("button", { name: "All", exact: true }).click();
  const n = await page.locator(".bx-photo").count();
  const first = page.locator(".bx-photo-btn").first();
  await first.click();
  const dlg = page.locator("dialog.bx-viewer");
  await dlg.waitFor();
  if (!(await dlg.getAttribute("aria-label"))?.includes(`1 of ${n}`)) throw new Error("viewer label wrong");
  await page.keyboard.press("ArrowRight");
  if (!(await dlg.getAttribute("aria-label"))?.includes(`2 of ${n}`)) throw new Error("ArrowRight did not advance");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  if (!(await dlg.getAttribute("aria-label"))?.includes(`${n} of ${n}`)) throw new Error("ArrowLeft did not wrap");
  await page.screenshot({ path: path.join(outDir, "beyond-viewer@1440.png") });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  if (await dlg.count()) throw new Error("Escape did not close the viewer");
  if (!(await first.evaluate((el) => el === document.activeElement))) throw new Error("focus did not return to the photo");
  // film: switching videos, nothing autoplays
  await showSel(page, "#film .bx-reel-list");
  const second = page.locator(".bx-reel-item").nth(1);
  await second.click();
  if ((await pressed(second)) !== "true") throw new Error("video switch failed");
  const playing = await page.evaluate(() => [...document.querySelectorAll("audio,video")].filter((m) => !m.paused || m.autoplay).length);
  if (playing) throw new Error(`${playing} media elements playing on their own`);
  // travel: choosing a place fills the card
  await showSel(page, "#travel .bx-panel");
  await page.getByRole("button", { name: /Ulaanbaatar/ }).click();
  if (!(await page.locator(".bx-dest-card").innerText()).includes("Ulaanbaatar, Mongolia")) throw new Error("destination card empty");
  await page.locator('.creative-slot[data-scene="globe"][data-ready]').waitFor({ timeout: 30000 });
  // drone: take off / land, rotate buttons, drag
  await showSel(page, "#drone .bx-panel");
  const fly = page.getByRole("button", { name: "Take off", exact: true });
  await fly.click();
  const land = page.getByRole("button", { name: "Land", exact: true });
  if ((await pressed(land)) !== "true") throw new Error("take off did not toggle");
  await page.getByRole("button", { name: "Turn the drone left" }).click();
  await page.getByRole("button", { name: "Reset the view" }).click();
  await page.locator('.creative-slot[data-scene="drone"][data-ready]').waitFor({ timeout: 30000 });
  const box = await page.locator('.creative-slot[data-scene="drone"]').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 160, box.y + box.height / 2 + 40, { steps: 8 });
  await page.mouse.up();
  await land.click();
  // every button has an accessible name
  const unnamed = await page.evaluate(() => [...document.querySelectorAll("button")].filter((b) => !(b.getAttribute("aria-label") || b.textContent || "").trim()).length);
  if (unnamed) throw new Error(`${unnamed} buttons without a name`);
  const canvases = await page.locator(".creative-slot canvas").count();
  if (canvases !== 4) throw new Error(`${canvases} creative canvases, expected 4`);
  notes.push("beyond desktop: index jump + focus, 5 instrument states, filter, viewer (keys, wrap, Esc, focus return), video switch, no autoplay, globe pick, drone controls + drag, 4 lazy canvases");
});
await scene("beyond phone", "/talent", phone, async (page) => {
  await page.locator('.creative-slot[data-scene="exhibit"][data-ready]').waitFor({ timeout: 30000 });
  await showSel(page, "#music .bx-panel");
  await page.getByRole("button", { name: "Guitar", exact: true }).tap();
  await showSel(page, "#photography .bx-photo-btn");
  await page.locator(".bx-photo-btn").first().tap();
  await page.locator("dialog.bx-viewer").waitFor();
  await page.getByRole("button", { name: "Close viewer" }).tap();
  notes.push("beyond phone: exhibit renders, instrument + viewer work by touch");
});
await scene("beyond reduced motion", "/talent", { ...desk, reducedMotion: "reduce" }, async (page) => {
  await page.locator('.creative-slot[data-scene="exhibit"][data-ready]').waitFor({ timeout: 30000 });
  const hidden = await page.evaluate(() => [...document.querySelectorAll("[data-reveal]")].filter((el) => getComputedStyle(el).opacity !== "1").length);
  if (hidden) throw new Error(`${hidden} elements hidden without scrolling`);
  await showSel(page, "#music .bx-panel");
  await page.getByRole("button", { name: "Violin", exact: true }).click();
  notes.push("beyond reduced motion: content visible, scenes render on demand");
});
await scene("beyond no WebGL", "/talent?tier=none", desk, async (page) => {
  await page.waitForTimeout(2000);
  if (await page.locator("canvas").count()) throw new Error("canvas rendered with tier=none");
  const ok = await page.locator('.creative-slot[data-scene="exhibit"] img.scene-poster').evaluate((i) => i.complete && i.naturalWidth > 0);
  if (!ok) throw new Error("exhibit poster not shown");
  await showSel(page, "#music .bx-panel");
  await page.getByRole("button", { name: "Piano", exact: true }).click();
  notes.push("beyond no-WebGL: posters, controls still work");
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
