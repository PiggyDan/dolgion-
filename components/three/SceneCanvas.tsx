"use client";

// The one way a scene gets on screen. Loaded with next/dynamic (ssr: false), so three.js
// never ships in the initial page bundle.

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { AdaptiveDpr, Floor, PALETTE, StudioEnvironment, StudioLights } from "./kit";
import Lattice from "./Lattice";
import { Arches, Rack, Terrain, Vessel } from "./Variants";
import { isPosterMode, type Tier } from "./quality";

export type SceneKey = "home" | "topology" | "layers" | "itcore" | "steppeum" | "andura" | "travelweb";

type Props = {
  scene: SceneKey;
  tier: Exclude<Tier, "none">;
  /** false pauses the render loop entirely (off-screen, hidden tab). */
  active: boolean;
  /** reduced motion: render on demand, no idle animation. */
  still: boolean;
  /** home hero on wide screens: object framed to the right of the type. */
  wide?: boolean;
  onReady?: () => void;
};

const FOG: Record<SceneKey, [number, number]> = {
  home: [11, 30],
  topology: [11, 30],
  layers: [11, 30],
  itcore: [7, 17],
  steppeum: [4, 15],
  andura: [6, 15],
  travelweb: [6, 17],
};

function FirstFrame({ onReady }: { onReady?: () => void }) {
  const frames = useRef(0);
  useFrame(() => {
    frames.current++;
    if (frames.current === 1) onReady?.();
  });
  return null;
}

function Content({ scene, tier, still, wide }: { scene: SceneKey; tier: Exclude<Tier, "none">; still: boolean; wide: boolean }) {
  const shadows = tier === "high";
  switch (scene) {
    case "home":
      return (
        <>
          <Floor shadows={shadows} blob={shadows ? 0 : 5} />
          <Lattice tier={tier} mode={wide && !still ? "scroll" : 0} framing={wide ? "hero" : "center"} still={still} />
        </>
      );
    case "topology":
      return (
        <>
          <Floor shadows={shadows} />
          <Lattice tier={tier} mode={1} framing="center" still={still} />
        </>
      );
    case "layers":
      return (
        <>
          <Floor shadows={shadows} blob={shadows ? 0 : 5} />
          <Lattice tier={tier} mode={2} framing="center" still={still} />
        </>
      );
    case "itcore":
      return (
        <>
          <Floor shadows={shadows} blob={shadows ? 0 : 3} />
          <Rack tier={tier} still={still} />
        </>
      );
    case "steppeum":
      return (
        <>
          <Floor shadows={shadows} grid={false} />
          <Arches tier={tier} still={still} />
        </>
      );
    case "andura":
      return (
        <>
          <Floor shadows={shadows} grid={false} blob={shadows ? 0 : 3} />
          <Vessel tier={tier} still={still} />
        </>
      );
    case "travelweb":
      return <Terrain tier={tier} still={still} />;
  }
}

export default function SceneCanvas({ scene, tier, active, still, wide = false, onReady }: Props) {
  const poster = isPosterMode();
  const deviceDpr = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
  const maxDpr = poster ? 1.5 : Math.min(deviceDpr, tier === "high" ? 2 : 1.5);
  const shadows = tier === "high";
  const [near, far] = FOG[scene];

  return (
    <Canvas
      className="scene-canvas"
      dpr={poster ? 1.5 : [1, maxDpr]}
      shadows={shadows ? "soft" : false}
      frameloop={!active ? "never" : still ? "demand" : "always"}
      gl={{
        antialias: tier === "high" || poster,
        powerPreference: "high-performance",
        alpha: false,
        preserveDrawingBuffer: poster,
      }}
      camera={{ fov: 35, near: 0.1, far: 80, position: [0, 1.6, 9] }}
      onCreated={({ gl, scene: s }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        s.background = new THREE.Color(PALETTE.bg);
        s.fog = new THREE.Fog(PALETTE.bg, near, far);
      }}
    >
      <StudioEnvironment intensity={scene === "travelweb" ? 0.3 : 0.45} />
      <StudioLights shadows={shadows} extent={scene === "travelweb" ? 9 : 6} />
      <Content scene={scene} tier={tier} still={still} wide={wide} />
      <AdaptiveDpr min={1} max={maxDpr} enabled={!poster && !still} />
      <FirstFrame onReady={onReady} />
    </Canvas>
  );
}
