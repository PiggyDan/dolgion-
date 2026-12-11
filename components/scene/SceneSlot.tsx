"use client";

// A 3D band for inner pages (project case studies, Infrastructure, Software).
// Loads three.js only when the band approaches the viewport, pauses when it leaves,
// and keeps a pre-rendered poster underneath for devices without WebGL.

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { detectTier, prefersReducedMotion, type Tier } from "@/components/three/quality";
import type { SceneKey } from "@/components/three/SceneCanvas";

const SceneCanvas = dynamic(() => import("@/components/three/SceneCanvas"), { ssr: false });

export default function SceneSlot({ scene, className = "" }: { scene: SceneKey; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [tier, setTier] = useState<Tier | null>(null);
  const [still, setStill] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setTier(detectTier());
    setStill(prefersReducedMotion());
    const onVis = () => setPageVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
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

  return (
    <div ref={ref} className={`scene-slot ${className}`} data-scene={scene} data-ready={ready ? "" : undefined} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="scene-poster" src={`/images/scene/poster-${scene}.jpg`} alt="" loading="lazy" decoding="async" onError={(e) => (e.currentTarget.style.display = "none")} />
      {mounted && tier && tier !== "none" && (
        <SceneCanvas scene={scene} tier={tier} still={still} active={visible && pageVisible} onReady={() => setReady(true)} />
      )}
    </div>
  );
}
