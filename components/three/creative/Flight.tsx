"use client";

// The drone's own camera: a simulated flight over a steppe valley.
// The terrain repeats every PERIOD units and the camera wraps inside one tile, so the flight never
// reaches an edge and nothing is rebuilt while flying. Fog hides the end of the mesh. 1 unit = 10 m.

import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { damp } from "../kit";
import type { CreativeControl } from "./CreativeCanvas";

const PERIOD = 64;
const FOG_FAR = 42;
const SPAN = PERIOD + FOG_FAR * 2;
const HAZE = "#b9c6cf";
const CRUISE_ALT = 2.6;
const CRUISE_SPEED = 0.9;
const TAU = Math.PI * 2;

const mod = (a: number, n: number) => ((a % n) + n) % n;
const hash = (x: number, y: number, s: number) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Value noise with `n` cells per period, so it tiles. */
function noise(x: number, z: number, n: number) {
  const u = (x / PERIOD) * n;
  const v = (z / PERIOD) * n;
  const xi = Math.floor(u);
  const zi = Math.floor(v);
  const fx = u - xi;
  const fz = v - zi;
  const sx = fx * fx * (3 - 2 * fx);
  const sz = fz * fz * (3 - 2 * fz);
  const at = (i: number, j: number) => hash(mod(i, n), mod(j, n), n);
  return THREE.MathUtils.lerp(
    THREE.MathUtils.lerp(at(xi, zi), at(xi + 1, zi), sx),
    THREE.MathUtils.lerp(at(xi, zi + 1), at(xi + 1, zi + 1), sx),
    sz,
  );
}

const riverX = (z: number) => 4 * Math.sin((z / PERIOD) * TAU) + 1.6 * Math.sin((z / PERIOD) * TAU * 3 + 1);

function heightAt(x: number, z: number) {
  const d = Math.abs(mod(x - riverX(z) + PERIOD / 2, PERIOD) - PERIOD / 2);
  const f = noise(x, z, 6) * 0.55 + noise(x, z, 13) * 0.27 + noise(x, z, 27) * 0.12 + noise(x, z, 54) * 0.06;
  const bank = THREE.MathUtils.smoothstep(d, 0.5, 2);
  const hills = THREE.MathUtils.smoothstep(d, 2, 18);
  return -0.25 + bank * (0.4 + f * 0.35) + hills * f * f * 15;
}
/** What the drone sees below it: land or the water surface. */
const surfaceAt = (x: number, z: number) => Math.max(0, heightAt(x, z));

function buildTerrain(segments: number) {
  const g = new THREE.PlaneGeometry(SPAN, SPAN, segments, segments);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, heightAt(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const n = g.attributes.normal;
  const colors = new Float32Array(p.count * 3);
  const grass = new THREE.Color("#66733a");
  const dry = new THREE.Color("#a08d52");
  const rock = new THREE.Color("#6d665c");
  const sand = new THREE.Color("#a5977a");
  const snow = new THREE.Color("#e9edf0");
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const grain = noise(x, z, 90);
    c.copy(grass).lerp(dry, THREE.MathUtils.clamp(noise(x, z, 17) * 0.8 + y * 0.07 + (grain - 0.5) * 0.4, 0, 1));
    c.lerp(sand, 1 - THREE.MathUtils.smoothstep(y, 0.02, 0.2));
    c.lerp(rock, THREE.MathUtils.smoothstep(1 - n.getY(i), 0.12, 0.35));
    c.lerp(snow, THREE.MathUtils.smoothstep(y + (grain - 0.5) * 1.2, 5.6, 7));
    c.toArray(colors, i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return g;
}

/** Repeats points from one tile over the whole mesh. */
function repeat(points: { x: number; z: number; s: number }[]) {
  const out: { x: number; z: number; s: number }[] = [];
  for (const p of points)
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const x = p.x + i * PERIOD;
        const z = p.z + j * PERIOD;
        if (Math.abs(x) < SPAN / 2 && Math.abs(z) < SPAN / 2) out.push({ x, z, s: p.s });
      }
  return out;
}

function scatterTrees(tries: number) {
  const pts: { x: number; z: number; s: number }[] = [];
  for (let i = 0; i < tries; i++) {
    const x = (hash(i, 1, 3) - 0.5) * PERIOD;
    const z = (hash(i, 2, 5) - 0.5) * PERIOD;
    const y = heightAt(x, z);
    if (y > 0.25 && y < 4.2 && noise(x, z, 11) > 0.54) pts.push({ x, z, s: 0.7 + hash(i, 3, 7) * 0.7 });
  }
  return repeat(pts);
}

// small camps beside the river
const CAMPS = repeat(
  [[-9, 3.1], [-9.7, 3.7], [-8.6, 4], [14, -3.2], [14.8, -3.7]].map(([z, off]) => ({ x: riverX(z) + off, z, s: 1 })),
);

function Instances({ points, y, color, children }: { points: { x: number; z: number; s: number }[]; y: number; color: string; children: React.ReactNode }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const o = new THREE.Object3D();
    points.forEach((p, i) => {
      o.position.set(p.x, heightAt(p.x, p.z) + y * p.s, p.z);
      o.scale.setScalar(p.s);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [points, y]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, points.length]} frustumCulled={false}>
      {children}
      <meshLambertMaterial color={color} />
    </instancedMesh>
  );
}

const skyShader = {
  vertexShader: /* glsl */ `
    varying vec3 vDir;
    void main() {
      vDir = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 haze; uniform vec3 zenith;
    varying vec3 vDir;
    void main() {
      float h = normalize(vDir).y;
      gl_FragColor = vec4(mix(haze, zenith, smoothstep(0.02, 0.55, h)), 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export function FlightScene({ high, still, control }: { high: boolean; still: boolean; control?: MutableRefObject<CreativeControl> }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const scene = useThree((s) => s.scene);
  const invalidate = useThree((s) => s.invalidate);
  const sky = useRef<THREE.Mesh>(null);
  const terrain = useMemo(() => buildTerrain(high ? 296 : 160), [high]);
  const trees = useMemo(() => scatterTrees(high ? 3600 : 1400), [high]);
  const uniforms = useMemo(() => ({ haze: { value: new THREE.Color(HAZE) }, zenith: { value: new THREE.Color("#4a7299") } }), []);
  const s = useRef({ x: riverX(4) + 0.6, y: 0, z: 4, yaw: 0, pitch: 0, roll: 0, speed: 0, hud: 0 });

  useEffect(() => () => terrain.dispose(), [terrain]);

  // borrow the shared camera and scene for the flight, then hand them back as they were
  useLayoutEffect(() => {
    const before = { fov: camera.fov, order: camera.rotation.order, bg: scene.background, fog: scene.fog };
    camera.fov = 62;
    camera.rotation.order = "YXZ";
    camera.updateProjectionMatrix();
    scene.background = new THREE.Color(HAZE);
    scene.fog = new THREE.Fog(HAZE, 10, FOG_FAR);
    s.current.y = surfaceAt(s.current.x, s.current.z) + (still ? CRUISE_ALT : 0.3);
    invalidate();
    return () => {
      camera.fov = before.fov;
      camera.rotation.order = before.order;
      camera.updateProjectionMatrix();
      scene.background = before.bg;
      scene.fog = before.fog;
    };
  }, [camera, scene, still, invalidate]);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const f = s.current;
    const c = control?.current;
    const flying = c?.spin ?? 1;
    const prevYaw = f.yaw;
    f.yaw = damp(f.yaw, c?.yaw ?? 0, still ? 60 : 3, d);
    f.pitch = damp(f.pitch, -0.2 + (c?.pitch ?? 0), still ? 60 : 4, d);
    f.speed = still ? 0 : damp(f.speed, flying * CRUISE_SPEED, 1.2, d);
    const turn = d > 0 && !still ? (f.yaw - prevYaw) / d : 0;
    f.roll = damp(f.roll, THREE.MathUtils.clamp(turn * 0.12, -0.14, 0.14), 4, d);

    const dx = -Math.sin(f.yaw);
    const dz = -Math.cos(f.yaw);
    f.x = mod(f.x + dx * f.speed * d + PERIOD / 2, PERIOD) - PERIOD / 2;
    f.z = mod(f.z + dz * f.speed * d + PERIOD / 2, PERIOD) - PERIOD / 2;

    // look ahead so it climbs before a hill, not into it
    const ground = surfaceAt(f.x, f.z);
    let clear = ground;
    if (flying) for (const a of [1, 2, 3, 4]) clear = Math.max(clear, surfaceAt(f.x + dx * a, f.z + dz * a));
    f.y = damp(f.y, clear + (flying ? CRUISE_ALT : 0.12), still ? 60 : 0.9, d);
    f.y = Math.max(f.y, ground + 0.12);

    camera.position.set(f.x, f.y, f.z);
    camera.rotation.set(f.pitch, f.yaw, f.roll);
    sky.current?.position.copy(camera.position);

    f.hud += dt;
    if (still || f.hud > 0.12) {
      f.hud = 0;
      const heading = Math.round(mod(-f.yaw * (180 / Math.PI), 360)) % 360;
      c?.onTelemetry?.({ alt: (f.y - ground) * 10, speed: f.speed * 10, heading, tilt: Math.round(f.pitch * (180 / Math.PI)) });
    }
  });

  return (
    <>
      <hemisphereLight args={["#c9dbea", "#5d5338", 1.3]} />
      <directionalLight position={[-6, 5, -3]} intensity={2.6} color="#ffe2b8" />
      <mesh ref={sky} renderOrder={-1} frustumCulled={false}>
        <sphereGeometry args={[50, 32, 16]} />
        <shaderMaterial args={[{ ...skyShader, uniforms }]} side={THREE.BackSide} depthWrite={false} fog={false} />
      </mesh>
      <mesh geometry={terrain}>
        <meshLambertMaterial vertexColors />
      </mesh>
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[SPAN, SPAN]} />
        <meshStandardMaterial color="#3f6274" roughness={0.3} metalness={0.1} />
      </mesh>
      <Instances points={trees} y={0.2} color="#34462c">
        <coneGeometry args={[0.12, 0.42, 6]} />
      </Instances>
      <Instances points={CAMPS} y={0.07} color="#eeeae0">
        <cylinderGeometry args={[0.2, 0.2, 0.16, 18]} />
      </Instances>
      <Instances points={CAMPS} y={0.2} color="#d9d2c2">
        <coneGeometry args={[0.22, 0.11, 18]} />
      </Instances>
    </>
  );
}
