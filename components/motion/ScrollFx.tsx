"use client";

// Page-level motion, driven by GSAP ScrollTrigger. Markup opts in with data attributes:
//   data-reveal    fades and lifts in once, when it enters the viewport
//   data-clip      a framed image that opens up as it scrolls in (project transitions)
// Nothing runs for prefers-reduced-motion. If the script never loads, a timer in the
// document head un-hides everything (see app/layout.tsx), so content is never lost.

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { prefersReducedMotion } from "@/components/three/quality";

export default function ScrollFx() {
  const pathname = usePathname();

  useEffect(() => {
    const w = window as Window & { __fx?: boolean };
    if (prefersReducedMotion()) {
      w.__fx = true;
      return;
    }
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const ctx = gsap.context(() => {
        const items = gsap.utils.toArray<HTMLElement>("[data-reveal]");
        // Anything already above the viewport (deep link, restored scroll) is shown at once.
        const above = items.filter((el) => el.getBoundingClientRect().bottom < 0);
        gsap.set(above, { autoAlpha: 1, y: 0 });
        gsap.set(
          items.filter((el) => !above.includes(el)),
          { autoAlpha: 0, y: 16 },
        );
        const show = (batch: Element[]) =>
          gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.55, ease: "power3.out", stagger: 0.04, overwrite: true });
        ScrollTrigger.batch(items, {
          start: "top 96%",
          onEnter: show,
          onEnterBack: show,
          // jumped past without stopping: show without animating
          onLeave: (batch) => gsap.set(batch, { autoAlpha: 1, y: 0, overwrite: true }),
        });

        gsap.utils.toArray<HTMLElement>("[data-clip]").forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: "inset(9% 7% 9% 7% round 22px)" },
            {
              clipPath: "inset(0% 0% 0% 0% round 14px)",
              ease: "none",
              scrollTrigger: { trigger: el, start: "top 98%", end: "top 40%", scrub: 0.6 },
            },
          );
        });
      });
      w.__fx = true;
      document.documentElement.classList.remove("fx-off");

      // Safety net: a refresh that moves triggers mid-scroll can skip their callbacks.
      // After every refresh and whenever scrolling stops, show anything already on screen or above it.
      const sweep = () => {
        const limit = window.innerHeight * 0.95;
        const missed = gsap.utils
          .toArray<HTMLElement>("[data-reveal]")
          .filter((el) => getComputedStyle(el).visibility === "hidden" && el.getBoundingClientRect().top < limit);
        if (missed.length) show(missed);
      };
      const show = (batch: Element[]) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power3.out", stagger: 0.03, overwrite: true });
      ScrollTrigger.addEventListener("refresh", sweep);
      ScrollTrigger.addEventListener("scrollEnd", sweep);

      // late layout changes (fonts, images) move trigger positions
      let t = 0;
      const ro = new ResizeObserver(() => {
        window.clearTimeout(t);
        t = window.setTimeout(() => ScrollTrigger.refresh(), 200);
      });
      ro.observe(document.body);

      cleanup = () => {
        ro.disconnect();
        ScrollTrigger.removeEventListener("refresh", sweep);
        ScrollTrigger.removeEventListener("scrollEnd", sweep);
        window.clearTimeout(t);
        ctx.revert();
      };
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [pathname]);

  return null;
}
