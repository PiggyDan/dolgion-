"use client";

// Materials for the Beyond Technology scenes: lacquer, tonewoods, ivory, chrome, matte plastic.
// Wood finishes are canvas gradients generated on the client, so nothing is downloaded.

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { Tier } from "../quality";

export const WARM = "#f1ebe1";

/** Radial "burst" finish: light centre fading to a dark edge. Mapped in shape units by the caller. */
function burst(stops: [number, string][], cx = 0.5, cy = 0.5, sx = 1, sy = 1): THREE.CanvasTexture {
  const s = 256;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const ctx = c.getContext("2d")!;
  ctx.save();
  ctx.translate(cx * s, cy * s);
  ctx.scale(sx, sy);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 0.62);
  for (const [o, col] of stops) g.addColorStop(o, col);
  ctx.fillStyle = g;
  ctx.fillRect(-s * 2, -s * 2, s * 4, s * 4);
  ctx.restore();
  // faint grain
  let seed = 11;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  ctx.globalAlpha = 0.06;
  for (let i = 0; i < 140; i++) {
    ctx.fillStyle = r() > 0.5 ? "#000" : "#fff";
    ctx.fillRect(r() * s, 0, 0.6 + r(), s);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function useCreativeMaterials(tier: Tier) {
  const m = useMemo(() => {
    const hi = tier === "high";
    // guitar top: shape x in [-0.2, 0.2], y in [0, 0.5]; burst centred on the lower bout
    const sun = burst(
      [
        [0, "#f2b453"],
        [0.38, "#df8a2c"],
        [0.62, "#9a3f12"],
        [0.82, "#2a0d05"],
        [1, "#120603"],
      ],
      0.5,
      0.72,
      1,
      1.25,
    );
    sun.repeat.set(1 / 0.4, 1 / 0.5);
    sun.offset.set(0.5, 0);
    // violin top: x in [-0.11, 0.11], y in [0, 0.36]
    const varnish = burst(
      [
        [0, "#c8742f"],
        [0.5, "#8d3a14"],
        [1, "#3a1306"],
      ],
      0.5,
      0.5,
      1,
      1.3,
    );
    varnish.repeat.set(1 / 0.22, 1 / 0.36);
    varnish.offset.set(0.5, 0);

    return {
      lacquer: new THREE.MeshPhysicalMaterial({ color: "#060607", roughness: 0.16, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04 }),
      ivory: new THREE.MeshStandardMaterial({ color: "#ece6db", roughness: 0.32 }),
      ebony: new THREE.MeshStandardMaterial({ color: "#0d0c0c", roughness: 0.34 }),
      sunburst: new THREE.MeshPhysicalMaterial({ map: sun, roughness: 0.28, clearcoat: hi ? 1 : 0.6, clearcoatRoughness: 0.06 }),
      guitarSide: new THREE.MeshPhysicalMaterial({ color: "#2b1008", roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.08 }),
      binding: new THREE.MeshStandardMaterial({ color: "#e9dfc9", roughness: 0.4 }),
      rosewood: new THREE.MeshStandardMaterial({ color: "#2a1710", roughness: 0.6 }),
      maple: new THREE.MeshStandardMaterial({ color: "#c49a62", roughness: 0.45 }),
      violin: new THREE.MeshPhysicalMaterial({ map: varnish, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.1 }),
      violinSide: new THREE.MeshPhysicalMaterial({ color: "#4a1a08", roughness: 0.32, clearcoat: 0.8 }),
      spruce: new THREE.MeshStandardMaterial({ color: "#b89463", roughness: 0.75 }),
      chrome: new THREE.MeshStandardMaterial({ color: "#e8eaee", metalness: 1, roughness: 0.12 }),
      satin: new THREE.MeshStandardMaterial({ color: "#a9adb4", metalness: 0.9, roughness: 0.42 }),
      gold: new THREE.MeshStandardMaterial({ color: "#b8955a", metalness: 1, roughness: 0.34 }),
      hole: new THREE.MeshBasicMaterial({ color: "#050403" }),
      plastic: new THREE.MeshStandardMaterial({ color: "#2b2e33", metalness: 0.15, roughness: 0.52 }),
      plasticLight: new THREE.MeshStandardMaterial({ color: "#8c9097", metalness: 0.2, roughness: 0.45 }),
      rubber: new THREE.MeshStandardMaterial({ color: "#121315", roughness: 0.85 }),
      glass: new THREE.MeshPhysicalMaterial({ color: "#07080b", metalness: 0.3, roughness: 0.04, clearcoat: 1 }),
      plinth: new THREE.MeshStandardMaterial({ color: "#16181c", metalness: 0.25, roughness: 0.58 }),
      warm: new THREE.MeshBasicMaterial({ color: WARM, toneMapped: false }),
      red: new THREE.MeshBasicMaterial({ color: "#ff5a4a", toneMapped: false }),
      string: new THREE.LineBasicMaterial({ color: "#d9d3c7", transparent: true, opacity: 0.85 }),
    };
  }, [tier]);

  useEffect(
    () => () => {
      for (const mat of Object.values(m)) {
        (mat as THREE.MeshStandardMaterial).map?.dispose();
        mat.dispose();
      }
    },
    [m],
  );
  return m;
}

export type CreativeMaterials = ReturnType<typeof useCreativeMaterials>;

/** Closed outline from one side's profile (x ≥ 0, bottom to top), mirrored for the other side. */
export function bodyShape(right: [number, number][], left: [number, number][] = right): THREE.Shape {
  const v = (x: number, y: number) => new THREE.Vector2(x, y);
  const s = new THREE.Shape();
  s.moveTo(right[0][0], right[0][1]);
  s.splineThru(right.slice(1).map(([x, y]) => v(x, y)));
  const back = [...left].reverse().slice(1);
  s.splineThru(back.map(([x, y]) => v(-x, y)));
  return s;
}

/** Straight line segments between pairs of points, for strings. */
export function segments(pairs: [THREE.Vector3Tuple, THREE.Vector3Tuple][]): THREE.BufferGeometry {
  const arr = new Float32Array(pairs.length * 6);
  pairs.forEach(([a, b], i) => arr.set([...a, ...b], i * 6));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  return g;
}
