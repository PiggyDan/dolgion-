"use client";

// One canvas per Beyond Technology chapter. Loaded with next/dynamic (ssr: false) only when
// the chapter nears the viewport; paused when it leaves or the tab is hidden.

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { AdaptiveDpr, damp, Floor, StudioEnvironment, usePointer } from "../kit";
import { isPosterMode, type Tier } from "../quality";
import { Bow, Guitar, Harmonica, Piano, Violin } from "./Instruments";
import { CinemaCamera, Drone, Globe, StillsCamera, type GlobeMarker } from "./Objects";
import { FlightScene } from "./Flight";
import { useCreativeMaterials, WARM, type CreativeMaterials } from "./materials";

export type CreativeScene = "exhibit" | "studio" | "cinema" | "globe" | "drone";

/** metres, metres per second, degrees */
export type Telemetry = { alt: number; speed: number; heading: number; tilt: number };

export type CreativeControl = {
  /** accumulated drag rotation, radians */
  yaw: number;
  pitch: number;
  /** drone propellers: 0 parked, 1 flying */
  spin: number;
  /** drone camera view: live readings for the on-screen display */
  onTelemetry?: (t: Telemetry) => void;
  invalidate?: () => void;
};

export type CreativeCanvasProps = {
  scene: CreativeScene;
  tier: Exclude<Tier, "none">;
  active: boolean;
  still: boolean;
  onReady?: () => void;
  selected?: string | null;
  onSelect?: (id: string) => void;
  onHover?: (id: string | null) => void;
  markers?: GlobeMarker[];
  routes?: [number, number][][];
  control?: MutableRefObject<CreativeControl>;
  /** drone scene only: see through the drone's own camera */
  onboard?: boolean;
};

const BG = "#08090b";

/* ------------------------------------------------------------------ */
/* shared                                                              */
/* ------------------------------------------------------------------ */

function Lights({ shadows, extent = 4 }: { shadows: boolean; extent?: number }) {
  return (
    <>
      <ambientLight intensity={0.07} />
      <directionalLight
        position={[-3.5, 6.5, 4.5]}
        intensity={2.1}
        color="#fff1df"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-extent}
        shadow-camera-right={extent}
        shadow-camera-top={extent}
        shadow-camera-bottom={-extent}
        shadow-camera-near={1}
        shadow-camera-far={20}
      />
      <directionalLight position={[4, 3, -5]} intensity={1.5} color="#d7dcea" />
      <directionalLight position={[4, 1.2, 5]} intensity={0.3} color="#f3efe8" />
    </>
  );
}

/** Eases the camera to a view, with a little pointer parallax. Snaps when motion is reduced. */
function CameraRig({ pos, look, still, parallax = 0.18 }: { pos: THREE.Vector3Tuple; look: THREE.Vector3Tuple; still: boolean; parallax?: number }) {
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  const pointer = usePointer();
  const cur = useRef({ pos: new THREE.Vector3(...pos), look: new THREE.Vector3(...look), first: true });
  const target = useMemo(() => ({ pos: new THREE.Vector3(...pos), look: new THREE.Vector3(...look) }), [pos, look]);

  useEffect(() => {
    if (still || cur.current.first) {
      cur.current.pos.copy(target.pos);
      cur.current.look.copy(target.look);
      cur.current.first = false;
      camera.position.copy(target.pos);
      camera.lookAt(target.look);
      invalidate();
    }
  }, [target, still, camera, invalidate]);

  useFrame((_, dt) => {
    if (still) return;
    const d = Math.min(dt, 0.05);
    const c = cur.current;
    c.pos.x = damp(c.pos.x, target.pos.x + pointer.current.x * parallax, 2.4, d);
    c.pos.y = damp(c.pos.y, target.pos.y - pointer.current.y * parallax * 0.5, 2.4, d);
    c.pos.z = damp(c.pos.z, target.pos.z, 2.4, d);
    c.look.lerp(target.look, 1 - Math.exp(-3 * d));
    camera.position.copy(c.pos);
    camera.lookAt(c.look);
  });
  return null;
}

/** A warm spot that glides to whatever is selected. */
function FollowSpot({ at, intensity = 30, shadows }: { at: THREE.Vector3Tuple; intensity?: number; shadows: boolean }) {
  const light = useRef<THREE.SpotLight>(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  const goal = useMemo(() => new THREE.Vector3(...at), [at]);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (light.current) light.current.target = target;
  }, [target]);
  useEffect(() => void invalidate(), [goal, invalidate]);
  useFrame((_, dt) => {
    target.position.lerp(goal, 1 - Math.exp(-4 * Math.min(dt, 0.05)));
    target.updateMatrixWorld();
    if (light.current) light.current.position.set(target.position.x + 0.6, 4.2, target.position.z + 1.4);
  });
  return (
    <>
      <primitive object={target} />
      <spotLight ref={light} angle={0.32} penumbra={0.85} intensity={intensity} distance={9} decay={1.6} color="#fff3e2" castShadow={shadows} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
    </>
  );
}

function Plinth({ m, size, shadows }: { m: CreativeMaterials; size: [number, number, number]; shadows: boolean }) {
  return (
    <mesh material={m.plinth} position-y={size[1] / 2} castShadow={shadows} receiveShadow={shadows}>
      <boxGeometry args={size} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Exhibition: five disciplines on plinths                             */
/* ------------------------------------------------------------------ */

const PLINTH_H = 0.62;
const EXHIBIT_KEYS = ["music", "photography", "film", "travel", "drone"] as const;

function ExhibitObject({ k, m, shadows }: { k: (typeof EXHIBIT_KEYS)[number]; m: CreativeMaterials; shadows: boolean }) {
  switch (k) {
    case "music":
      return (
        <group rotation={[-0.08, -0.35, 0.1]} position={[0, 0.02, 0]} scale={0.62}>
          <group position-y={0} rotation-x={0}>
            <Guitar m={m} shadows={shadows} />
          </group>
        </group>
      );
    case "photography":
      return (
        <group position-y={0.13} rotation-y={-0.5} scale={2.6}>
          <StillsCamera m={m} shadows={shadows} />
        </group>
      );
    case "film":
      return (
        <group position-y={0.16} rotation-y={-0.75} scale={2}>
          <CinemaCamera m={m} shadows={shadows} />
        </group>
      );
    case "travel":
      return (
        <group position-y={0.28}>
          <group rotation={[0.35, -1.9, 0]}>
            <Globe radius={0.24} step={2.6} dotSize={0.02} />
          </group>
        </group>
      );
    case "drone":
      return (
        <group position-y={0.2} rotation-y={-0.6} scale={1.15}>
          <Drone m={m} shadows={shadows} />
        </group>
      );
  }
}

function Exhibit({ tier, still, selected, onSelect, onHover }: Pick<CreativeCanvasProps, "selected" | "onSelect" | "onHover"> & { tier: Exclude<Tier, "none">; still: boolean }) {
  const m = useCreativeMaterials(tier);
  const shadows = tier === "high";
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  const narrow = aspect < 1.1;
  const layout = useMemo(
    () =>
      EXHIBIT_KEYS.map((_, i) => {
        if (narrow) {
          const front = i % 2 === 0;
          const col = front ? i / 2 - 1 : (i - 1) / 2 - 0.5;
          return [col * 1.02, 0, front ? 0.72 : -0.72] as THREE.Vector3Tuple;
        }
        return [(i - 2) * 1.16, 0, 0] as THREE.Vector3Tuple;
      }),
    [narrow],
  );
  const groups = useRef<(THREE.Group | null)[]>([]);
  const idx = EXHIBIT_KEYS.findIndex((k) => k === selected);
  const spotAt: THREE.Vector3Tuple = idx >= 0 ? [layout[idx][0], PLINTH_H + 0.2, layout[idx][2]] : [0, PLINTH_H, -0.2];

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    groups.current.forEach((g, i) => {
      if (!g) return;
      const on = i === idx;
      g.position.y = still ? (on ? 0.06 : 0) : damp(g.position.y, on ? 0.07 : 0, 4, Math.min(dt, 0.05));
      if (!still) g.rotation.y = damp(g.rotation.y, Math.sin(t * 0.35 + i * 1.3) * 0.22 + (on ? 0.75 : 0), 3, Math.min(dt, 0.05));
    });
  });

  // wide: 5.8 units across, so each plinth stands over its column in the index below
  const camPos = useMemo<THREE.Vector3Tuple>(() => (narrow ? [0, 2.1, 5.2 / Math.max(0.5, aspect)] : [0, 1.5, 5.8 / aspect / 0.6306]), [narrow, aspect]);
  const look = useMemo<THREE.Vector3Tuple>(() => (narrow ? [0, 0.85, 0] : [0, 0.68, 0]), [narrow]);

  return (
    <>
      <Lights shadows={shadows} />
      <FollowSpot at={spotAt} intensity={idx >= 0 ? 26 : 10} shadows={false} />
      <Floor shadows={shadows} grid={false} matte blob={0} />
      <CameraRig pos={camPos} look={look} still={still} parallax={0.22} />
      {EXHIBIT_KEYS.map((k, i) => (
        <group key={k} position={layout[i]}>
          <Plinth m={m} size={[0.5, PLINTH_H, 0.5]} shadows={shadows} />
          <mesh position={[0, PLINTH_H + 0.001, 0]} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[0.2, 0.205, 64]} />
            <meshBasicMaterial color={WARM} transparent opacity={i === idx ? 0.9 : 0.18} toneMapped={false} />
          </mesh>
          <group
            position-y={PLINTH_H}
            onClick={(e) => {
              e.stopPropagation();
              onSelect?.(k);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = "pointer";
              onHover?.(k);
            }}
            onPointerOut={() => {
              document.body.style.cursor = "";
              onHover?.(null);
            }}
          >
            <group ref={(el) => void (groups.current[i] = el)} scale={narrow ? 1.3 : 1}>
              <ExhibitObject k={k} m={m} shadows={shadows} />
            </group>
          </group>
        </group>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Music studio                                                        */
/* ------------------------------------------------------------------ */

const STUDIO_VIEWS: Record<string, { pos: THREE.Vector3Tuple; look: THREE.Vector3Tuple; spot: THREE.Vector3Tuple }> = {
  all: { pos: [0.35, 1.95, 4.9], look: [-0.25, 0.62, -0.2], spot: [0, 0.8, -0.4] },
  piano: { pos: [1.75, 1.75, 1.35], look: [0.0, 0.82, -0.85], spot: [0.05, 0.9, -0.9] },
  guitar: { pos: [2.2, 1.15, 2.05], look: [1.36, 0.6, 0.4], spot: [1.4, 0.6, 0.4] },
  violin: { pos: [-1.05, 1.55, 1.2], look: [-1.5, 0.86, 0.26], spot: [-1.5, 0.86, 0.25] },
  harmonica: { pos: [-1.0, 1.1, 0.72], look: [-1.22, 0.865, 0.3], spot: [-1.22, 0.86, 0.3] },
};

function Studio({ tier, still, selected, onSelect }: Pick<CreativeCanvasProps, "selected" | "onSelect"> & { tier: Exclude<Tier, "none">; still: boolean }) {
  const m = useCreativeMaterials(tier);
  const shadows = tier === "high";
  const view = STUDIO_VIEWS[selected ?? "all"] ?? STUDIO_VIEWS.all;
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  // pull the camera back on tall screens so the room still fits
  const pos = useMemo<THREE.Vector3Tuple>(() => {
    const k = aspect < 1.4 ? Math.min(1.8, (selected ? 1.05 : 1.4) / Math.max(0.5, aspect)) : aspect > 1.8 && !selected ? 0.82 : 1; // closer on wide stages
    const [x, y, z] = view.pos;
    const [lx, ly, lz] = view.look;
    return [lx + (x - lx) * k, ly + (y - ly) * k, lz + (z - lz) * k];
  }, [view, aspect, selected]);

  const pick = (id: string) => (e: { stopPropagation(): void }) => {
    e.stopPropagation();
    onSelect?.(id);
  };
  const hover = {
    onPointerOver: () => (document.body.style.cursor = "pointer"),
    onPointerOut: () => (document.body.style.cursor = ""),
  };

  return (
    <>
      <Lights shadows={shadows} />
      <FollowSpot at={view.spot} intensity={selected ? 30 : 14} shadows={false} />
      <Floor shadows={shadows} grid={false} matte blob={shadows ? 0 : 4} />
      <CameraRig pos={pos} look={view.look} still={still} parallax={selected ? 0.08 : 0.2} />
      <group position={[0.1, 0, -0.85]} rotation-y={-0.55} onClick={pick("piano")} {...hover}>
        <Piano m={m} shadows={shadows} />
      </group>
      {/* guitar on a stand */}
      <group position={[1.4, 0, 0.42]} rotation-y={-0.4}>
        <group position={[0, 0.07, 0]} rotation-x={-0.2} onClick={pick("guitar")} {...hover}>
          <group position-z={-0.05}>
            <Guitar m={m} shadows={shadows} />
          </group>
        </group>
        <mesh material={m.satin} position={[0, 0.04, 0.0]}>
          <boxGeometry args={[0.3, 0.02, 0.08]} />
        </mesh>
        <mesh material={m.satin} position={[0, 0.3, -0.2]} rotation-x={-0.2}>
          <cylinderGeometry args={[0.008, 0.008, 0.62, 10]} />
        </mesh>
        <mesh material={m.satin} position={[0, 0.01, -0.12]}>
          <boxGeometry args={[0.03, 0.02, 0.32]} />
        </mesh>
      </group>
      {/* violin, bow and harmonica on a plinth */}
      <group position={[-1.45, 0, 0.32]} rotation-y={0.35}>
        <Plinth m={m} size={[0.72, 0.84, 0.46]} shadows={shadows} />
        <group position={[-0.05, 0.85, 0]} rotation={[-Math.PI / 2, 0, -1.2]} onClick={pick("violin")} {...hover}>
          <group position-y={-0.18}>
            <Violin m={m} shadows={shadows} />
          </group>
        </group>
        <group position={[0.02, 0.846, 0.15]} rotation-y={0.12} onClick={pick("violin")} {...hover}>
          <Bow m={m} />
        </group>
        <group position={[0.22, 0.854, 0.06]} rotation-y={-0.5} scale={1.4} onClick={pick("harmonica")} {...hover}>
          <Harmonica m={m} shadows={shadows} />
        </group>
      </group>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Globe                                                               */
/* ------------------------------------------------------------------ */

function GlobeScene({ still, selected, onSelect, markers = [], routes = [], control }: Pick<CreativeCanvasProps, "selected" | "onSelect" | "markers" | "routes" | "control"> & { still: boolean }) {
  const tilt = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  const auto = useRef(-1.85); // starts over Asia
  const goal = useMemo(() => {
    const mk = markers.find((x) => x.id === selected);
    return mk ? { yaw: -mk.lng * (Math.PI / 180), pitch: mk.lat * (Math.PI / 180) * 0.8 } : null;
  }, [markers, selected]);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => void invalidate(), [goal, invalidate]);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const c = control?.current;
    if (!tilt.current || !spin.current) return;
    if (goal) {
      // shortest way round to the destination
      let target = goal.yaw + (c?.yaw ?? 0);
      const curr = spin.current.rotation.y;
      target = curr + Math.atan2(Math.sin(target - curr), Math.cos(target - curr));
      spin.current.rotation.y = still ? target : damp(curr, target, 3, d);
      tilt.current.rotation.x = still ? goal.pitch : damp(tilt.current.rotation.x, goal.pitch + (c?.pitch ?? 0), 3, d);
    } else {
      if (!still) auto.current += d * 0.06;
      spin.current.rotation.y = still ? auto.current + (c?.yaw ?? 0) : damp(spin.current.rotation.y, auto.current + (c?.yaw ?? 0), 6, d);
      tilt.current.rotation.x = damp(tilt.current.rotation.x, 0.32 + (c?.pitch ?? 0), 6, d);
    }
  });

  const dist = aspect < 1 ? 3.6 / Math.max(0.6, aspect) : 3.6;
  return (
    <>
      <ambientLight intensity={0.15} />
      <directionalLight position={[-3, 2.5, 4]} intensity={1.6} color="#fff1df" />
      <directionalLight position={[3, 1, -4]} intensity={1.1} color="#cdd5e6" />
      <CameraRig pos={[0, 0.15, dist]} look={[0, 0, 0]} still={still} parallax={0.12} />
      <group ref={tilt}>
        <group ref={spin}>
          <Globe radius={1} markers={markers} selected={selected} onSelect={onSelect} routes={routes} />
        </group>
      </group>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Cinema camera                                                       */
/* ------------------------------------------------------------------ */

const CINEMA_POS: THREE.Vector3Tuple = [0, 1.28, 2.5];
const CINEMA_LOOK: THREE.Vector3Tuple = [0, 0.86, 0];

function CinemaScene({ tier, still }: { tier: Exclude<Tier, "none">; still: boolean }) {
  const m = useCreativeMaterials(tier);
  const shadows = tier === "high";
  const rig = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (rig.current && !still) rig.current.rotation.y = -0.75 + Math.sin(clock.elapsedTime * 0.25) * 0.4;
  });
  return (
    <>
      <Lights shadows={shadows} extent={2} />
      <spotLight position={[0.8, 4.5, 1.6]} angle={0.4} penumbra={0.9} intensity={18} distance={9} decay={1.6} color="#fff3e2" />
      <Floor shadows={shadows} grid={false} matte blob={shadows ? 0 : 1.6} />
      <CameraRig pos={CINEMA_POS} look={CINEMA_LOOK} still={still} parallax={0.1} />
      <Plinth m={m} size={[0.8, 0.5, 0.8]} shadows={shadows} />
      <group ref={rig} position-y={0.84} rotation-y={-0.75} scale={4}>
        <CinemaCamera m={m} shadows={shadows} />
      </group>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Drone                                                               */
/* ------------------------------------------------------------------ */

function DroneScene({ tier, still, control }: Pick<CreativeCanvasProps, "control"> & { tier: Exclude<Tier, "none">; still: boolean }) {
  const m = useCreativeMaterials(tier);
  const shadows = tier === "high";
  const rig = useRef<THREE.Group>(null);
  const spin = useRef(0);
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  useFrame(({ clock }, dt) => {
    const d = Math.min(dt, 0.05);
    const c = control?.current;
    spin.current = c?.spin ?? 0;
    if (!rig.current) return;
    const idle = still ? 0 : clock.elapsedTime * 0.12;
    rig.current.rotation.y = damp(rig.current.rotation.y, -0.7 + idle + (c?.yaw ?? 0), still ? 60 : 5, d);
    rig.current.rotation.x = damp(rig.current.rotation.x, 0.12 + (c?.pitch ?? 0), still ? 60 : 5, d);
    const lift = (c?.spin ?? 0) * 0.35;
    const bob = still ? 0 : Math.sin(clock.elapsedTime * 1.6) * 0.025 * (c?.spin ?? 0);
    rig.current.position.y = damp(rig.current.position.y, 1.0 + lift + bob, still ? 60 : 2.2, d);
  });
  const dist = aspect < 1 ? 2.6 / Math.max(0.6, aspect) : 2.6;
  return (
    <>
      <Lights shadows={shadows} extent={2} />
      <spotLight position={[0.8, 4.5, 1.6]} angle={0.4} penumbra={0.9} intensity={18} distance={9} decay={1.6} color="#fff3e2" />
      <Floor shadows={shadows} grid={false} matte blob={shadows ? 0 : 1.6} />
      <CameraRig pos={[0.4, 1.4, dist]} look={[0, 1.06, 0]} still={still} parallax={0.1} />
      <group ref={rig} position-y={1}>
        <group scale={2.2}>
          <Drone m={m} shadows={shadows} spin={spin} />
        </group>
      </group>
      {/* landing pad */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.003}>
        <ringGeometry args={[0.62, 0.635, 96]} />
        <meshBasicMaterial color={WARM} transparent opacity={0.25} toneMapped={false} />
      </mesh>
    </>
  );
}

/* ------------------------------------------------------------------ */

function FirstFrame({ onReady }: { onReady?: () => void }) {
  const n = useRef(0);
  useFrame(() => {
    if (++n.current === 1) onReady?.();
  });
  return null;
}

function Bridge({ control }: { control?: MutableRefObject<CreativeControl> }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (control) control.current.invalidate = () => invalidate();
  }, [control, invalidate]);
  return null;
}

export default function CreativeCanvas(props: CreativeCanvasProps) {
  const { scene, tier, active, still, onReady, control } = props;
  const poster = isPosterMode();
  const deviceDpr = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
  const maxDpr = poster ? 1.5 : Math.min(deviceDpr, tier === "high" ? 2 : 1.5);
  const shadows = tier === "high" && scene !== "globe";
  const fog: [number, number] = scene === "globe" ? [6, 14] : scene === "drone" ? [4, 12] : [6, 16];

  return (
    <Canvas
      className="scene-canvas"
      dpr={poster ? 1.5 : [1, maxDpr]}
      shadows={shadows ? "soft" : false}
      frameloop={!active ? "never" : still ? "demand" : "always"}
      gl={{ antialias: tier === "high" || poster, powerPreference: "high-performance", alpha: false, preserveDrawingBuffer: poster }}
      camera={{ fov: 35, near: 0.05, far: 60, position: [0, 1.6, 5] }}
      onCreated={({ gl, scene: s }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
        s.background = new THREE.Color(BG);
        s.fog = new THREE.Fog(BG, fog[0], fog[1]);
      }}
    >
      <StudioEnvironment intensity={scene === "globe" ? 0.25 : 0.5} />
      {scene === "exhibit" && <Exhibit tier={tier} still={still} selected={props.selected} onSelect={props.onSelect} onHover={props.onHover} />}
      {scene === "studio" && <Studio tier={tier} still={still} selected={props.selected} onSelect={props.onSelect} />}
      {scene === "cinema" && <CinemaScene tier={tier} still={still} />}
      {scene === "globe" && <GlobeScene still={still} selected={props.selected} onSelect={props.onSelect} markers={props.markers} routes={props.routes} control={control} />}
      {scene === "drone" && !props.onboard && <DroneScene tier={tier} still={still} control={control} />}
      {scene === "drone" && props.onboard && <FlightScene high={tier === "high"} still={still} control={control} />}
      <AdaptiveDpr min={1} max={maxDpr} enabled={!poster && !still} />
      <Bridge control={control} />
      <FirstFrame onReady={onReady} />
    </Canvas>
  );
}

