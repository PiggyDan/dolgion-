# Dolgion Oldokh: Portfolio

Next.js (App Router) portfolio for systems, infrastructure and IT operations roles. Every page is statically prerendered.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Where things live

| What | File |
| --- | --- |
| All content (hero, case studies, experience, skills, about) | `data/profile.ts` (Mongolian: `data/profile.mn.ts`) |
| The seven career platforms (EN + MN) | `data/journey.ts` |
| Home page: hero, platform cards, sections, nav | `components/home/` · styles in `app/home.css` |
| 3D world (React Three Fiber) | `components/three/`: scene + camera in `World.tsx`, objects in `Sculptures.tsx`, positions in `layout.ts` |
| Case study pages (`/work/<slug>`) | `app/work/[slug]/page.tsx` |
| Header / footer | `components/SiteChrome.tsx` |
| Styles and design tokens | `app/globals.css` |
| Social preview images | `app/opengraph-image.tsx`, `app/work/[slug]/opengraph-image.tsx` |

## How the 3D home page works

- All text is real HTML rendered at build time. The WebGL world is fixed behind it and loads afterwards in its
  own chunk (`next/dynamic`, no SSR). Without WebGL or JavaScript, every word is still on the page.
- One screen, no page scroll. Wheel, swipe or arrow keys step the camera: overview → platforms 1–7 → summit.
  Clicking a platform (or its label, the side rail, keys `1`–`7`) flies straight to it; `Esc` returns to the
  overview. Drag to look around.
- Work, Experience, Skills, About and Contact open as panels over the world (`/?p=skills` links straight to
  one), and the camera moves to a matching platform. Without JavaScript the page falls back to one long scroll.
- Quality tiers: desktop gets reflections, shadows, ambient occlusion and depth of field; phones and weak
  GPUs get a lighter tier, and a frame-rate monitor drops to it automatically. `prefers-reduced-motion` turns camera flights into instant cuts.
- `three` is pinned to `~0.182` because later releases log deprecation warnings from React Three Fiber.

## Adding screenshots to a case study

Put a sanitised PNG in `public/images/` using the file name already listed in that case study's
`screenshots` array (e.g. `images/odoo13.png`, `images/itcore-tickets.png`). Files that don't exist
are skipped at build time, so nothing broken is ever shown.

Before adding a screenshot, crop or blur: IP addresses, hostnames, URLs of internal systems,
usernames, emails, customer names, credentials and anything showing real network topology.

## Content rules

No invented metrics, dates, certifications or endorsements. The Odoo migration is in progress:
never describe it as completed or as live in production.
