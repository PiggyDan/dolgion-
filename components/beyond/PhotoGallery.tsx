"use client";

// Editorial gallery with category filter and a full-screen viewer.
// The viewer is a native <dialog>: focus is trapped, Escape closes it, focus returns to the photo.

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { photoCategories, photos, type Photo, type PhotoCategory } from "@/data/creative";
import Placeholder, { SampleCredit, SampleNote } from "./Placeholder";

export default function PhotoGallery() {
  const [cat, setCat] = useState<PhotoCategory | "All">("All");
  const [open, setOpen] = useState<number | null>(null);
  const list = useMemo(() => (cat === "All" ? photos : photos.filter((p) => p.category === cat)), [cat]);
  const used = photoCategories.filter((c) => photos.some((p) => p.category === c));
  const opener = useRef<HTMLElement | null>(null);

  return (
    <div className="bx-gallery">
      <div className="bx-gallery-head">
        <div className="bx-filter bx-choices" role="group" aria-label="Filter photographs by category">
          {(["All", ...used] as const).map((c) => (
            <button key={c} type="button" className="bx-choice" aria-pressed={cat === c} onClick={() => setCat(c)}>
              {c}
            </button>
          ))}
        </div>
        {photos.some((p) => p.sample) && <SampleNote>Sample photographs (public domain / CC0), not my work. My own will replace them.</SampleNote>}
      </div>
      <p className="sr-only" aria-live="polite">
        {list.length} {list.length === 1 ? "photograph" : "photographs"} shown
      </p>
      <ul className="bx-photos">
        {list.map((p, i) => (
          <li key={p.id} className={`bx-photo ${p.width >= p.height ? "is-wide" : "is-tall"}`}>
            <button
              type="button"
              className="bx-photo-btn"
              onClick={(e) => {
                opener.current = e.currentTarget;
                setOpen(i);
              }}
              aria-label={`View ${p.placeholder ? "placeholder: " : p.sample ? "sample photo: " : ""}${p.title} full screen`}
            >
              <Frame p={p} sizes="(min-width: 1000px) 50vw, 100vw" />
              <Maximize2 size={16} aria-hidden="true" className="bx-photo-zoom" />
            </button>
            <span className="bx-photo-meta">
              <span>{p.title}</span>
              <span className="muted">{[p.category !== p.title && p.category, p.location, p.year].filter(Boolean).join(" · ")}</span>
            </span>
            {p.sample && <SampleCredit sample={p.sample} />}
          </li>
        ))}
      </ul>
      {open !== null && <Viewer list={list} start={open} onClose={() => { setOpen(null); opener.current?.focus(); }} />}
    </div>
  );
}

function Frame({ p, sizes, priority }: { p: Photo; sizes: string; priority?: boolean }) {
  const ratio = `${p.width} / ${p.height}`;
  if (p.placeholder || !p.src) return <Placeholder label={p.title} ratio={ratio} />;
  return (
    <span className="bx-img" style={{ aspectRatio: ratio }}>
      <Image src={p.src} alt={p.alt} fill sizes={sizes} priority={priority} />
    </span>
  );
}

function Viewer({ list, start, onClose }: { list: Photo[]; start: number; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(start);
  const p = list[i];
  const step = useCallback((d: number) => setI((x) => (x + d + list.length) % list.length), [list.length]);

  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (!d.open) d.showModal();
    document.documentElement.classList.add("menu-open");
    const onClose_ = () => closeRef.current();
    d.addEventListener("close", onClose_);
    return () => {
      d.removeEventListener("close", onClose_);
      document.documentElement.classList.remove("menu-open");
    };
  }, []);

  const meta = [p.location, p.year, p.camera, p.lens].filter(Boolean);
  return (
    <dialog
      ref={ref}
      className="bx-viewer"
      aria-label={`${p.title}, ${i + 1} of ${list.length}`}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
    >
      <div className="bx-viewer-stage" key={p.id}>
        <Frame p={p} sizes="100vw" priority />
      </div>
      <div className="bx-viewer-bar">
        <div>
          <p className="bx-viewer-t">
            {p.placeholder && <span className="ph-tag mono">Placeholder</span>} {p.title}
          </p>
          {meta.length > 0 && <p className="mono muted small">{meta.join(" · ")}</p>}
          {p.sample && <SampleCredit sample={p.sample} />}
        </div>
        <p className="mono muted small" aria-hidden="true">
          {i + 1} / {list.length}
        </p>
        <div className="bx-viewer-ctrl">
          <button type="button" onClick={() => step(-1)} aria-label="Previous photograph" disabled={list.length < 2}>
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Next photograph" disabled={list.length < 2}>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => ref.current?.close()} aria-label="Close viewer" autoFocus>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </dialog>
  );
}
