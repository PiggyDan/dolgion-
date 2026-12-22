"use client";

// The home page's 3D stage.
//   Wide screens, motion allowed: a fixed full-viewport canvas behind the story; GSAP
//   ScrollTrigger maps each chapter to an arrangement of the Lattice.
//   Reduced motion: the canvas lives in the hero only, pinned to one arrangement; the later
//   chapters show pre-rendered stills of the same scene instead.
//   Phones and small tablets: stills everywhere. Building the scene blocked a mid-range phone
//   for about two seconds, so three.js is never downloaded there.
//   No WebGL / Save-Data: the rendered poster image, nothing else.
// three.js is fetched after the page is idle, so it never competes with the first paint.

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { detectTier, isPosterMode, prefersReducedMotion, type Tier } from "@/components/three/quality";
import { sceneProgress } from "@/components/three/progress";

const SceneCanvas = dynamic(() => import("@/components/three/SceneCanvas"), { ssr: false });

export default function HomeStage() {
  const ref = useRef<HTMLDivElement>(null);
  const [tier, setTier] = useState<Tier | null>(null);
  const [wide, setWide] = useState(false);
  const [still, setStill] = useState(false);
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);

  // capabilities, layout mode, deferred load
  useEffect(() => {
    const t = detectTier();
    const reduced = prefersReducedMotion();
    const mq = window.matchMedia("(min-width: 900px)");
    const root = document.documentElement;
    const apply = () => {
      setWide(mq.matches);
      root.classList.toggle("scene-cinematic", mq.matches && !reduced && t !== "none");
    };
    apply();
    mq.addEventListener("change", apply);
    setTier(t);
    setStill(reduced);
    root.classList.toggle("scene-none", t === "none");

    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    const id = w.requestIdleCallback ? w.requestIdleCallback(() => setLoad(true), { timeout: 1500 }) : window.setTimeout(() => setLoad(true), 500);

    const onVis = () => setPageVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      mq.removeEventListener("change", apply);
      document.removeEventListener("visibilitychange", onVis);
      root.classList.remove("scene-cinematic", "scene-none");
      if (w.cancelIdleCallback) w.cancelIdleCallback(id);
      else window.clearTimeout(id);
      sceneProgress.target = 0;
    };
  }, []);

  // pause the loop when the (phone) hero band scrolls away
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "100px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // scroll story
  useEffect(() => {
    const cinematic = wide && !still && tier !== null && tier !== "none";
    if (!cinematic) {
      sceneProgress.target = 0;
      return;
    }
    let cancelled = false;
    let revert: (() => void) | undefined;
    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        const parts = [0, 0, 0];
        const update = () => (sceneProgress.target = parts[0] + parts[1] + parts[2]);
        document.querySelectorAll<HTMLElement>("[data-chapter]").forEach((el) => {
          const i = Number(el.dataset.chapter) - 1;
          if (i < 0 || i > 2) return;
          ScrollTrigger.create({
            trigger: el,
            start: "top 92%",
            end: "top 28%",
            onUpdate: (self) => {
              parts[i] = self.progress;
              update();
            },
            onRefresh: (self) => {
              parts[i] = self.progress;
              update();
            },
          });
        });
        const dim = document.querySelector("[data-scene-dim]");
        if (dim && ref.current) {
          gsap.fromTo(
            ref.current,
            { opacity: 1 },
            { opacity: 0.12, ease: "none", scrollTrigger: { trigger: dim, start: "top 95%", end: "top 45%", scrub: true } },
          );
        }
      });
      revert = () => ctx.revert();
    })();
    return () => {
      cancelled = true;
      revert?.();
    };
  }, [wide, still, tier]);

  const canRender = load && tier !== null && tier !== "none" && (wide || isPosterMode());

  return (
    <div ref={ref} className="home-stage" data-ready={ready ? "" : undefined} aria-hidden="true">
      <picture>
        <source media="(min-width: 900px)" srcSet="/images/scene/poster-home-wide.jpg" />
        <img className="scene-poster" src="/images/scene/poster-home.jpg" alt="" decoding="async" fetchPriority="high" onError={(e) => (e.currentTarget.style.display = "none")} />
      </picture>
      {canRender && (
        <SceneCanvas
          scene="home"
          tier={tier}
          wide={wide}
          still={still}
          active={pageVisible && (wide || inView)}
          onReady={() => setReady(true)}
        />
      )}
    </div>
  );
}
