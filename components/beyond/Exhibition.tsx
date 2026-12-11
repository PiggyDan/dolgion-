"use client";

// Opening of the page: the five disciplines on plinths, with an index that drives the scene.
// Hover or focus a discipline to light its plinth; choose one (in the list or in 3D) to go there.

import { useState } from "react";
import { ArrowDown } from "lucide-react";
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
    <section className="bx-hero" aria-labelledby="beyond-title">
      <CreativeSlot scene="exhibit" className="bx-hero-stage" selected={active} onSelect={go} onHover={setActive} />
      <div className="shell bx-hero-copy">
        <p className="eyebrow bx-rise">Beyond Technology</p>
        <h1 id="beyond-title" className="bx-title bx-rise">
          Beyond Technology
        </h1>
        <p className="bx-sub bx-rise">A life shaped by creativity, exploration, and curiosity.</p>
        <p className="bx-intro bx-rise">
          Outside infrastructure and code, I play music, take photographs, film and edit, travel, and fly a drone. Five rooms, one person.
        </p>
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
                <span className="mono bx-index-n">{d.index}</span>
                <span className="bx-index-t">{d.title}</span>
                <span className="bx-index-l">{d.line}</span>
                <ArrowDown size={14} aria-hidden="true" className="bx-index-a" />
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </section>
  );
}
