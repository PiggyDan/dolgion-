"use client";

import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard, Edges, RoundedBox, useTexture } from "@react-three/drei";
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  Curve,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  Vector3,
} from "three";
import { journey } from "./store";
import { beamTexture, glow, screenTexture } from "./util";

export type SculptureProps = { accent: string; hot: RefObject<number> };

// Shared physically based materials: dark anodised metal with a soft sheen from the environment.
const METAL = { color: "#0d1013", metalness: 0.88, roughness: 0.3, envMapIntensity: 1.1 } as const;
const METAL_LIGHT = { color: "#1a2026", metalness: 0.9, roughness: 0.22, envMapIntensity: 1.3 } as const;

const motion = (dt: number) => (journey.reduced ? 0 : dt);

/* 01 · IT support: a workstation with a live help-desk queue on screen */
export function Workstation({ accent, hot }: SculptureProps) {
  const tex = useMemo(() => screenTexture(accent), [accent]);
  useEffect(() => () => tex.dispose(), [tex]);
  const screen = useRef<MeshBasicMaterial>(null);
  const g = useRef<Group>(null);
  useFrame((s, dt) => {
    if (screen.current) screen.current.color.setScalar(1.05 + hot.current * 0.9);
    if (g.current && motion(dt)) g.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.35) * 0.12;
  });
  return (
    <group ref={g}>
      <RoundedBox args={[1.3, 0.82, 0.07]} radius={0.03} smoothness={3} position={[0, 1.08, 0]} castShadow>
        <meshStandardMaterial {...METAL} />
      </RoundedBox>
      <mesh position={[0, 1.08, 0.037]}>
        <planeGeometry args={[1.21, 0.72]} />
        <meshBasicMaterial ref={screen} map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.5, -0.06]} castShadow>
        <cylinderGeometry args={[0.035, 0.045, 0.62, 16]} />
        <meshStandardMaterial {...METAL_LIGHT} />
      </mesh>
      <mesh position={[0, 0.02, -0.06]} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.32, 0.035, 48]} />
        <meshStandardMaterial {...METAL_LIGHT} />
      </mesh>
      <RoundedBox args={[0.92, 0.035, 0.3]} radius={0.012} position={[0, 0.03, 0.5]} castShadow receiveShadow>
        <meshStandardMaterial {...METAL} />
      </RoundedBox>
      <mesh position={[0, 0.05, 0.5]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[0.84, 0.22]} />
        <meshBasicMaterial color={glow(accent, 0.35)} transparent opacity={0.35} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* 02 · Systems engineering: the layer stack (app, database, OS, network), lit from within */
export function LayerStack({ accent, hot }: SculptureProps) {
  const plates = useRef<(Group | null)[]>([]);
  const lights = useRef<(MeshBasicMaterial | null)[]>([]);
  const t = useRef(0);
  const cols = useMemo(() => [accent, "#59c8f2", "#6aa8ff", "#f0b46a"], [accent]);
  useFrame((_, dt) => {
    t.current += motion(dt);
    const h = hot.current;
    plates.current.forEach((p, k) => {
      if (!p) return;
      const gap = 0.27 + h * 0.09 + Math.sin(t.current * 1.1 + k * 0.9) * 0.018;
      p.position.y = 0.32 + k * gap;
      p.rotation.y = k * 0.16 + Math.sin(t.current * 0.4 + k) * 0.06;
    });
    lights.current.forEach((m, k) => m?.color.copy(glow(cols[k], 1.4 + h * 2.2)));
  });
  return (
    <group>
      {cols.map((c, k) => (
        <group key={k} ref={(el) => void (plates.current[k] = el)}>
          <RoundedBox args={[1.12 - k * 0.08, 0.085, 1.12 - k * 0.08]} radius={0.03} smoothness={3} castShadow receiveShadow>
            <meshStandardMaterial {...(k % 2 ? METAL_LIGHT : METAL)} />
          </RoundedBox>
          <mesh position={[0, -0.06, 0]}>
            <boxGeometry args={[1.0 - k * 0.08, 0.014, 1.0 - k * 0.08]} />
            <meshBasicMaterial ref={(el) => void (lights.current[k] = el)} color={glow(c, 1.4)} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* 03 · Networking: a mesh of nodes with packets moving along the links */
const PHI = (1 + Math.sqrt(5)) / 2;
const ICO: Vector3[] = [
  [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
  [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
  [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
].map(([x, y, z]) => new Vector3(x, y, z).multiplyScalar(0.4));
const ICO_EDGES: [number, number][] = [];
for (let a = 0; a < ICO.length; a++) for (let b = a + 1; b < ICO.length; b++) if (Math.abs(ICO[a].distanceTo(ICO[b]) - 0.8) < 0.01) ICO_EDGES.push([a, b]);

export function NetworkMesh({ accent, hot }: SculptureProps) {
  const g = useRef<Group>(null);
  const nodes = useRef<InstancedMesh>(null);
  const pulses = useRef<InstancedMesh>(null);
  const nodeMat = useRef<MeshBasicMaterial>(null);
  const lineGeo = useMemo(() => {
    const geo = new BufferGeometry();
    geo.setAttribute("position", new Float32BufferAttribute(ICO_EDGES.flatMap(([a, b]) => [...ICO[a].toArray(), ...ICO[b].toArray()]), 3));
    return geo;
  }, []);
  useEffect(() => () => lineGeo.dispose(), [lineGeo]);
  const state = useMemo(() => Array.from({ length: 9 }, (_, i) => ({ e: (i * 7) % ICO_EDGES.length, t: (i * 0.37) % 1, dir: i % 2 ? 1 : -1 })), []);
  const tmp = useMemo(() => new Object3D(), []);
  const v = useMemo(() => new Vector3(), []);
  useEffect(() => {
    ICO.forEach((p, i) => {
      tmp.position.copy(p);
      tmp.scale.setScalar(i % 3 === 0 ? 1.4 : 1);
      tmp.updateMatrix();
      nodes.current?.setMatrixAt(i, tmp.matrix);
    });
    if (nodes.current) nodes.current.instanceMatrix.needsUpdate = true;
  }, [tmp]);
  useFrame((_, dt) => {
    const d = motion(dt);
    if (g.current) g.current.rotation.y += d * (0.18 + hot.current * 0.5);
    nodeMat.current?.color.copy(glow(accent, 1.6 + hot.current * 2));
    state.forEach((s, i) => {
      s.t += d * (0.55 + hot.current * 0.8);
      if (s.t >= 1) {
        // hop to a link that shares the vertex we arrived at
        const [a, b] = ICO_EDGES[s.e];
        const at = s.dir > 0 ? b : a;
        const next = ICO_EDGES.map((e, k) => [e, k] as const).filter(([e, k]) => k !== s.e && (e[0] === at || e[1] === at));
        const [e, k] = next[(i + Math.floor(s.t * 97)) % next.length];
        s.e = k;
        s.dir = e[0] === at ? 1 : -1;
        s.t = 0;
      }
      const [a, b] = ICO_EDGES[s.e];
      const f = s.dir > 0 ? s.t : 1 - s.t;
      v.lerpVectors(ICO[a], ICO[b], f);
      tmp.position.copy(v);
      tmp.scale.setScalar(1);
      tmp.updateMatrix();
      pulses.current?.setMatrixAt(i, tmp.matrix);
    });
    if (pulses.current) pulses.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group position={[0, 1.12, 0]}>
      <group ref={g} rotation={[0.35, 0, 0.2]}>
        <lineSegments geometry={lineGeo}>
          <lineBasicMaterial color={glow(accent, 0.9)} transparent opacity={0.55} toneMapped={false} />
        </lineSegments>
        <instancedMesh ref={nodes} args={[undefined, undefined, ICO.length]}>
          <sphereGeometry args={[0.045, 16, 12]} />
          <meshBasicMaterial ref={nodeMat} color={glow(accent, 1.6)} toneMapped={false} />
        </instancedMesh>
        <instancedMesh ref={pulses} args={[undefined, undefined, state.length]}>
          <sphereGeometry args={[0.022, 10, 8]} />
          <meshBasicMaterial color={glow("#ffffff", 3)} toneMapped={false} />
        </instancedMesh>
        <mesh>
          <icosahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial {...METAL_LIGHT} flatShading />
        </mesh>
      </group>
    </group>
  );
}

/* 04 · Virtualisation, servers & security: a rack of hosts inside a rotating guard ring */
export function ServerRack({ accent, hot }: SculptureProps) {
  const leds = useRef<InstancedMesh>(null);
  const ring = useRef<Group>(null);
  const UNITS = 7;
  const PER = 3;
  const tmp = useMemo(() => new Object3D(), []);
  const c = useMemo(() => new Color(), []);
  const clock = useRef(0);
  useEffect(() => {
    for (let u = 0; u < UNITS; u++)
      for (let k = 0; k < PER; k++) {
        tmp.position.set(0.2 + k * 0.055, 0.17 + u * 0.19, 0.335);
        tmp.updateMatrix();
        leds.current?.setMatrixAt(u * PER + k, tmp.matrix);
      }
    if (leds.current) leds.current.instanceMatrix.needsUpdate = true;
  }, [tmp]);
  useFrame((_, dt) => {
    const d = motion(dt);
    clock.current += d;
    if (ring.current) ring.current.rotation.y += d * (0.3 + hot.current * 0.6);
    const L = leds.current;
    if (!L) return;
    const tick = Math.floor(clock.current * 6);
    for (let i = 0; i < UNITS * PER; i++) {
      const k = i % PER;
      const on = k === 0 ? 1 : ((tick + i * 13) % (5 + k * 2)) > 1 ? 1 : 0.15;
      c.set(k === 2 && i % 9 === 2 ? "#f0b46a" : accent).multiplyScalar((1.2 + hot.current * 1.5) * on);
      L.setColorAt(i, c);
    }
    if (L.instanceColor) L.instanceColor.needsUpdate = true;
  });
  return (
    <group>
      <RoundedBox args={[0.8, 1.52, 0.64]} radius={0.025} smoothness={3} position={[0, 0.78, 0]} castShadow receiveShadow>
        <meshStandardMaterial {...METAL} />
      </RoundedBox>
      {Array.from({ length: UNITS }, (_, u) => (
        <RoundedBox key={u} args={[0.72, 0.15, 0.04]} radius={0.01} position={[0, 0.17 + u * 0.19, 0.32]} castShadow>
          <meshStandardMaterial {...METAL_LIGHT} />
        </RoundedBox>
      ))}
      <instancedMesh ref={leds} args={[undefined, undefined, UNITS * PER]}>
        <boxGeometry args={[0.028, 0.028, 0.012]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <group ref={ring} position={[0, 0.85, 0]} rotation={[0.18, 0, -0.12]}>
        {[0, 1, 2].map((k) => (
          <mesh key={k} rotation={[Math.PI / 2, 0, (k * Math.PI * 2) / 3]}>
            <torusGeometry args={[0.92, 0.011, 8, 80, 1.65]} />
            <meshBasicMaterial color={glow(accent, 1.8)} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* 05 · DevOps & automation: the build → deploy → monitor loop, with a running job on it */
class Lemniscate extends Curve<Vector3> {
  constructor(private a = 0.78) {
    super();
  }
  getPoint(t: number, target = new Vector3()) {
    const u = t * Math.PI * 2;
    const s = Math.sin(u);
    const c = Math.cos(u);
    const d = 1 + s * s;
    return target.set((this.a * c) / d, (this.a * s * c) / d, 0.12 * s);
  }
}

export function DevOpsLoop({ accent, hot }: SculptureProps) {
  const curve = useMemo(() => new Lemniscate(), []);
  const g = useRef<Group>(null);
  const beads = useRef<(Mesh | null)[]>([]);
  const p = useRef(0);
  const v = useMemo(() => new Vector3(), []);
  useFrame((_, dt) => {
    const d = motion(dt);
    p.current = (p.current + d * (0.12 + hot.current * 0.25)) % 1;
    if (g.current) g.current.rotation.y += d * 0.15;
    beads.current.forEach((b, k) => {
      if (!b) return;
      curve.getPoint((p.current - k * 0.014 + 1) % 1, v);
      b.position.copy(v);
    });
  });
  return (
    <group position={[0, 1.08, 0]}>
      <group ref={g}>
        <mesh castShadow>
          <tubeGeometry args={[curve, 220, 0.05, 14, true]} />
          <meshStandardMaterial {...METAL_LIGHT} emissive={accent} emissiveIntensity={0.18} />
        </mesh>
        {Array.from({ length: 7 }, (_, k) => (
          <mesh key={k} ref={(el) => void (beads.current[k] = el)} scale={1 - k * 0.12}>
            <sphereGeometry args={[0.062, 16, 12]} />
            <meshBasicMaterial color={glow(k ? accent : "#ffffff", 2.6 - k * 0.3)} toneMapped={false} transparent opacity={1 - k * 0.12} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* 06 · ITCore: the product's logo inside a glass cube, with help-desk tickets orbiting it */
function ItcoreLogo({ hot }: { hot: RefObject<number> }) {
  const tex = useTexture("/itcore-logo.png");
  const mat = useRef<MeshBasicMaterial>(null);
  const g = useRef<Group>(null);
  useFrame((s) => {
    mat.current?.color.setScalar(0.88 + hot.current * 0.3);
    if (g.current && !journey.reduced) g.current.position.y = Math.sin(s.clock.elapsedTime * 1.3) * 0.03;
  });
  return (
    <Billboard>
      <group ref={g}>
        <mesh>
          <planeGeometry args={[0.66, 0.66]} />
          <meshBasicMaterial ref={mat} map={tex} transparent alphaTest={0.02} toneMapped={false} depthWrite={false} />
        </mesh>
      </group>
    </Billboard>
  );
}

export function ProductCore({ accent, hot }: SculptureProps) {
  const cube = useRef<Group>(null);
  const cards = useRef<Group>(null);
  useFrame((_, dt) => {
    const d = motion(dt);
    if (cube.current) {
      cube.current.rotation.y += d * 0.22;
      cube.current.rotation.x = 0.45;
      cube.current.rotation.z = 0.62;
    }
    if (cards.current) cards.current.rotation.y -= d * (0.25 + hot.current * 0.35);
  });
  return (
    <group position={[0, 1.12, 0]}>
      <group ref={cube}>
        <mesh>
          <boxGeometry args={[0.8, 0.8, 0.8]} />
          <meshPhysicalMaterial color="#9fdbe0" metalness={0.1} roughness={0.08} transparent opacity={0.1} clearcoat={1} envMapIntensity={1.6} depthWrite={false} />
          <Edges color={glow(accent, 1.3)} lineWidth={1.4} />
        </mesh>
      </group>
      <Suspense fallback={null}>
        <ItcoreLogo hot={hot} />
      </Suspense>
      <group ref={cards}>
        {[0, 1, 2].map((k) => {
          const a = (k * Math.PI * 2) / 3;
          return (
            <group key={k} position={[Math.cos(a) * 0.98, (k - 1) * 0.16, Math.sin(a) * 0.98]} rotation={[0, -a + Math.PI / 2, 0]}>
              <RoundedBox args={[0.5, 0.32, 0.022]} radius={0.02} castShadow>
                <meshStandardMaterial {...METAL_LIGHT} />
              </RoundedBox>
              <mesh position={[-0.09, 0.07, 0.013]}>
                <planeGeometry args={[0.24, 0.035]} />
                <meshBasicMaterial color={glow("#e6f6f8", 0.9)} toneMapped={false} />
              </mesh>
              <mesh position={[-0.05, -0.02, 0.013]}>
                <planeGeometry args={[0.32, 0.02]} />
                <meshBasicMaterial color={glow("#e6f6f8", 0.35)} toneMapped={false} />
              </mesh>
              <mesh position={[0.18, 0.07, 0.013]}>
                <circleGeometry args={[0.022, 16]} />
                <meshBasicMaterial color={glow(k === 1 ? "#f0b46a" : accent, 2.2)} toneMapped={false} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

/* 07 · What's next: a beacon at the top of the climb */
export function Beacon({ accent, hot }: SculptureProps) {
  const orb = useRef<Mesh>(null);
  const halo = useRef<Group>(null);
  const beam = useRef<MeshBasicMaterial>(null);
  const tex = useMemo(() => beamTexture(), []);
  useEffect(() => () => tex.dispose(), [tex]);
  const bands = [0.35, 0.95, 1.55];
  const H = 2.3;
  const rAt = (y: number) => 0.3 + (0.05 - 0.3) * (y / H);
  useFrame((s, dt) => {
    const d = motion(dt);
    const t = s.clock.elapsedTime;
    if (orb.current) {
      orb.current.rotation.y += d * 0.8;
      if (d) orb.current.position.y = 2.62 + Math.sin(t * 1.2) * 0.05;
    }
    if (halo.current) halo.current.rotation.z += d * 0.4;
    if (beam.current) beam.current.opacity = 0.16 + hot.current * 0.12;
  });
  return (
    <group>
      <mesh position={[0, H / 2, 0]} rotation-y={Math.PI / 4} castShadow receiveShadow>
        <cylinderGeometry args={[0.05, 0.3, H, 4]} />
        <meshStandardMaterial {...METAL_LIGHT} flatShading />
      </mesh>
      {bands.map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation-y={Math.PI / 4}>
          <cylinderGeometry args={[rAt(y + 0.014) * 1.035, rAt(y - 0.014) * 1.035, 0.028, 4, 1, true]} />
          <meshBasicMaterial color={glow(accent, 2.2)} toneMapped={false} side={DoubleSide} />
        </mesh>
      ))}
      <mesh ref={orb} position={[0, 2.62, 0]}>
        <octahedronGeometry args={[0.11, 0]} />
        <meshBasicMaterial color={glow(accent, 3.2)} toneMapped={false} />
      </mesh>
      <group position={[0, 2.62, 0]} rotation={[Math.PI / 2.4, 0, 0]}>
        <group ref={halo}>
          <mesh>
            <torusGeometry args={[0.42, 0.008, 8, 96, Math.PI * 1.6]} />
            <meshBasicMaterial color={glow(accent, 1.6)} toneMapped={false} />
          </mesh>
        </group>
      </group>
      <mesh position={[0, 2.62 + 3.6, 0]}>
        <cylinderGeometry args={[0.55, 0.035, 7.2, 32, 1, true]} />
        <meshBasicMaterial
          ref={beam}
          color={glow(accent, 1.2)}
          alphaMap={tex}
          transparent
          opacity={0.16}
          blending={AdditiveBlending}
          depthWrite={false}
          side={DoubleSide}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

export const SCULPTURES = [Workstation, LayerStack, NetworkMesh, ServerRack, DevOpsLoop, ProductCore, Beacon];
