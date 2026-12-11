"use client";

// Lazy 3D slot for the Beyond Technology chapters. three.js loads only when the slot nears the
// viewport, renders only while it is visible, and a pre-rendered poster covers devices without
// WebGL (or with Save-Data on). Optional drag-to-rotate writes into a shared control ref; every
// drag action also has a button elsewhere on the page, so the canvas itself stays aria-hidden.

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { detectTier, prefersReducedMotion, type Tier } from "@/components/three/quality";
import type { CreativeCanvasProps, CreativeControl, CreativeScene } from "@/components/three/creative/CreativeCanvas";

const CreativeCanvas = dynamic(() => import("@/components/three/creative/CreativeCanvas"), { ssr: false });

export function useControl() {
  return useRef<CreativeControl>({ yaw: 0, pitch: 0, spin: 0 });
}

type Props = Omit<CreativeCanvasProps, "tier" | "active" | "still" | "onReady"> & {
  scene: CreativeScene;
  className?: string;
  draggable?: boolean;
  control?: MutableRefObject<CreativeControl>;
  /** reports the tier once known, so the page can explain a poster-only view */
  onTier?: (tier: Tier) => void;
};

export default function CreativeSlot({ scene, className = "", draggable, control, onTier, ...rest }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [tier, setTier] = useState<Tier | null>(null);
  const [still, setStill] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const t = detectTier();
    setTier(t);
    onTier?.(t);
    setStill(prefersReducedMotion());
    const onVis = () => setPageVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (e.isIntersecting) setMounted(true);
      },
      { rootMargin: "240px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // drag to rotate (mouse, pen, and horizontal touch drags; vertical touch still scrolls the page)
  useEffect(() => {
    const el = ref.current;
    if (!el || !draggable || !control) return;
    let last: { x: number; y: number; id: number } | null = null;
    const down = (e: PointerEvent) => {
      last = { x: e.clientX, y: e.clientY, id: e.pointerId };
      setDragging(true);
    };
    const move = (e: PointerEvent) => {
      if (!last || e.pointerId !== last.id) return;
      const c = control.current;
      c.yaw += (e.clientX - last.x) * 0.008;
      c.pitch = Math.max(-0.55, Math.min(0.55, c.pitch + (e.clientY - last.y) * 0.004 * (e.pointerType === "touch" ? 0 : 1)));
      last = { x: e.clientX, y: e.clientY, id: e.pointerId };
      c.invalidate?.();
    };
    const up = () => {
      last = null;
      setDragging(false);
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [draggable, control]);

  return (
    <div
      ref={ref}
      className={`scene-slot creative-slot${draggable ? " is-draggable" : ""}${dragging ? " is-dragging" : ""} ${className}`}
      data-scene={scene}
      data-ready={ready ? "" : undefined}
      aria-hidden="true"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="scene-poster" src={`/images/scene/poster-${scene}.jpg`} alt="" loading="lazy" decoding="async" onError={(e) => (e.currentTarget.style.display = "none")} />
      {mounted && tier && tier !== "none" && (
        <CreativeCanvas scene={scene} tier={tier} still={still} active={visible && pageVisible} onReady={() => setReady(true)} control={control} {...rest} />
      )}
    </div>
  );
}
