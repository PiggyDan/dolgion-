"use client";

// Per-project scenes. Each is small, procedural (no downloads) and sits behind a real
// screenshot: the 3D sets the mood, the screenshot is the evidence.
//   Rack     → ITCore          infrastructure: a server rack, units sliding out for service
//   Arches   → Steppeum Learn  architecture & learning: a colonnade with a stack of lessons
//   Vessel   → ANDURA          commerce: a turned-metal product on a plinth, studio-lit
//   Terrain  → TravelWeb       destination: steppe and ridgelines with a travelling route

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { damp, PALETTE, useMetals, usePointer } from "./kit";
import type { Tier } from "./quality";

type SceneProps = { tier: Tier; still: boolean };

function useDisposeAll(items: { dispose: () => void }[]) {
  useEffect(() => () => items.forEach((i) => i.dispose()), [items]);
}

/** Orbit-ish camera: a base position, slow drift, a little pointer response. */
function useCameraRig(base: [number, number, number], look: [number, number, number], still: boolean, drift = 0.25) {
  const { camera } = useThree();
  const pointer = usePointer();
  const s = useRef({ t: 0, x: 0, y: 0 });
  useFrame((_, dt) => {
    const st = s.current;
    if (!still) st.t += Math.min(dt, 0.1);
    st.x = still ? 0 : damp(st.x, pointer.current.x, 2, dt);
    st.y = still ? 0 : damp(st.y, pointer.current.y, 2, dt);
    camera.position.set(
      base[0] + Math.sin(st.t * 0.16) * drift + st.x * 0.35,
      base[1] - st.y * 0.15,
      base[2] + Math.cos(st.t * 0.16) * drift * 0.4,
    );
    camera.lookAt(look[0], look[1], look[2]);
  });
}

/* ================================================================== */
/* ITCore: rack                                                        */
/* ================================================================== */
export function Rack({ tier, still }: SceneProps) {
  const metals = useMetals(tier);
  const high = tier === "high";
  useCameraRig([2.7, 2.3, 4.8], [0, 1.15, 0], still);

  const U = 9;
  const geo = useMemo(() => {
    const unit = new RoundedBoxGeometry(1.42, 0.2, 0.95, 2, 0.015);
    const vents: THREE.BufferGeometry[] = [];
    for (let k = 0; k < 14; k++) {
      const g = new THREE.BoxGeometry(0.018, 0.11, 0.01);
      g.translate(-0.62 + k * 0.035, 0, 0.48);
      vents.push(g);
    }
    const vent = mergeGeometries(vents)!;
    vents.forEach((g) => g.dispose());
    const lamp = new THREE.BoxGeometry(0.05, 0.02, 0.012);
    lamp.translate(0.58, 0.03, 0.481);
    const bay = new THREE.BoxGeometry(0.32, 0.09, 0.012);
    bay.translate(0.25, 0, 0.481);
    const post = new THREE.BoxGeometry(0.06, 2.75, 0.06);
    post.translate(0, 2.75 / 2, 0);
    const cap = new RoundedBoxGeometry(1.62, 0.07, 1.12, 2, 0.02);
    return { unit, vent, lamp, bay, post, cap };
  }, []);
  useDisposeAll(useMemo(() => Object.values(geo), [geo]));

  const units = useRef<(THREE.Group | null)[]>([]);
  const rack = useRef<THREE.Group>(null);
  const t = useRef(0);
  const serviced = [2, 5, 7];

  useFrame((_, dt) => {
    if (!still) t.current += Math.min(dt, 0.1);
    units.current.forEach((g, k) => {
      if (!g) return;
      const out = serviced.includes(k) && !still ? Math.max(0, Math.sin(t.current * 0.5 + k * 1.7)) * 0.32 : k === 5 ? 0.22 : 0;
      g.position.z = damp(g.position.z, out, 4, Math.min(dt, 0.1));
    });
    if (rack.current) rack.current.rotation.y = -0.38 + (still ? 0 : Math.sin(t.current * 0.1) * 0.08);
  });

  return (
    <group ref={rack}>
      {[
        [0.74, 0.5],
        [-0.74, 0.5],
        [0.74, -0.5],
        [-0.74, -0.5],
      ].map(([x, z]) => (
        <mesh key={`${x}${z}`} geometry={geo.post} material={metals.graphite} position={[x, 0, z]} castShadow={high} />
      ))}
      <mesh geometry={geo.cap} material={metals.steel} position={[0, 2.78, 0]} castShadow={high} receiveShadow={high} />
      <mesh geometry={geo.cap} material={metals.graphite} position={[0, 0.06, 0]} receiveShadow={high} />
      {Array.from({ length: U }, (_, k) => (
        <group key={k} ref={(el) => void (units.current[k] = el)} position={[0, 0.3 + k * 0.27, 0]}>
          <mesh geometry={geo.unit} material={k % 3 === 0 ? metals.graphite : metals.steel} castShadow={high} receiveShadow={high} />
          <mesh geometry={geo.vent} material={metals.graphite} />
          <mesh geometry={geo.bay} material={metals.graphite} />
          <mesh geometry={geo.lamp} material={k % 4 === 1 ? metals.led : metals.ledDim} />
        </group>
      ))}
    </group>
  );
}

/* ================================================================== */
/* Steppeum Learn: colonnade                                           */
/* ================================================================== */
export function Arches({ tier, still }: SceneProps) {
  const metals = useMetals(tier);
  const high = tier === "high";
  const count = high ? 9 : 6;
  const { camera } = useThree();
  const pointer = usePointer();

  const geo = useMemo(() => {
    const outer = new THREE.Shape();
    outer.moveTo(-1.05, 0);
    outer.lineTo(-1.05, 1.75);
    outer.absarc(0, 1.75, 1.05, Math.PI, 0, true);
    outer.lineTo(1.05, 0);
    outer.lineTo(-1.05, 0);
    const hole = new THREE.Path();
    hole.moveTo(-0.78, 0);
    hole.lineTo(0.78, 0);
    hole.lineTo(0.78, 1.75);
    hole.absarc(0, 1.75, 0.78, 0, Math.PI, false);
    hole.lineTo(-0.78, 0);
    outer.holes.push(hole);
    const arch = new THREE.ExtrudeGeometry(outer, { depth: 0.14, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: high ? 40 : 20 });
    arch.translate(0, 0, -0.07);
    const page = new RoundedBoxGeometry(0.62, 0.025, 0.44, 2, 0.008);
    return { arch, page };
  }, [high]);
  useDisposeAll(useMemo(() => Object.values(geo), [geo]));

  const stack = useRef<THREE.Group>(null);
  const s = useRef({ t: 0, x: 0 });

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const st = s.current;
    if (!still) st.t += dt;
    st.x = still ? 0 : damp(st.x, pointer.current.x, 2, dt);
    const dolly = still ? 0 : Math.sin(st.t * 0.12) * 0.6;
    camera.position.set(1.7 + st.x * 0.35, 1.45, 4.6 + dolly);
    camera.lookAt(-0.2, 1.3, -4);
    if (stack.current) {
      stack.current.rotation.y = still ? 0.4 : st.t * 0.18;
      stack.current.position.y = 1.0 + (still ? 0 : Math.sin(st.t * 0.6) * 0.04);
    }
  });

  return (
    <group>
      {Array.from({ length: count }, (_, i) => (
        <mesh key={i} geometry={geo.arch} material={i % 2 ? metals.satin : metals.steel} position={[0, 0, -i * 1.25]} castShadow={high} receiveShadow={high} />
      ))}
      {/* light at the end of the corridor */}
      <pointLight position={[0, 1.6, -count * 1.25]} intensity={18} distance={14} decay={1.6} color={PALETTE.blueSoft} />
      {/* a stack of lessons, turning slowly under the first arch */}
      <group ref={stack} position={[0, 1, -0.9]}>
        {[0, 1, 2, 3, 4].map((k) => (
          <mesh key={k} geometry={geo.page} material={k === 4 ? metals.polished : k % 2 ? metals.graphite : metals.steel} position={[0, k * 0.05, 0]} rotation={[0, k * 0.09, 0]} castShadow={high} />
        ))}
      </group>
    </group>
  );
}

/* ================================================================== */
/* ANDURA: product on a plinth                                         */
/* ================================================================== */
export function Vessel({ tier, still }: SceneProps) {
  const metals = useMetals(tier);
  const high = tier === "high";
  useCameraRig([0.4, 1.7, 4.4], [0, 0.85, 0], still, 0.35);

  const geo = useMemo(() => {
    // turned-metal profile: foot, belly, shoulder, neck, lip
    const pts = [
      [0.0, 0],
      [0.34, 0],
      [0.36, 0.04],
      [0.3, 0.1],
      [0.46, 0.42],
      [0.52, 0.7],
      [0.44, 0.98],
      [0.22, 1.18],
      [0.17, 1.38],
      [0.21, 1.46],
      [0.19, 1.48],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const vessel = new THREE.LatheGeometry(pts, high ? 96 : 48);
    const plinth = new THREE.CylinderGeometry(0.95, 1.0, 0.5, high ? 96 : 48);
    plinth.translate(0, 0.25, 0);
    const ring = new THREE.TorusGeometry(0.32, 0.035, 24, high ? 96 : 48);
    const cyc = new THREE.CylinderGeometry(6, 6, 6, 64, 1, true, -Math.PI * 0.75, Math.PI * 1.5);
    cyc.translate(0, 3, 0);
    return { vessel, plinth, ring, cyc };
  }, [high]);
  useDisposeAll(useMemo(() => Object.values(geo), [geo]));

  const backdrop = useMemo(() => new THREE.MeshStandardMaterial({ color: "#121419", roughness: 0.9, metalness: 0.1, side: THREE.BackSide }), []);
  useEffect(() => () => backdrop.dispose(), [backdrop]);

  const vessel = useRef<THREE.Mesh>(null);
  const t = useRef(0);
  useFrame((_, dt) => {
    if (!still) t.current += Math.min(dt, 0.1);
    if (vessel.current) vessel.current.rotation.y = t.current * 0.25;
  });

  return (
    <group>
      <mesh geometry={geo.cyc} material={backdrop} rotation-y={Math.PI} />
      <mesh geometry={geo.plinth} material={metals.graphite} castShadow={high} receiveShadow={high} />
      <mesh ref={vessel} geometry={geo.vessel} material={metals.polished} position={[0, 0.5, 0]} castShadow={high} />
      <mesh geometry={geo.ring} material={metals.steel} position={[0.68, 0.535, 0.35]} rotation={[Math.PI / 2, 0, 0]} castShadow={high} />
      <spotLight position={[0, 5.5, 1.5]} angle={0.42} penumbra={0.7} intensity={45} distance={12} decay={1.6} color="#eef2ff" castShadow={high} shadow-mapSize={[1024, 1024]} />
    </group>
  );
}

/* ================================================================== */
/* TravelWeb: terrain and route                                        */
/* ================================================================== */
function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function heightAt(x: number, z: number) {
  let h = 0;
  let amp = 1;
  let f = 0.18;
  for (let o = 0; o < 5; o++) {
    const n = 1 - Math.abs(noise(x * f + 11, z * f + 3) * 2 - 1); // ridged
    h += n * n * amp;
    amp *= 0.5;
    f *= 2.1;
  }
  // ridges in the distance, open steppe in front
  const back = THREE.MathUtils.smoothstep(-z, -2, 7);
  return h * (0.35 + 1.6 * back) - 0.4;
}

export function Terrain({ tier, still }: SceneProps) {
  const metals = useMetals(tier);
  const high = tier === "high";
  const seg = high ? 160 : 80;
  useCameraRig([0.6, 2.4, 7.4], [0, 0.6, -2], still, 0.5);

  const geo = useMemo(() => {
    const land = new THREE.PlaneGeometry(22, 22, seg, seg);
    land.rotateX(-Math.PI / 2);
    const pos = land.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) pos.setY(i, heightAt(pos.getX(i), pos.getZ(i)));
    land.computeVertexNormals();
    const stops: [number, number][] = [
      [-3.2, 3.4],
      [-1.2, 1.6],
      [0.6, 0.6],
      [2.2, -1.2],
      [1.0, -3.4],
      [-0.6, -5.2],
    ];
    const curve = new THREE.CatmullRomCurve3(stops.map(([x, z]) => new THREE.Vector3(x, heightAt(x, z) + 0.08, z)));
    // follow the ground closely between the stops
    const dense = curve.getSpacedPoints(160).map((p) => new THREE.Vector3(p.x, heightAt(p.x, p.z) + 0.06, p.z));
    const route = new THREE.CatmullRomCurve3(dense);
    const tube = new THREE.TubeGeometry(route, 320, 0.014, 6, false);
    const pin = new THREE.CylinderGeometry(0.008, 0.008, 0.5, 6);
    pin.translate(0, 0.25, 0);
    const head = new THREE.SphereGeometry(0.045, 16, 12);
    return { land, route, tube, pin, head, stops };
  }, [seg]);
  useEffect(
    () => () => {
      geo.land.dispose();
      geo.tube.dispose();
      geo.pin.dispose();
      geo.head.dispose();
    },
    [geo],
  );

  const wire = useMemo(() => new THREE.MeshBasicMaterial({ color: PALETTE.line, wireframe: true, transparent: true, opacity: 0.05, depthWrite: false }), []);
  const ground = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3a3f47", metalness: 0.75, roughness: 0.55, flatShading: false }), []);
  useEffect(
    () => () => {
      wire.dispose();
      ground.dispose();
    },
    [wire, ground],
  );

  const marker = useRef<THREE.Mesh>(null);
  const t = useRef(0.35);
  useFrame((_, dt) => {
    if (!still) t.current = (t.current + Math.min(dt, 0.1) * 0.045) % 1;
    if (marker.current) {
      const p = geo.route.getPointAt(t.current);
      marker.current.position.set(p.x, p.y + 0.05, p.z);
    }
  });

  return (
    <group>
      <mesh geometry={geo.land} material={ground} receiveShadow={high} castShadow={high} />
      {high && <mesh geometry={geo.land} material={wire} position-y={0.004} />}
      <mesh geometry={geo.tube} material={metals.led} />
      {geo.stops.map(([x, z], i) =>
        i % 2 === 0 || i === geo.stops.length - 1 ? (
          <group key={i} position={[x, heightAt(x, z), z]}>
            <mesh geometry={geo.pin} material={metals.steel} />
            <mesh geometry={geo.head} material={metals.polished} position-y={0.52} />
          </group>
        ) : null,
      )}
      <mesh ref={marker} geometry={geo.head} material={metals.led} scale={1.3} />
    </group>
  );
}
