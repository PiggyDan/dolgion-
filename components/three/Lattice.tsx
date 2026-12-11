"use client";

// "The Lattice": the home page's centerpiece.
// Nine brushed-metal slabs, each detailed like a rack unit (ports, status light), held by a
// polished spine. One set of objects, four arrangements, blended by scroll:
//   0  tower      a twisted architectural stack      (hero)
//   1  topology   the slabs land as nodes on a grid   (World 01: infrastructure)
//   2  layers     three slabs rise as product panes   (World 02: software) carrying real
//                 screenshots, over a platform made of the other six
//   3  tower      reassembled, seen from further away (projects)
// Cables are live line geometry between the slabs, recomputed each frame, so they stretch
// naturally between arrangements.

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { damp, PALETTE, smoother, useMetals, usePointer } from "./kit";
import { sceneProgress } from "./progress";
import type { Tier } from "./quality";

const N = 9;
const W = 2.6;
const H = 0.07;
const D = 1.5;
const SEG = 20;

type V3 = [number, number, number];
type Pose = { p: THREE.Vector3; q: THREE.Quaternion; s: THREE.Vector3 };
type View = { cam: THREE.Vector3; look: THREE.Vector3; offset: THREE.Vector3 };

const pose = (p: V3, r: V3, s: V3 | number = 1): Pose => ({
  p: new THREE.Vector3(...p),
  q: new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),
  s: typeof s === "number" ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s),
});
const view = (cam: V3, look: V3, offset: V3 = [0, 0, 0]): View => ({
  cam: new THREE.Vector3(...cam),
  look: new THREE.Vector3(...look),
  offset: new THREE.Vector3(...offset),
});

function buildStates(): Pose[][] {
  const tower: Pose[] = [];
  const topo: Pose[] = [];
  const layers: Pose[] = [];
  const far: Pose[] = [];
  for (let i = 0; i < N; i++) {
    tower.push(pose([0, 0.45 + i * 0.36, 0], [0, -0.3 + i * 0.075, 0]));
    const col = i % 3;
    const row = Math.floor(i / 3);
    topo.push(pose([(col - 1) * 2.35, 0.12, (row - 1) * 1.85], [0, 0, 0], [0.62, 3.2, 0.62]));
    if (i >= 6) {
      const k = i - 6;
      layers.push(pose([-1.15 + k * 1.05, 1.3 + k * 0.62, 0.9 - k * 0.95], [Math.PI / 2 - 0.22, -0.18, 0]));
    } else {
      layers.push(pose([0.1, 0.08 + i * 0.075, -0.3], [0, 0, 0], [1.45, 0.7, 1.35]));
    }
    far.push(pose([0, 0.45 + i * 0.36, 0], [0, Math.PI / 4 - 0.3 + i * 0.11, 0]));
  }
  return [tower, topo, layers, far];
}

// Desktop hero framing leaves the left of the screen to the type.
const HERO_VIEWS: View[] = [
  view([0, 1.6, 9.4], [0, 1.8, 0], [2.3, 0, 0]),
  view([0.5, 7.4, 8.2], [0, 0, 0.3], [3.0, 0, 0]),
  view([-1.4, 2.3, 7.8], [0, 1.7, 0], [2.75, 0, 0]),
  view([0, 2.4, 12.5], [0, 1.8, 0], [3.6, 0, 0]),
];
// Centered framing for page bands and the phone hero.
const CENTER_VIEWS: View[] = [
  view([0, 1.7, 9.8], [0, 1.75, 0]),
  view([0.4, 7.2, 7.6], [0, 0, 0.2]),
  view([-1.3, 2.1, 8.3], [0.1, 1.6, 0]),
  view([0, 2.4, 12.5], [0, 1.8, 0]),
];

// Cables: neighbours on the topology grid. In the tower they become risers.
const LINKS: [number, number][] = [];
for (let i = 0; i < N; i++) {
  if (i % 3 !== 2) LINKS.push([i, i + 1]);
  if (i + 3 < N) LINKS.push([i, i + 3]);
}

const SCREENS = ["/images/scene/tex-itcore.jpg", "/images/scene/tex-steppeum.jpg", "/images/scene/tex-andura.jpg"];

export type LatticeProps = {
  tier: Tier;
  /** "scroll" follows the home story; a number pins an arrangement (0–3). */
  mode: "scroll" | number;
  framing: "hero" | "center";
  still: boolean;
};

export default function Lattice({ tier, mode, framing, still }: LatticeProps) {
  const metals = useMetals(tier);
  const { camera, invalidate } = useThree();
  const pointer = usePointer();
  const states = useMemo(buildStates, []);
  const views = framing === "hero" ? HERO_VIEWS : CENTER_VIEWS;
  const high = tier === "high";

  const root = useRef<THREE.Group>(null);
  const slabs = useRef<(THREE.Group | null)[]>([]);
  const spine = useRef<THREE.Group>(null);
  const screens = useRef<(THREE.Mesh | null)[]>([]);
  const pulses = useRef<THREE.InstancedMesh>(null);

  const initial = mode === "scroll" ? sceneProgress.target : mode;
  const live = useRef({ p: initial, rotY: 0, tiltX: 0, time: 0 });

  /* ---------- geometry ---------- */
  const geo = useMemo(() => {
    const slab = new RoundedBoxGeometry(W, H, D, 2, 0.02);
    const portParts: THREE.BufferGeometry[] = [];
    for (let k = 0; k < 8; k++) {
      const g = new THREE.BoxGeometry(0.12, 0.028, 0.03);
      g.translate(-1.05 + k * 0.17, 0, D / 2 + 0.01);
      portParts.push(g);
    }
    const ports = mergeGeometries(portParts)!;
    portParts.forEach((g) => g.dispose());
    const led = new THREE.BoxGeometry(W * 0.26, 0.012, 0.012);
    led.translate(W * 0.31, 0, D / 2 + 0.008);
    const screen = new THREE.PlaneGeometry(2.36, 1.4);
    screen.rotateX(-Math.PI / 2);
    screen.translate(0, H / 2 + 0.003, 0);
    const core = new THREE.CylinderGeometry(0.15, 0.15, 3.7, high ? 48 : 24);
    core.translate(0, 3.7 / 2, 0);
    const rod = new THREE.CylinderGeometry(0.018, 0.018, 3.7, 8);
    rod.translate(0, 3.7 / 2, 0);
    const pulse = new THREE.SphereGeometry(0.035, 12, 8);
    const lines = new THREE.BufferGeometry();
    lines.setAttribute("position", new THREE.BufferAttribute(new Float32Array(LINKS.length * SEG * 2 * 3), 3));
    return { slab, ports, led, screen, core, rod, pulse, lines };
  }, [high]);

  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);

  const lineMat = useMemo(
    () => new THREE.LineBasicMaterial({ color: PALETTE.line, transparent: true, opacity: 0.4, depthWrite: false }),
    [],
  );
  const pulseMat = useMemo(() => new THREE.MeshBasicMaterial({ color: PALETTE.blueSoft, toneMapped: false }), []);
  const screenMats = useMemo(
    () => SCREENS.map(() => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, toneMapped: false, color: "#ffffff" })),
    [],
  );
  useEffect(
    () => () => {
      lineMat.dispose();
      pulseMat.dispose();
      screenMats.forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
    },
    [lineMat, pulseMat, screenMats],
  );

  /* ---------- screenshots: fetched only when they're about to be seen ---------- */
  const texturesRequested = useRef(false);
  const requestTextures = () => {
    if (texturesRequested.current) return;
    texturesRequested.current = true;
    const loader = new THREE.TextureLoader();
    SCREENS.forEach((src, i) =>
      loader.load(src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = high ? 8 : 2;
        screenMats[i].map = tex;
        screenMats[i].needsUpdate = true;
        invalidate();
      }),
    );
  };
  useEffect(() => {
    if (mode !== "scroll" && mode >= 1.5 && mode <= 2.5) requestTextures();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  /* ---------- per-frame scratch ---------- */
  const tmp = useMemo(
    () => ({
      a: new THREE.Vector3(),
      b: new THREE.Vector3(),
      c: new THREE.Vector3(),
      off: new THREE.Vector3(),
      pt: new THREE.Vector3(),
      cam: new THREE.Vector3(),
      look: new THREE.Vector3(),
      offset: new THREE.Vector3(),
      m: new THREE.Matrix4(),
      q: new THREE.Quaternion(),
      s: new THREE.Vector3(),
      anchor: new THREE.Vector3(),
    }),
    [],
  );

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const L = live.current;
    const target = mode === "scroll" ? sceneProgress.target : mode;
    L.p = still ? target : damp(L.p, target, 3.2, dt);
    if (!still) L.time += dt;
    const p = Math.min(3, Math.max(0, L.p));
    if (p > 1.15) requestTextures();

    const seg = Math.min(2, Math.floor(p));
    const t = smoother(p - seg);
    const from = states[seg];
    const to = states[seg + 1];

    const wTower = seg === 0 ? 1 - t : seg === 2 ? t : 0;
    const wTopo = seg === 0 ? t : seg === 1 ? 1 - t : 0;
    const wLayers = seg === 1 ? t : seg === 2 ? 1 - t : 0;

    // slabs
    for (let i = 0; i < N; i++) {
      const g = slabs.current[i];
      if (!g) continue;
      g.position.lerpVectors(from[i].p, to[i].p, t);
      g.quaternion.slerpQuaternions(from[i].q, to[i].q, t);
      g.scale.lerpVectors(from[i].s, to[i].s, t);
      if (!still) g.position.y += Math.sin(L.time * 0.8 + i * 0.7) * 0.012 * wTower;
    }

    // spine
    if (spine.current) {
      const w = Math.max(0.0001, wTower);
      spine.current.scale.set(1, w, 1);
      spine.current.visible = wTower > 0.01;
    }

    // screens
    for (let k = 0; k < screenMats.length; k++) {
      const m = screenMats[k];
      m.opacity = m.map ? wLayers : 0;
      const mesh = screens.current[k];
      if (mesh) mesh.visible = m.opacity > 0.01;
    }

    // cables
    const pos = geo.lines.getAttribute("position") as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    let w = 0;
    for (let k = 0; k < LINKS.length; k++) {
      const [ia, ib] = LINKS[k];
      const ga = slabs.current[ia];
      const gb = slabs.current[ib];
      if (!ga || !gb) continue;
      const side = k % 2 === 0 ? 1 : -1;
      tmp.anchor.set(side * W * 0.42, 0, -D * 0.45);
      tmp.a.copy(tmp.anchor).multiply(ga.scale).applyQuaternion(ga.quaternion).add(ga.position);
      tmp.b.copy(tmp.anchor).multiply(gb.scale).applyQuaternion(gb.quaternion).add(gb.position);
      // bow: outwards behind the tower, upward arcs on the grid, down-and-back under the panes
      tmp.off.set(side * 0.9 * wTower, 0.75 * wTopo - 0.25 * wLayers, -0.9 * wTower - 0.6 * wLayers);
      tmp.c.copy(tmp.a).add(tmp.b).multiplyScalar(0.5).add(tmp.off);
      for (let sgm = 0; sgm < SEG; sgm++) {
        for (let e = 0; e < 2; e++) {
          const u = (sgm + e) / SEG;
          const iu = 1 - u;
          tmp.pt
            .copy(tmp.a)
            .multiplyScalar(iu * iu)
            .addScaledVector(tmp.c, 2 * iu * u)
            .addScaledVector(tmp.b, u * u);
          arr[w++] = tmp.pt.x;
          arr[w++] = tmp.pt.y;
          arr[w++] = tmp.pt.z;
        }
      }
      // data pulse travelling along the cable (topology only)
      if (pulses.current) {
        const u = (L.time * 0.28 + k * 0.173) % 1;
        const iu = 1 - u;
        tmp.pt
          .copy(tmp.a)
          .multiplyScalar(iu * iu)
          .addScaledVector(tmp.c, 2 * iu * u)
          .addScaledVector(tmp.b, u * u);
        const sc = Math.max(0.0001, wTopo);
        tmp.m.compose(tmp.pt, tmp.q.identity(), tmp.s.set(sc, sc, sc));
        pulses.current.setMatrixAt(k, tmp.m);
      }
    }
    pos.needsUpdate = true;
    if (pulses.current) pulses.current.instanceMatrix.needsUpdate = true;
    lineMat.opacity = 0.22 + 0.33 * wTopo + 0.1 * wTower;

    // whole-object motion: slow drift plus a little pointer response
    const ptr = pointer.current;
    L.rotY = still ? 0 : damp(L.rotY, ptr.x * 0.16 + Math.sin(L.time * 0.12) * 0.07, 2.5, dt);
    L.tiltX = still ? 0 : damp(L.tiltX, ptr.y * 0.035, 2.5, dt);

    // camera
    const va = views[seg];
    const vb = views[seg + 1];
    tmp.offset.lerpVectors(va.offset, vb.offset, t);
    if (root.current) {
      root.current.position.copy(tmp.offset);
      root.current.rotation.y = L.rotY * (1 - wLayers * 0.6);
      root.current.rotation.x = L.tiltX;
    }
    tmp.cam.lerpVectors(va.cam, vb.cam, t);
    tmp.look.lerpVectors(va.look, vb.look, t);
    if (!still) {
      tmp.cam.x += ptr.x * 0.2;
      tmp.cam.y += -ptr.y * 0.12 + Math.sin(L.time * 0.21) * 0.04;
    }
    camera.position.copy(tmp.cam);
    camera.lookAt(tmp.look);
  });

  const accents = [2, 5, 8];

  return (
    <group ref={root}>
      <group ref={spine}>
        <mesh geometry={geo.core} material={metals.polished} castShadow={high} receiveShadow={high} />
        {[
          [0.55, 0.4],
          [-0.55, 0.4],
          [0.55, -0.4],
          [-0.55, -0.4],
        ].map(([x, z]) => (
          <mesh key={`${x}${z}`} geometry={geo.rod} material={metals.graphite} position={[x, 0, z]} />
        ))}
      </group>

      {Array.from({ length: N }, (_, i) => (
        <group key={i} ref={(el) => void (slabs.current[i] = el)}>
          <mesh
            geometry={geo.slab}
            material={i % 4 === 1 ? metals.graphite : metals.steel}
            castShadow={high}
            receiveShadow={high}
          />
          <mesh geometry={geo.ports} material={metals.graphite} />
          <mesh geometry={geo.led} material={accents.includes(i) ? metals.led : metals.ledDim} />
          {i >= 6 && (
            <mesh
              ref={(el) => void (screens.current[i - 6] = el)}
              geometry={geo.screen}
              material={screenMats[i - 6]}
              visible={false}
              renderOrder={2}
            />
          )}
        </group>
      ))}

      <lineSegments geometry={geo.lines} material={lineMat} frustumCulled={false} />
      {high && <instancedMesh ref={pulses} args={[geo.pulse, pulseMat, LINKS.length]} frustumCulled={false} />}
    </group>
  );
}
