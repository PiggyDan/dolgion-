"use client";

// Shared building blocks for every scene: materials, studio lighting, floor,
// image-based reflections and adaptive resolution. No external HDR or model files:
// reflections come from three's RoomEnvironment, generated on the GPU once per canvas.

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Tier } from "./quality";

export const PALETTE = {
  bg: "#0a0b0d",
  steel: "#c4cad3",
  graphite: "#2b2f36",
  blue: "#5f8dff",
  blueSoft: "#8fb2ff",
  line: "#7f9cc9",
};

/** Fine horizontal streaks, used as a roughness map for a brushed-metal look. */
function brushedTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);
  // deterministic pseudo-random so every load looks the same
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 900; i++) {
    const y = rand() * size;
    const g = Math.floor(100 + rand() * 80);
    ctx.fillStyle = `rgba(${g},${g},${g},${0.25 + rand() * 0.35})`;
    ctx.fillRect(0, y, size, 0.6 + rand() * 1.2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export type Metals = {
  steel: THREE.MeshPhysicalMaterial;
  graphite: THREE.MeshStandardMaterial;
  polished: THREE.MeshStandardMaterial;
  satin: THREE.MeshStandardMaterial;
  led: THREE.MeshBasicMaterial;
  ledDim: THREE.MeshBasicMaterial;
};

export function useMetals(tier: Tier): Metals {
  const metals = useMemo(() => {
    const rough = brushedTexture();
    return {
      steel: new THREE.MeshPhysicalMaterial({
        color: PALETTE.steel,
        metalness: 1,
        roughness: 0.36,
        roughnessMap: rough,
        clearcoat: tier === "high" ? 0.3 : 0,
        clearcoatRoughness: 0.3,
      }),
      graphite: new THREE.MeshStandardMaterial({ color: PALETTE.graphite, metalness: 0.85, roughness: 0.4, roughnessMap: rough }),
      polished: new THREE.MeshStandardMaterial({ color: "#e2e6ec", metalness: 1, roughness: 0.1 }),
      satin: new THREE.MeshStandardMaterial({ color: "#9aa1ab", metalness: 0.9, roughness: 0.48 }),
      led: new THREE.MeshBasicMaterial({ color: PALETTE.blue, toneMapped: false }),
      ledDim: new THREE.MeshBasicMaterial({ color: "#2f4675", toneMapped: false }),
    };
  }, [tier]);

  useEffect(
    () => () => {
      for (const m of Object.values(metals)) {
        (m as THREE.MeshStandardMaterial).roughnessMap?.dispose();
        m.dispose();
      }
    },
    [metals],
  );
  return metals;
}

/** Image-based lighting for real reflections, without downloading an HDR file. */
export function StudioEnvironment({ intensity = 0.45 }: { intensity?: number }) {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = intensity;
    room.dispose?.();
    pmrem.dispose();
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene, intensity]);
  return null;
}

/** Cool key light, blue rim from behind, faint silver fill. */
export function StudioLights({ shadows, extent = 6 }: { shadows: boolean; extent?: number }) {
  return (
    <>
      <ambientLight intensity={0.06} />
      <directionalLight
        position={[-4.5, 7.5, 5]}
        intensity={2.3}
        color="#e3ebff"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
        shadow-camera-left={-extent}
        shadow-camera-right={extent}
        shadow-camera-top={extent}
        shadow-camera-bottom={-extent}
        shadow-camera-near={1}
        shadow-camera-far={25}
      />
      <directionalLight position={[6, 3.5, -6]} intensity={2.1} color={PALETTE.blue} />
      <directionalLight position={[4, 1.5, 6]} intensity={0.35} color="#cfd6e0" />
    </>
  );
}

/** A soft radial shadow texture, used when shadow maps are off (low tier). */
function blobTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(0,0,0,0.75)");
  g.addColorStop(0.55, "rgba(0,0,0,0.3)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function Floor({ shadows, grid = true, matte = false, size = 60, blob = 0 }: { shadows: boolean; /** no specular: keeps rim lights from glaring off the floor */ matte?: boolean; grid?: boolean; size?: number; blob?: number }) {
  const gridHelper = useMemo(() => {
    if (!grid) return null;
    const g = new THREE.GridHelper(40, 40, "#3a4a66", "#1d2330");
    const mats = Array.isArray(g.material) ? g.material : [g.material];
    for (const m of mats) {
      m.transparent = true;
      m.opacity = 0.35;
      m.depthWrite = false;
    }
    g.position.y = 0.002;
    return g;
  }, [grid]);
  const blobTex = useMemo(() => (blob > 0 ? blobTexture() : null), [blob]);

  useEffect(
    () => () => {
      gridHelper?.geometry.dispose();
      blobTex?.dispose();
    },
    [gridHelper, blobTex],
  );

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow={shadows}>
        <planeGeometry args={[size, size]} />
        {matte ? <meshLambertMaterial color="#1c1d21" /> : <meshStandardMaterial color="#0d0f13" metalness={0.55} roughness={0.55} />}
      </mesh>
      {gridHelper && <primitive object={gridHelper} />}
      {blobTex && (
        <mesh rotation-x={-Math.PI / 2} position-y={0.004}>
          <planeGeometry args={[blob, blob]} />
          <meshBasicMaterial map={blobTex} transparent depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}

/**
 * Keeps frame time in budget: drops the pixel ratio when frames run slow, raises it
 * again when there is headroom. Disabled in poster mode.
 */
export function AdaptiveDpr({ min, max, enabled = true }: { min: number; max: number; enabled?: boolean }) {
  const setDpr = useThree((s) => s.setDpr);
  const acc = useRef({ t: 0, n: 0, dpr: max });
  useFrame((_, dt) => {
    if (!enabled) return;
    const a = acc.current;
    a.t += Math.min(dt, 0.25);
    a.n++;
    if (a.t < 1.5) return;
    const fps = a.n / a.t;
    a.t = 0;
    a.n = 0;
    if (fps < 45 && a.dpr > min) {
      a.dpr = Math.max(min, +(a.dpr - 0.25).toFixed(2));
      setDpr(a.dpr);
    } else if (fps > 58 && a.dpr < max) {
      a.dpr = Math.min(max, +(a.dpr + 0.25).toFixed(2));
      setDpr(a.dpr);
    }
  });
  return null;
}

/** Window-level pointer, normalised to -1..1. The canvases sit under content and get no events. */
export function usePointer() {
  const p = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      p.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      p.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return p;
}

export const damp = (current: number, target: number, lambda: number, dt: number) =>
  THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));

export const smoother = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
};
