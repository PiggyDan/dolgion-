// Decides how much 3D a device gets. Nothing here runs on the server.
//
//   none → no WebGL, or the visitor asked to save data: show the rendered poster only.
//   low  → phones, tablets, small or weak machines: lighter geometry, no shadow maps, lower DPR.
//   high → desktop-class GPUs: full scene, shadows, adaptive DPR up to 2.

export type Tier = "none" | "low" | "high";

type NavigatorExtras = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export function detectTier(): Tier {
  if (typeof window === "undefined") return "none";
  const forced = new URLSearchParams(window.location.search).get("tier");
  if (forced === "none" || forced === "low" || forced === "high") return forced;
  if (!hasWebGL()) return "none";
  const nav = navigator as NavigatorExtras;
  if (nav.connection?.saveData) return "none";
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const narrow = window.innerWidth < 900;
  const weak = (nav.deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency ?? 8) <= 2;
  return coarse || narrow || weak ? "low" : "high";
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Poster capture mode (scripts/scene-posters.mjs): fixed DPR, no fade, readable pixels. */
export function isPosterMode(): boolean {
  return typeof window !== "undefined" && new URLSearchParams(window.location.search).has("poster");
}
