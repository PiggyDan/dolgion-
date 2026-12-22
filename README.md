# Daniel Knight (Dolgion Oldokh): Portfolio

Next.js 15 (App Router) portfolio for an IT Infrastructure Engineer and Software Developer. Every page is statically
prerendered; there is no database, API route or secret. Deployed on Netlify with `@netlify/plugin-nextjs`.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (type-checks too)
npm start          # serve the build
```

## Where things live

| What | File |
| --- | --- |
| Profile, experience, education, skills, principles | `data/profile.ts` |
| Case studies (all 7) and other work | `data/projects.ts` |
| /infrastructure and /software sections | `data/disciplines.ts` |
| Pages | `app/**/page.tsx` (`/projects/[slug]` renders every case study) |
| Header (mobile menu) / footer | `components/SiteHeader.tsx`, `components/SiteFooter.tsx` |
| Shared UI (cards, figures, diagrams, status) | `components/ui.tsx`, `components/AreaList.tsx` |
| Design tokens and all styles | `app/globals.css` |
| SEO helpers, social cards | `lib/seo.ts`, `lib/og.tsx`, `app/sitemap.ts`, `app/robots.ts` |
| Old `/work/*` URLs | redirects in `next.config.ts` |
| 3D scenes | `components/three/*` (see below) |
| 3D placement on pages | `components/scene/HomeStage.tsx`, `components/scene/SceneSlot.tsx` |
| Scroll reveals and image transitions | `components/motion/ScrollFx.tsx` |

## 3D and motion

Three.js through React Three Fiber, GSAP ScrollTrigger for scroll. All geometry is procedural, so there
are no model or HDR downloads; reflections come from three's `RoomEnvironment`.

| Scene | Where | File |
| --- | --- | --- |
| The Lattice: tower → network topology → software layers (real screenshots on the panes) → tower | home (scroll-driven), /infrastructure, /software, enterprise IT case study | `components/three/Lattice.tsx` |
| Server rack | /projects/itcore | `components/three/Variants.tsx` (`Rack`) |
| Arch colonnade with a stack of lessons | /projects/steppeum-learn | `Variants.tsx` (`Arches`) |
| Turned-metal product on a plinth | /projects/andura | `Variants.tsx` (`Vessel`) |
| Terrain with a travelling route | /projects/travelweb | `Variants.tsx` (`Terrain`) |

How it stays fast and accessible:

- three.js is never in the initial bundle: `next/dynamic` with `ssr: false`, loaded on idle (home) or when a band nears
  the viewport (inner pages). Render loops pause off-screen and in hidden tabs.
- `components/three/quality.ts` picks a tier: **high** (shadows, DPR up to 2), **low** for phones and weak devices
  (no shadow maps, fewer segments, DPR ≤ 1.5), **none** without WebGL or with Save-Data (poster image only).
  `AdaptiveDpr` lowers resolution if frames run slow. Force a tier with `?tier=high|low|none`.
- Below 900 px the home page uses rendered stills of the scene and never downloads three.js. Building the scene blocked
  a mid-range phone for about two seconds.
- `prefers-reduced-motion`: no scroll-driven camera, no idle animation, no reveals; the scene renders once.
- The canvases are decorative (`aria-hidden`); every fact is in the HTML text.
- If the motion script never starts, a timer in `app/layout.tsx` un-hides all content after 4 s.

**Posters** (`public/images/scene/poster-*.jpg`) are real renders of the scenes, used as the first paint, the phone
stills and the no-WebGL fallback. Regenerate them after changing a scene:

```bash
npm run build && npm start   # terminal 1
npm run posters              # terminal 2, then restart npm start
```

`public/images/scene/tex-*.jpg` are 1024×640 crops of the real screenshots, used as textures on the software panes.

## Identity and claims

- Two genuine names, both always shown: **Daniel Knight** (English professional name) and **Dolgion Oldokh** (official
  Mongolian name). They come from `name` and `officialName` in `data/profile.ts`.
- Each project has a `brief` (problem, solution, business status). Keep the business status honest: no customers,
  sales or usage figures that don't exist.
- The current role's `scope` feeds the home and experience pages; its `bullets` feed the CV.

## Beyond Technology (/talent)

The creative side: music, photography, film, travel and drone. Everything you will want to
change is in **`data/creative.ts`**; the page rebuilds itself from it.

| To add | Put the file in | Then in `data/creative.ts` |
| --- | --- | --- |
| A recording | `public/media/audio/` (MP3) | add to `recordings`; the player appears on its own and never autoplays |
| A photo | `public/media/photos/` (JPG/WebP, ~2400px long edge) | replace a placeholder in `photos`: set `src`, real `width`/`height`, `alt`; delete `placeholder: true`. `camera`/`lens` show only if filled in |
| A video | `public/media/video/` (H.264 MP4) or a YouTube id | edit `videos`: `src` or `youtube`, optional `poster`, `role`, `year` |
| A place you visited | (nothing) | add to `destinations` with `lat`/`lng`, `kind: "visited"`; link `photoIds`/`videoIds`; add `routes` only for real trips |
| Drone work | `public/media/drone/` | replace a placeholder in `droneWork` |

Placeholders are drawn as dashed frames labelled "Placeholder". Never point one at someone else's work.

**Sample media.** Until real files exist, the recordings, gallery photos and drone footage are licensed
stand-ins from Wikimedia Commons (public domain or CC0), stored in `public/media/samples/`. Each entry has a
`sample` field, and the page shows a "Sample" tag with the author, licence and source link next to it, plus a
note that it is not Dolgion's work. To replace one: add your file, point `src` at it, delete `sample`.
When no samples are left, delete `public/media/samples/`.

3D: `components/three/creative/` (instruments, cameras, drone and globe are built in code, no
model downloads); page components: `components/beyond/`. The globe's land mask
(`public/images/beyond/earth-mask.png`, 4 KB) comes from Natural Earth (public domain) via
`scripts/earth-mask.mjs`. Posters for devices without WebGL: `ONLY=exhibit,studio,globe,drone npm run posters`.

## Resume PDF

`/resume` is the single source. Its print stylesheet produces the ATS-friendly PDF:

```bash
npx playwright install chromium   # once
npm run build && npm start        # terminal 1
npm run cv                        # terminal 2 → public/Dolgion_CV.pdf
```

Commit the regenerated PDF after any change to `data/profile.ts` or `app/resume/page.tsx`.

## QA

```bash
npm start                          # terminal 1
npm run qa -- ./qa-screens         # terminal 2
WIDTHS=1440,390 SCENES=0 npm run qa -- ./qa-a   # or split it: pages at some widths
WIDTHS=none npm run qa -- ./qa-b                 # and the 3D checks
```

Checks 15 routes at 1440/1280/1024/768/390/360 px: HTTP status, horizontal overflow, broken images, one `h1` per
page, missing `alt`, console errors, mobile menu (open, Escape, close on navigation), skip link, every internal
link, external link status, the PDF download, and content left hidden by a scroll reveal. 3D checks: the home
canvas in cinematic mode (desktop) and hero-band mode (phone), reduced motion, the no-WebGL poster fallback, all five
case-study scenes, and the navigation. WebGL runs through SwiftShader, so a full run takes 10+ minutes.

## Screenshots

`public/images/projects/*.jpg` are real captures of the live public sites (1440×900, and 390 px at 2× for phones),
taken with Playwright. Re-capture rather than edit them. Never add screenshots of internal systems; crop IPs,
hostnames, emails and customer data from anything else.

## Content rules

No invented metrics, customers, revenue, uptime, dates, degrees or certifications. Project status must match
reality: ITCore is an internal pilot; ANDURA is a catalogue with checkout closed; Steppeum Learn payments are
not claimed as verified; the Odoo migration has not cut over. The footer line "Powered by Daniel Knight" stays.
