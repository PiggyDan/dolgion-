// Rasterises Natural Earth land polygons (public domain) into a small equirectangular mask
// for the travel globe: public/images/beyond/earth-mask.png, white land on black.
//
// Usage: download ne_110m_land.geojson from https://github.com/nvkelso/natural-earth-vector
//        node scripts/earth-mask.mjs path/to/ne_110m_land.geojson

import { chromium } from "playwright";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const src = process.argv[2];
if (!src) throw new Error("pass the path to ne_110m_land.geojson");
const geo = JSON.parse(await readFile(src, "utf8"));
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public/images/beyond/earth-mask.png");
const W = 720;
const H = 360;

const browser = await chromium.launch();
const page = await browser.newPage();
const dataUrl = await page.evaluate(
  ({ geo, W, H }) => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#fff";
    const ring = (pts) => {
      pts.forEach(([lng, lat], i) => {
        const x = ((lng + 180) / 360) * W;
        const y = ((90 - lat) / 180) * H;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
    };
    for (const f of geo.features) {
      const g = f.geometry;
      const polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
      for (const poly of polys) {
        ctx.beginPath();
        poly.forEach(ring);
        ctx.fill("evenodd");
      }
    }
    return c.toDataURL("image/png");
  },
  { geo, W, H },
);
await writeFile(OUT, Buffer.from(dataUrl.split(",")[1], "base64"));
await browser.close();
console.log("wrote", OUT);
