// Prints /resume to public/Dolgion_CV.pdf using the page's print stylesheet.
// 1) npm run build && npm start   2) in another terminal: npm run cv
// Needs a Chromium for Playwright once: npx playwright install chromium
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import path from "node:path";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "Dolgion_CV.pdf");

const browser = await chromium.launch();
const page = await browser.newPage();
const res = await page.goto(`${base}/resume`, { waitUntil: "networkidle" });
if (!res?.ok()) throw new Error(`GET /resume returned ${res?.status()}`);
await page.evaluate(() => document.fonts.ready);
await page.emulateMedia({ media: "print" });
await page.pdf({ path: out, format: "A4", preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
await browser.close();
console.log(`Wrote ${out}`);
