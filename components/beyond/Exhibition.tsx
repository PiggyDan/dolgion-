"use client";

// Opening of the page: the five disciplines on plinths, with an index that drives the scene.
// Hover or focus a discipline to light its plinth; choose one (in the list or in 3D) to go there.

import Title3D from "@/components/Title3D";
import { useState } from "react";
import { disciplines } from "@/data/creative";
import CreativeSlot from "./CreativeSlot";

function go(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", `#${id}`);
  // the chapter itself takes focus (its heading may still be mid-reveal, and hidden elements can't be focused)
  el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

export default function Exhibition() {
  const [active, setActive] = useState<string | null>(null);
  return (
    <section className="bx-hero" data-shape="note" data-glow="0.8" data-top="" aria-labelledby="beyond-title">
      <div className="shell bx-hero-copy">
        <h1 id="beyond-title" className="bx-title bx-rise">
          <Title3D>Beyond Technology</Title3D>
        </h1>
        <div className="bx-rise">
          <p className="bx-sub">What I do when I&apos;m not fixing servers.</p>
          <p className="bx-intro">I play music, take photos, make videos, travel and fly a drone.</p>
        </div>
      </div>
      <div className="shell">
        <CreativeSlot scene="exhibit" className="bx-hero-stage" selected={active} onSelect={go} onHover={setActive} />
      </div>
      <nav className="shell bx-index" aria-label="Creative disciplines">
        <ol>
          {disciplines.map((d) => (
            <li key={d.key}>
              <a
                href={`#${d.key}`}
                className={active === d.key ? "is-on" : undefined}
                onMouseEnter={() => setActive(d.key)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(d.key)}
                onBlur={() => setActive(null)}
                onClick={(e) => {
                  e.preventDefault();
                  go(d.key);
                }}
              >
                <span className="bx-index-t">{d.title}</span>
                <span className="bx-index-l">{d.line}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </section>
  );
}
