"use client";

// Exhibition objects: a mirrorless stills camera, a cinema camera, a quadcopter and a dot globe.

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { WARM, type CreativeMaterials } from "./materials";

type P = { m: CreativeMaterials; shadows?: boolean };

function useRounded(w: number, h: number, d: number, r: number) {
  const g = useMemo(() => new RoundedBoxGeometry(w, h, d, 3, r), [w, h, d, r]);
  useEffect(() => () => g.dispose(), [g]);
  return g;
}

/* ------------------------------------------------------------------ */
/* Stills camera                                                       */
/* ------------------------------------------------------------------ */

export function StillsCamera({ m, shadows }: P) {
  const body = useRounded(0.13, 0.082, 0.048, 0.008);
  const grip = useRounded(0.032, 0.08, 0.03, 0.01);
  const hump = useRounded(0.05, 0.03, 0.04, 0.006);
  return (
    <group>
      <mesh geometry={body} material={m.plastic} castShadow={shadows} />
      <mesh geometry={grip} material={m.rubber} position={[0.047, -0.002, 0.022]} />
      <mesh geometry={hump} material={m.plastic} position={[0, 0.05, -0.002]} />
      {[-0.042, 0.04].map((x) => (
        <mesh key={x} material={m.satin} position={[x, 0.047, 0]}>
          <cylinderGeometry args={[0.011, 0.011, 0.01, 24]} />
        </mesh>
      ))}
      {/* lens */}
      <group position={[-0.006, -0.002, 0.024]} rotation-x={Math.PI / 2}>
        <mesh material={m.satin} position-y={0.008}>
          <cylinderGeometry args={[0.031, 0.031, 0.016, 40]} />
        </mesh>
        <mesh material={m.rubber} position-y={0.036}>
          <cylinderGeometry args={[0.033, 0.033, 0.04, 40]} />
        </mesh>
        <mesh material={m.plastic} position-y={0.068}>
          <cylinderGeometry args={[0.034, 0.032, 0.024, 40]} />
        </mesh>
        <mesh material={m.glass} position-y={0.0805} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[0.027, 40]} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Cinema camera                                                       */
/* ------------------------------------------------------------------ */

export function CinemaCamera({ m, shadows }: P) {
  const body = useRounded(0.11, 0.12, 0.19, 0.01);
  const monitor = useRounded(0.012, 0.07, 0.11, 0.004);
  return (
    <group>
      <mesh geometry={body} material={m.plastic} castShadow={shadows} />
      {/* lens */}
      <group position={[0, -0.005, 0.095]} rotation-x={Math.PI / 2}>
        <mesh material={m.satin} position-y={0.03}>
          <cylinderGeometry args={[0.036, 0.036, 0.06, 40]} />
        </mesh>
        <mesh material={m.plastic} position-y={0.085}>
          <cylinderGeometry args={[0.04, 0.038, 0.05, 40]} />
        </mesh>
        <mesh material={m.glass} position-y={0.1105} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[0.033, 40]} />
        </mesh>
      </group>
      {/* top handle */}
      <mesh material={m.satin} position={[0, 0.1, 0]}>
        <boxGeometry args={[0.022, 0.016, 0.17]} />
      </mesh>
      {[-0.06, 0.06].map((z) => (
        <mesh key={z} material={m.satin} position={[0, 0.075, z]}>
          <boxGeometry args={[0.016, 0.034, 0.016]} />
        </mesh>
      ))}
      {/* side monitor */}
      <mesh geometry={monitor} material={m.plastic} position={[-0.075, 0.03, 0]} />
      <mesh material={m.glass} position={[-0.0815, 0.03, 0]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[0.1, 0.06]} />
      </mesh>
      <mesh material={m.red} position={[0.056, 0.045, 0.07]}>
        <sphereGeometry args={[0.003, 8, 6]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Quadcopter                                                          */
/* ------------------------------------------------------------------ */

const MOTORS: [number, number][] = [
  [0.17, 0.15],
  [-0.17, 0.15],
  [0.17, -0.15],
  [-0.17, -0.15],
];

/** `spin` is read every frame: 0 = props parked, 1 = flying. */
export function Drone({ m, shadows, spin }: P & { spin?: { current: number } }) {
  const body = useRounded(0.11, 0.06, 0.21, 0.02);
  const shell = useRounded(0.092, 0.02, 0.15, 0.008);
  const cam = useRounded(0.036, 0.032, 0.032, 0.006);
  const props = useRef<(THREE.Group | null)[]>([]);
  const speed = useRef(0);
  const disc = useMemo(() => new THREE.MeshBasicMaterial({ color: "#c9ccd2", transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), []);
  useEffect(() => () => disc.dispose(), [disc]);

  useFrame((_, dt) => {
    const target = spin?.current ?? 0;
    speed.current = THREE.MathUtils.lerp(speed.current, target, 1 - Math.exp(-2.5 * dt));
    const s = speed.current;
    props.current.forEach((p, i) => {
      if (!p) return;
      p.rotation.y += (i % 2 ? -1 : 1) * s * 38 * Math.min(dt, 0.05);
      const blades = p.children[0] as THREE.Object3D;
      blades.visible = s < 0.85;
    });
    disc.opacity = Math.max(0, (s - 0.35) * 0.22);
  });

  return (
    <group>
      <mesh geometry={body} material={m.plastic} castShadow={shadows} />
      <mesh geometry={shell} material={m.plasticLight} position={[0, 0.035, -0.01]} />
      {MOTORS.map(([x, z], i) => {
        const len = Math.hypot(x, z);
        return (
          <group key={i}>
            <mesh material={m.plastic} position={[x / 2, 0.012, z / 2]} rotation-y={Math.atan2(x, z)} castShadow={shadows}>
              <boxGeometry args={[0.022, 0.016, len]} />
            </mesh>
            <mesh material={m.satin} position={[x, 0.03, z]} castShadow={shadows}>
              <cylinderGeometry args={[0.019, 0.019, 0.026, 24]} />
            </mesh>
            <mesh material={m.plastic} position={[x, -0.025, z]}>
              <cylinderGeometry args={[0.005, 0.004, 0.05, 8]} />
            </mesh>
            <mesh material={z > 0 ? m.warm : m.red} position={[x, 0.008, z + (z > 0 ? 0.02 : -0.02)]}>
              <sphereGeometry args={[0.0035, 8, 6]} />
            </mesh>
            <group ref={(el) => void (props.current[i] = el)} position={[x, 0.047, z]} rotation-y={i * 0.7}>
              <group>
                <mesh material={m.rubber} rotation-x={0.08}>
                  <boxGeometry args={[0.21, 0.0025, 0.02]} />
                </mesh>
                <mesh material={m.satin}>
                  <cylinderGeometry args={[0.008, 0.008, 0.008, 12]} />
                </mesh>
              </group>
              <mesh material={disc} rotation-x={-Math.PI / 2}>
                <circleGeometry args={[0.105, 40]} />
              </mesh>
            </group>
          </group>
        );
      })}
      {/* gimbal and camera under the nose */}
      <group position={[0, -0.04, 0.1]}>
        <mesh material={m.satin} position={[0, 0.01, -0.01]}>
          <boxGeometry args={[0.012, 0.02, 0.012]} />
        </mesh>
        <mesh geometry={cam} material={m.plastic} position-y={-0.012} />
        <mesh material={m.glass} position={[0, -0.012, 0.0165]}>
          <circleGeometry args={[0.009, 24]} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Dot globe                                                           */
/* ------------------------------------------------------------------ */

const D2R = Math.PI / 180;

/** Same convention everywhere: lng 0 faces +z, north is +y. */
export function latLngToVec(lat: number, lng: number, r: number): THREE.Vector3 {
  const phi = lat * D2R;
  const lam = lng * D2R;
  return new THREE.Vector3(r * Math.cos(phi) * Math.sin(lam), r * Math.sin(phi), r * Math.cos(phi) * Math.cos(lam));
}

/** Land dots sampled from the equirectangular mask. Resolves on the client only. */
function useLandDots(step: number) {
  const [geo, setGeo] = useState<THREE.BufferGeometry | null>(null);
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.src = "/images/beyond/earth-mask.png";
    img.onload = () => {
      if (cancelled) return;
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(img, 0, 0);
      const { data, width, height } = ctx.getImageData(0, 0, c.width, c.height);
      const pts: number[] = [];
      for (let lat = -84; lat <= 84; lat += step) {
        const ring = Math.max(1, Math.round((360 / step) * Math.cos(lat * D2R)));
        for (let k = 0; k < ring; k++) {
          const lng = -180 + (k + 0.5) * (360 / ring);
          const px = Math.min(width - 1, Math.floor(((lng + 180) / 360) * width));
          const py = Math.min(height - 1, Math.floor(((90 - lat) / 180) * height));
          if (data[(py * width + px) * 4] > 127) {
            const v = latLngToVec(lat, lng, 1);
            pts.push(v.x, v.y, v.z);
          }
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      setGeo(g);
    };
    return () => {
      cancelled = true;
    };
  }, [step]);
  useEffect(() => () => geo?.dispose(), [geo]);
  return geo;
}

const rimShader = {
  uniforms: { color: { value: new THREE.Color(WARM) }, strength: { value: 0.4 } },
  vertexShader: /* glsl */ `
    varying vec3 vN; varying vec3 vV;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vN = normalize(normalMatrix * normal);
      vV = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 color; uniform float strength;
    varying vec3 vN; varying vec3 vV;
    void main() {
      float f = pow(1.0 - abs(dot(vN, vV)), 5.0);
      gl_FragColor = vec4(color, f * strength);
    }`,
};

export type GlobeMarker = { id: string; lat: number; lng: number; kind: "home" | "visited"; label: string };

export function Globe({
  radius = 1,
  step = 1.6,
  markers = [],
  selected,
  onSelect,
  routes = [],
  dotSize = 0.012,
}: {
  radius?: number;
  step?: number;
  markers?: GlobeMarker[];
  selected?: string | null;
  onSelect?: (id: string) => void;
  routes?: [number, number][][];
  dotSize?: number;
}) {
  const land = useLandDots(step);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => void invalidate(), [land, invalidate]);

  const parts = useMemo(() => {
    const sphere = new THREE.SphereGeometry(0.995, 64, 48);
    const rim = new THREE.SphereGeometry(1.012, 64, 48);
    const lines: number[] = [];
    for (let lat = -60; lat <= 60; lat += 30)
      for (let lng = 0; lng < 360; lng += 4) {
        const a = latLngToVec(lat, lng, 1.001);
        const b = latLngToVec(lat, lng + 4, 1.001);
        lines.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    for (let lng = 0; lng < 360; lng += 30)
      for (let lat = -88; lat < 88; lat += 4) {
        const a = latLngToVec(lat, lng, 1.001);
        const b = latLngToVec(lat + 4, lng, 1.001);
        lines.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    const grat = new THREE.BufferGeometry();
    grat.setAttribute("position", new THREE.Float32BufferAttribute(lines, 3));
    const arcs = routes.map((stops) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < stops.length - 1; i++) {
        const a = latLngToVec(stops[i][0], stops[i][1], 1);
        const b = latLngToVec(stops[i + 1][0], stops[i + 1][1], 1);
        const mid = a.clone().add(b).normalize().multiplyScalar(1 + a.distanceTo(b) * 0.25);
        pts.push(...new THREE.QuadraticBezierCurve3(a, mid, b).getPoints(32));
      }
      return new THREE.BufferGeometry().setFromPoints(pts);
    });
    return { sphere, rim, grat, arcs };
  }, [routes]);
  useEffect(
    () => () => {
      parts.sphere.dispose();
      parts.rim.dispose();
      parts.grat.dispose();
      parts.arcs.forEach((a) => a.dispose());
    },
    [parts],
  );
  const mats = useMemo(
    () => ({
      ocean: new THREE.MeshStandardMaterial({ color: "#0b0d11", roughness: 0.62, metalness: 0.35 }),
      dots: new THREE.PointsMaterial({ color: "#c9ccd3", size: dotSize, sizeAttenuation: true }),
      grat: new THREE.LineBasicMaterial({ color: "#8a909a", transparent: true, opacity: 0.12 }),
      rim: new THREE.ShaderMaterial({ ...rimShader, uniforms: THREE.UniformsUtils.clone(rimShader.uniforms), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
      route: new THREE.LineBasicMaterial({ color: WARM, transparent: true, opacity: 0.8 }),
    }),
    [dotSize],
  );
  useEffect(() => () => Object.values(mats).forEach((x) => x.dispose()), [mats]);
  const arcLines = useMemo(() => parts.arcs.map((g) => new THREE.Line(g, mats.route)), [parts, mats]);

  return (
    <group scale={radius}>
      <mesh geometry={parts.sphere} material={mats.ocean} />
      {land && <points geometry={land} material={mats.dots} />}
      <lineSegments geometry={parts.grat} material={mats.grat} />
      <mesh geometry={parts.rim} material={mats.rim} />
      {arcLines.map((l, i) => (
        <primitive key={i} object={l} />
      ))}
      {markers.map((mk) => (
        <Marker key={mk.id} marker={mk} active={selected === mk.id} onSelect={onSelect} />
      ))}
    </group>
  );
}

function Marker({ marker, active, onSelect }: { marker: GlobeMarker; active: boolean; onSelect?: (id: string) => void }) {
  const ring = useRef<THREE.Mesh>(null);
  const pos = useMemo(() => latLngToVec(marker.lat, marker.lng, 1.004), [marker.lat, marker.lng]);
  const quat = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), pos.clone().normalize()), [pos]);
  useFrame(({ clock }) => {
    if (!ring.current) return;
    const t = active ? 1 + ((clock.elapsedTime * 0.8) % 1) * 1.6 : 1;
    ring.current.scale.setScalar(t);
    (ring.current.material as THREE.MeshBasicMaterial).opacity = active ? 1 - (t - 1) / 1.6 : 0.55;
  });
  const home = marker.kind === "home";
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect?.(marker.id);
  };
  return (
    <group position={pos} quaternion={quat}>
      <mesh
        onClick={click}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        <circleGeometry args={[0.05, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh>
        <circleGeometry args={[home ? 0.016 : 0.012, 24]} />
        <meshBasicMaterial color={WARM} toneMapped={false} />
      </mesh>
      <mesh ref={ring}>
        <ringGeometry args={[home ? 0.026 : 0.02, home ? 0.031 : 0.024, 40]} />
        <meshBasicMaterial color={WARM} transparent opacity={0.55} toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
}
