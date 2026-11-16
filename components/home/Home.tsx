"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Download, Home as HomeIcon, Menu, Pause, Play, X } from "lucide-react";
import { profile } from "@/data/profile";
import { STAGE_COUNT } from "@/data/journey";
import { ACCENTS } from "@/components/three/accents";
import { journey, onHoverChange } from "@/components/three/store";
import { LangContext, dataFor, type Lang } from "./i18n";
import { About, Contact, Dot, Experience, SiteFooter, Skills, Work } from "./Sections";

// three.js and the scene load after the page is interactive, in their own chunk.
const World = dynamic(() => import("@/components/three/World"), { ssr: false });

// One screen, no page scroll. Stops: 0 overview, 1..7 platforms, 8 summit.
// Sections open as panels over the world, and the camera flies to a stop that suits each one.
const SUMMIT = STAGE_COUNT + 1;
type PanelId = "work" | "experience" | "skills" | "about" | "contact";
const PANELS: { id: PanelId; stop: number; C: ComponentType }[] = [
  { id: "work", stop: 6, C: Work },
  { id: "experience", stop: SUMMIT, C: Experience },
  { id: "skills", stop: 4, C: Skills },
  { id: "about", stop: 1, C: About },
  { id: "contact", stop: 7, C: Contact },
];
const isPanel = (x: string | null): x is PanelId => !!x && PANELS.some((p) => p.id === x);
const pad = (n: number) => String(n).padStart(2, "0");

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function Home() {
  const [lang, setLang] = useState<Lang>("en");
  const D = dataFor(lang);
  const T = D.t;

  const [gl, setGl] = useState<"pending" | "yes" | "no">("pending");
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const [panel, setPanel] = useState<PanelId | null>(null);
  const [touring, setTouring] = useState(false);
  const [menu, setMenu] = useState(false);
  const [hovered, setHoveredState] = useState(-1);
  // `inert` is only applied once JavaScript runs, so the no-JS page stays fully usable
  const [mounted, setMounted] = useState(false);

  const reduced = useRef(false);
  const target = useRef(0); // the stop the camera is travelling to
  const sheetRefs = useRef<Partial<Record<PanelId, HTMLDivElement | null>>>({});
  const stepRef = useRef(step);
  stepRef.current = step;
  const panelRef = useRef(panel);
  panelRef.current = panel;

  /* ----- language: ?lang=, saved choice, else the browser language ----- */
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("lang");
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("lang");
    } catch {}
    const l = q === "mn" || q === "en" ? q : saved === "mn" || saved === "en" ? saved : navigator.language.toLowerCase().startsWith("mn") ? "mn" : "en";
    setLang(l);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const toggleLang = () => {
    const l: Lang = lang === "en" ? "mn" : "en";
    setLang(l);
    try {
      localStorage.setItem("lang", l);
      const url = new URL(window.location.href);
      url.searchParams.delete("lang");
      window.history.replaceState(null, "", url);
    } catch {}
  };

  /* ----- one-screen mode: the head script adds `js` to <html>, but hydration can wipe it ----- */
  useLayoutEffect(() => {
    const html = document.documentElement;
    const ensure = () => { if (!html.classList.contains("js")) html.classList.add("js"); };
    ensure();
    const mo = new MutationObserver(ensure);
    mo.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);

  /* ----- environment ----- */
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => {
      reduced.current = mq.matches;
      journey.reduced = mq.matches;
    };
    set();
    mq.addEventListener("change", set);
    setGl(hasWebGL() ? "yes" : "no");
    setMounted(true);
    return () => mq.removeEventListener("change", set);
  }, []);
  useEffect(() => onHoverChange(() => setHoveredState(journey.hovered)), []);

  /* ----- the camera's progress glides toward the target stop ----- */
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const t = target.current;
      const p = journey.progress;
      journey.progress = reduced.current || Math.abs(t - p) < 0.0005 ? t : p + (t - p) * (1 - Math.exp(-dt * 2.6));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  useEffect(() => {
    target.current = panel ? PANELS.find((p) => p.id === panel)!.stop : step;
    journey.panel = !!panel;
  }, [step, panel]);

  /* ----- navigation ----- */
  const setUrl = (p: PanelId | null) => {
    try {
      const url = new URL(window.location.href);
      if (p) url.searchParams.set("p", p);
      else url.searchParams.delete("p");
      url.hash = "";
      window.history.replaceState(null, "", url);
    } catch {}
  };
  const goTo = useCallback((k: number) => {
    setStep(Math.max(0, Math.min(SUMMIT, k)));
    if (panelRef.current) {
      setPanel(null);
      setUrl(null);
    }
    journey.look.yaw = 0;
    journey.look.pitch = 0;
  }, []);
  const open = useCallback((p: PanelId | null) => {
    setPanel(p);
    setUrl(p);
    setMenu(false);
    setTouring(false);
  }, []);
  useEffect(() => {
    journey.goTo = goTo;
  }, [goTo]);

  // deep links: /?p=skills (also the old site's links) and #skills
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("p");
    const h = window.location.hash.slice(1);
    const p = isPanel(q) ? q : isPanel(h) ? h : null;
    if (p) {
      setPanel(p);
      setUrl(p);
    }
  }, []);

  // move focus into a panel when it opens, so keyboard and screen-reader users land in it
  useEffect(() => {
    if (panel) sheetRefs.current[panel]?.focus({ preventScroll: true });
  }, [panel]);

  /* ----- wheel, swipe and keys step between stops ----- */
  useEffect(() => {
    let acc = 0;
    let lock = 0;
    // inside a panel, the menu, or a card too tall for a small screen, the gesture scrolls that box instead
    const inSheet = (t: EventTarget | null) => {
      const el = t as HTMLElement | null;
      if (el?.closest?.(".sheet, .m-menu")) return true;
      const card = el?.closest?.(".card");
      return !!card && card.scrollHeight > card.clientHeight + 2;
    };
    const move = (dir: number) => {
      const now = performance.now();
      if (now < lock) return;
      lock = now + 750;
      goTo(stepRef.current + dir);
    };
    const onWheel = (e: WheelEvent) => {
      if (panelRef.current || inSheet(e.target)) return;
      if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      acc += e.deltaY;
      if (Math.abs(acc) > 40) {
        move(Math.sign(acc));
        acc = 0;
      }
    };
    let ty: number | null = null;
    const onTouchStart = (e: TouchEvent) => {
      ty = inSheet(e.target) || panelRef.current ? null : e.touches[0].clientY;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (ty === null) return;
      const dy = ty - e.changedTouches[0].clientY;
      ty = null;
      if (Math.abs(dy) > 50) move(Math.sign(dy));
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      const n = Number(e.key);
      if (n >= 1 && n <= STAGE_COUNT) {
        e.preventDefault();
        goTo(n);
      } else if (e.key === "Escape") {
        if (menu) setMenu(false);
        else if (panelRef.current) open(null);
        else if (stepRef.current > 0) goTo(0);
      } else if (!panelRef.current && (e.key === "ArrowDown" || e.key === "PageDown" || e.key === "ArrowRight")) {
        e.preventDefault();
        goTo(stepRef.current + 1);
      } else if (!panelRef.current && (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "ArrowLeft")) {
        e.preventDefault();
        goTo(stepRef.current - 1);
      } else if (!panelRef.current && e.key === "Home") goTo(0);
      else if (!panelRef.current && e.key === "End") goTo(SUMMIT);
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
    };
  }, [goTo, open, menu]);

  /* ----- guided tour: one platform every few seconds, stops on any input ----- */
  useEffect(() => {
    if (!touring) return;
    let k = stepRef.current >= SUMMIT ? 1 : stepRef.current + 1;
    goTo(k);
    const id = window.setInterval(() => {
      k += 1;
      if (k > SUMMIT) {
        setTouring(false);
        return;
      }
      goTo(k);
    }, 7000);
    const stop = (e: Event) => {
      const onButton = !!(e.target as HTMLElement | null)?.closest?.("[data-tour]");
      const key = e instanceof KeyboardEvent ? e.key : "";
      // the tour button handles its own clicks; moving focus with Tab doesn't cancel the tour
      if (onButton && (e.type === "pointerdown" || e.type === "touchstart" || key === "Enter" || key === " ")) return;
      if (key === "Tab" || key === "Shift") return;
      setTouring(false);
    };
    const opts = { passive: true, capture: true } as const;
    window.addEventListener("wheel", stop, opts);
    window.addEventListener("touchstart", stop, opts);
    window.addEventListener("pointerdown", stop, opts);
    window.addEventListener("keydown", stop, opts);
    return () => {
      clearInterval(id);
      window.removeEventListener("wheel", stop, opts);
      window.removeEventListener("touchstart", stop, opts);
      window.removeEventListener("pointerdown", stop, opts);
      window.removeEventListener("keydown", stop, opts);
    };
  }, [touring, goTo]);

  const labels = useMemo(() => D.stages.map((s, i) => ({ n: pad(i + 1), short: s.short })), [D.stages]);
  const onPlatform = !panel && step >= 1 && step <= STAGE_COUNT;
  const showRail = !panel && step >= 1;
  const navLabel = (id: PanelId) => T.nav[id];
  const pIdx = panel ? PANELS.findIndex((p) => p.id === panel) : -1;

  return (
    <LangContext.Provider value={lang}>
      <div className={`asc${ready ? " is-ready" : ""}${panel ? " has-panel" : ""}`}>
        <a className="skip" href="#main">
          {T.skip}
        </a>

        {/* the 3D world, behind everything */}
        <div className="stage" aria-hidden="true">
          <div className="backdrop" />
          {gl === "yes" && <World labels={labels} onReady={() => setReady(true)} />}
        </div>

        <header className="top">
          <a
            className="mark"
            href="/"
            onClick={(e) => {
              e.preventDefault();
              goTo(0);
            }}
            aria-label={`${profile.name}, ${T.home}`}
          >
            <span className="mark-av">
              <Image src="/dolgion-avatar.webp" alt="" width={30} height={30} priority />
            </span>
            <span className="mark-n">{D.me.name}</span>
          </a>
          <nav className="top-nav" aria-label="Main">
            <a
              href="#journey"
              onClick={(e) => {
                e.preventDefault();
                goTo(step >= 1 ? step : 1);
              }}
              aria-current={!panel && step > 0 ? "page" : undefined}
            >
              {T.nav.journey}
            </a>
            {PANELS.map((p) => (
              <a
                key={p.id}
                href={`/?p=${p.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  open(panel === p.id ? null : p.id);
                }}
                aria-current={panel === p.id ? "page" : undefined}
              >
                {navLabel(p.id)}
              </a>
            ))}
          </nav>
          <div className="top-end">
            <button type="button" className="tb tb-lang" onClick={toggleLang} aria-label={T.langLabel} title={T.langLabel}>
              <span className={lang === "en" ? "on" : ""}>EN</span>
              <span className={lang === "mn" ? "on" : ""}>МН</span>
            </button>
            <a className="tb tb-solid" href={profile.cv.href} target="_blank" rel="noopener">
              <Download size={14} aria-hidden="true" /> CV
            </a>
            <button type="button" className="tb tb-icon burger" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-controls="m-menu" aria-label={menu ? T.menuClose : T.menuOpen}>
              {menu ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
          <nav id="m-menu" className="m-menu" hidden={!menu} aria-label="Mobile">
            <a
              href="#journey"
              onClick={(e) => {
                e.preventDefault();
                setMenu(false);
                goTo(step >= 1 ? step : 1);
              }}
            >
              {T.nav.journey}
            </a>
            {PANELS.map((p) => (
              <a
                key={p.id}
                href={`/?p=${p.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  open(p.id);
                }}
              >
                {navLabel(p.id)}
              </a>
            ))}
            <a href={profile.cv.href} target="_blank" rel="noopener" onClick={() => setMenu(false)}>
              {T.cvEn} <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </nav>
        </header>

        {/* platform rail: where you are on the climb, and a way to jump */}
        <nav className={`rail${showRail ? " show" : ""}`} aria-label={T.railLabel}>
          <button type="button" className="rail-home" onClick={() => goTo(0)} aria-label={T.overview} title={T.overview} tabIndex={showRail ? 0 : -1}>
            <HomeIcon size={15} aria-hidden="true" />
          </button>
          <ol>
            {D.stages.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => goTo(i + 1)}
                  aria-current={step === i + 1 && !panel ? "step" : undefined}
                  className={hovered === i ? "hot" : ""}
                  style={{ ["--accent" as string]: ACCENTS[i] }}
                  tabIndex={showRail ? 0 : -1}
                >
                  <span className="rail-n">{pad(i + 1)}</span>
                  <span className="rail-t">{s.short}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div className={`ctl${panel ? "" : " show"}`}>
          {gl === "yes" && (
            <button type="button" data-tour className="tb" onClick={() => setTouring((t) => !t)} aria-pressed={touring}>
              {touring ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              {touring ? T.stopTour : T.tour}
            </button>
          )}
          {step > 0 && (
            <button type="button" className="tb" onClick={() => goTo(0)}>
              <HomeIcon size={14} aria-hidden="true" /> {T.overview}
            </button>
          )}
        </div>

        <main id="main" tabIndex={-1}>
          {/* overview */}
          <section className={`intro${step === 0 && !panel ? " in" : ""}`} aria-labelledby="hero-title" inert={mounted && (step !== 0 || !!panel)}>
            <div className="intro-in">
              <p className="kick">
                <span className="kick-dot" aria-hidden="true" /> {T.role} · {D.me.location}
              </p>
              <h1 id="hero-title" className="intro-name">
                {D.me.name}
              </h1>
              <p className="intro-tag">{D.hero.title}</p>
              <p className="intro-lead">{D.hero.lead}</p>
              <p className="intro-avail">
                <Dot tone="live" /> {D.me.availability}
              </p>
              <div className="intro-cta">
                <button type="button" className="cta cta-solid" onClick={() => goTo(1)}>
                  {T.begin} <ArrowRight size={15} aria-hidden="true" />
                </button>
                <button type="button" className="cta cta-line" onClick={() => open("work")}>
                  {T.viewWork}
                </button>
              </div>
            </div>
            <p className="hint" aria-hidden="true">
              <span className="hint-fine">{T.hintFine}</span>
              <span className="hint-touch">{T.hintTouch}</span>
              <i className="hint-line" />
            </p>
            {gl === "no" && <p className="nogl">{T.noWebgl}</p>}
          </section>

          {/* the seven platforms */}
          <div id="journey">
            {D.stages.map((s, i) => {
              const on = onPlatform && step === i + 1;
              return (
                <section
                  key={s.id}
                  id={`platform-${s.id}`}
                  className={`step${on ? " in" : ""}`}
                  aria-labelledby={`st-${s.id}`}
                  style={{ ["--accent" as string]: ACCENTS[i] }}
                  inert={mounted && !on}
                >
                  <article className="card">
                    <p className="card-n">
                      <span>{pad(i + 1)}</span>
                      <i aria-hidden="true" />
                      <span className="card-of">{pad(STAGE_COUNT)}</span>
                      <span className="card-period">{s.period}</span>
                    </p>
                    <h2 id={`st-${s.id}`} className="card-t">
                      {s.title}
                    </h2>
                    <p className="card-ctx">{s.context}</p>
                    <p className="card-x">{s.text}</p>
                    <ul className="chips" aria-label={T.stack}>
                      {s.tech.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                    <div className="card-foot">
                      <div className="card-links">
                        {s.links.map((l) => {
                          const inner = l.href.startsWith("#") ? l.href.slice(1) : null;
                          if (isPanel(inner))
                            return (
                              <button key={l.href} type="button" className="go" onClick={() => open(inner)}>
                                {l.label} <ArrowRight size={14} aria-hidden="true" />
                              </button>
                            );
                          if (l.external)
                            return (
                              <a key={l.href} className="go" href={l.href} target="_blank" rel="noopener">
                                {l.label} <ArrowUpRight size={14} aria-hidden="true" />
                              </a>
                            );
                          return (
                            <Link key={l.href} className="go" href={l.href}>
                              {l.label} <ArrowRight size={14} aria-hidden="true" />
                            </Link>
                          );
                        })}
                      </div>
                      <div className="card-nav">
                        <button type="button" className="icon" onClick={() => goTo(i)} aria-label={i === 0 ? T.overview : T.prev}>
                          <ArrowLeft size={16} aria-hidden="true" />
                        </button>
                        <button type="button" className="icon" onClick={() => goTo(i + 2)} aria-label={T.next}>
                          <ArrowRight size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                </section>
              );
            })}
          </div>

          {/* summit */}
          <section className={`summit${step === SUMMIT && !panel ? " in" : ""}`} aria-labelledby="summit-title" inert={mounted && (step !== SUMMIT || !!panel)}>
            <div className="summit-in">
              <p className="kick">
                <span className="kick-dot amber" aria-hidden="true" /> {T.summit.eyebrow}
              </p>
              <h2 id="summit-title" className="summit-t">
                {T.summit.title}
              </h2>
              <p className="summit-x">{T.summit.text}</p>
              <div className="intro-cta">
                <button type="button" className="cta cta-solid" onClick={() => open("work")}>
                  {T.summit.work} <ArrowRight size={15} aria-hidden="true" />
                </button>
                <button type="button" className="cta cta-line" onClick={() => open("contact")}>
                  {T.summit.contact}
                </button>
                <a className="cta cta-line" href={profile.cv.href} target="_blank" rel="noopener">
                  <Download size={15} aria-hidden="true" /> CV
                </a>
              </div>
            </div>
          </section>

          {/* sections: panels that open over the world */}
          <div className="sheets">
            {PANELS.map(({ id, C }, i) => {
              const on = panel === id;
              const prev = PANELS[(i - 1 + PANELS.length) % PANELS.length].id;
              const next = PANELS[(i + 1) % PANELS.length].id;
              return (
                <div
                  key={id}
                  ref={(el) => void (sheetRefs.current[id] = el)}
                  className={`sheet${on ? " open" : ""}`}
                  role="dialog"
                  aria-modal="false"
                  aria-labelledby={`${id}-title`}
                  tabIndex={-1}
                  inert={mounted && !on}
                >
                  <button type="button" className="icon sheet-close" onClick={() => open(null)} aria-label={T.close}>
                    <X size={18} aria-hidden="true" />
                  </button>
                  <div className="sheet-scroll">
                    <C />
                  </div>
                  <div className="sheet-nav">
                    <button type="button" onClick={() => open(prev)}>
                      <ArrowLeft size={14} aria-hidden="true" /> {navLabel(prev)}
                    </button>
                    <span className="sheet-count">
                      {pad(pIdx + 1)} / {pad(PANELS.length)}
                    </span>
                    <button type="button" onClick={() => open(next)}>
                      {navLabel(next)} <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
        <SiteFooter />
      </div>
    </LangContext.Provider>
  );
}
