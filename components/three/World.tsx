"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Environment, Lightformer, MeshReflectorMaterial, PerformanceMonitor, Sparkles } from "@react-three/drei";
import { Bloom, DepthOfField, EffectComposer, N8AO, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode, type DepthOfFieldEffect } from "postprocessing";
import {
  AdditiveBlending,
  Color,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  PerspectiveCamera,
  SpotLight,
  Vector3,
  type Group,
} from "three";
import { ACCENTS, CAM_LOOK, CAM_POS, KEY_COUNT, PLATFORMS, PLATFORM_H, PLATFORM_R, SPIRAL_R, STEPS } from "./layout";
import { SCULPTURES } from "./Sculptures";
import { journey, setHovered } from "./store";
import { damp, damp3, glow, radialTexture } from "./util";

export type Tier = "high" | "low";
export type Label = { n: string; short: string };

const BG = "#030406";
const UP = new Vector3(0, 1, 0);
/** The point the camera is framing; the depth-of-field focuses on it. */
const focus = new Vector3();

/* ---------------- camera ---------------- */

// How far the subject sits from screen centre, as a fraction of the half-viewport,
// so the 3D object never hides behind the HTML card. Index = camera keyframe.
const SHIFT_X = [0.36, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0];
const SHIFT_Y = [0.4, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.12];
const lerpKeys = (keys: number[], u: number) => {
  const p = u * (keys.length - 1);
  const i = Math.min(keys.length - 2, Math.floor(p));
  return keys[i] + (keys[i + 1] - keys[i]) * (p - i);
};

function CameraRig() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  const pos = useMemo(() => new Vector3(), []);
  const look = useMemo(() => new Vector3(), []);
  const lookNow = useRef<Vector3 | null>(null);
  const right = useMemo(() => new Vector3(), []);
  const dir = useMemo(() => new Vector3(), []);
  const camUp = useMemo(() => new Vector3(), []);
  const yaw = useRef(0);
  const pitch = useRef(0);
  const panelK = useRef(0);

  useEffect(() => {
    const portrait = size.width / size.height < 1.05;
    camera.fov = portrait ? 50 : 34;
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const max = KEY_COUNT - 1;
    const pr = Math.min(max, Math.max(0, journey.progress));
    // the page tweens progress between stops, so the camera simply follows the path
    const u = pr / max;
    CAM_POS.getPoint(u, pos);
    CAM_LOOK.getPoint(u, look);
    focus.copy(look);

    // slow orbit at the summit
    if (!journey.reduced && pr > max - 1) {
      const a = Math.sin(state.clock.elapsedTime * 0.08) * 0.18 * (pr - (max - 1));
      pos.sub(look).applyAxisAngle(UP, a).add(look);
    }

    // drag to look around, eased back when released
    if (!journey.look.dragging) {
      journey.look.yaw = damp(journey.look.yaw, 0, 1.6, dt);
      journey.look.pitch = damp(journey.look.pitch, 0, 1.6, dt);
    }
    yaw.current = damp(yaw.current, journey.look.yaw, 8, dt);
    pitch.current = damp(pitch.current, journey.look.pitch, 8, dt);
    pos.sub(look).applyAxisAngle(UP, yaw.current);
    dir.copy(pos).normalize();
    right.crossVectors(UP, dir).normalize();
    pos.applyAxisAngle(right, -pitch.current).add(look);

    // frame the subject beside the card
    dir.subVectors(look, pos);
    const dist = dir.length();
    dir.normalize();
    right.crossVectors(dir, UP).normalize();
    camUp.crossVectors(right, dir);
    const aspect = size.width / size.height;
    const halfH = Math.tan(((camera.fov * Math.PI) / 180) / 2) * dist;
    // an open panel always sits on the left (or the bottom on portrait screens)
    panelK.current = damp(panelK.current, journey.panel ? 1 : 0, 4, dt);
    const sx = lerpKeys(SHIFT_X, u) + (0.42 - lerpKeys(SHIFT_X, u)) * panelK.current;
    const sy = lerpKeys(SHIFT_Y, u) + (0.62 - lerpKeys(SHIFT_Y, u)) * panelK.current;
    if (aspect >= 1.05) look.addScaledVector(right, -sx * halfH * aspect);
    else look.addScaledVector(camUp, -sy * halfH);

    // a little parallax from the pointer
    pos.addScaledVector(right, journey.pointer.x * 0.35).addScaledVector(camUp, journey.pointer.y * 0.22);

    if (!lookNow.current) {
      lookNow.current = look.clone();
      camera.position.copy(pos);
    }
    const speed = journey.reduced ? 60 : 2.6;
    damp3(camera.position, pos, speed, dt);
    damp3(lookNow.current, look, speed * 1.15, dt);
    camera.lookAt(lookNow.current);
  });
  return null;
}

/* ---------------- platforms ---------------- */

function Platform({ i, tier }: { i: number; tier: Tier }) {
  const p = PLATFORMS[i];
  const accent = ACCENTS[i];
  const Sculpture = SCULPTURES[i];
  const hot = useRef(0);
  const lift = useRef<Group>(null);
  const rim = useRef<MeshBasicMaterial>(null);
  const under = useRef<MeshBasicMaterial>(null);
  const gl = useThree((s) => s.gl);
  const face = Math.atan2(p.out.x, p.out.z);

  useFrame((_, dt) => {
    const focused = Math.max(0, 1 - Math.abs(journey.progress - (i + 1)) * 2);
    const target = Math.max(journey.hovered === i ? 1 : 0, focused * 0.75);
    hot.current = damp(hot.current, target, 6, dt);
    const h = hot.current;
    rim.current?.color.copy(glow(accent, 0.7 + h * 1.1));
    under.current?.color.copy(glow(accent, 0.35 + h * 0.9));
    if (lift.current) lift.current.position.y = PLATFORM_H / 2 + h * 0.07;
  });

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(i);
    gl.domElement.style.cursor = "pointer";
  };
  const out = () => {
    if (journey.hovered === i) setHovered(-1);
    gl.domElement.style.cursor = "";
  };
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 8) return; // it was a drag, not a click
    journey.goTo(i + 1);
  };

  return (
    <group position={p.pos} rotation-y={face}>
      {/* slab */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[PLATFORM_R, PLATFORM_R * 0.97, PLATFORM_H, 96]} />
        <meshStandardMaterial color="#0b0e11" metalness={0.86} roughness={0.34} envMapIntensity={1.1} />
      </mesh>
      <mesh position-y={PLATFORM_H / 2 + 0.002} receiveShadow rotation-x={-Math.PI / 2}>
        <circleGeometry args={[PLATFORM_R * 0.93, 96]} />
        <meshStandardMaterial color="#111519" metalness={0.7} roughness={0.42} envMapIntensity={0.9} />
      </mesh>
      {/* light rims: a crisp top edge and a softer one underneath */}
      <mesh position-y={PLATFORM_H / 2} rotation-x={Math.PI / 2}>
        <torusGeometry args={[PLATFORM_R * 0.997, 0.011, 8, 160]} />
        <meshBasicMaterial ref={rim} color={glow(accent, 0.75)} toneMapped={false} />
      </mesh>
      <mesh position-y={-PLATFORM_H / 2 - 0.004} rotation-x={Math.PI / 2}>
        <torusGeometry args={[PLATFORM_R * 0.8, 0.02, 8, 120]} />
        <meshBasicMaterial ref={under} color={glow(accent, 0.35)} toneMapped={false} transparent opacity={0.9} />
      </mesh>
      <group ref={lift} position-y={PLATFORM_H / 2}>
        <Sculpture accent={accent} hot={hot} />
      </group>
      {/* generous invisible hit area so the platform is easy to click or tap */}
      <mesh position-y={1.1} onPointerOver={over} onPointerOut={out} onClick={click}>
        <cylinderGeometry args={[PLATFORM_R * 1.1, PLATFORM_R * 1.1, 2.9, 24]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>
      {tier === "high" && i === 6 && <pointLight position={[0, 3, 0]} intensity={10} distance={9} color={accent} />}
    </group>
  );
}

/** Keeps the HTML labels pinned above their platforms (DOM, not textures, so they stay crisp). */
function LabelProjector({ els }: { els: RefObject<(HTMLButtonElement | null)[]> }) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const v = useMemo(() => new Vector3(), []);
  useFrame(() => {
    // on portrait screens the hero text fills the overview, so labels only appear on hover
    const overview = journey.progress < 0.55 && size.width / size.height >= 1.05;
    PLATFORMS.forEach((p, i) => {
      const el = els.current?.[i];
      if (!el) return;
      v.copy(p.pos);
      v.y += i === 6 ? 3.25 : 2.35;
      v.project(camera);
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      const show = v.z < 1 && (overview || journey.hovered === i);
      el.style.opacity = show ? "1" : "0";
      el.style.pointerEvents = show ? "auto" : "none";
      el.dataset.hot = journey.hovered === i ? "1" : "0";
    });
  });
  return null;
}

/* ---------------- the path between platforms ---------------- */

function Steps() {
  const slabs = useRef<InstancedMesh>(null);
  const strips = useRef<InstancedMesh>(null);
  const tmp = useMemo(() => new Object3D(), []);
  const c = useMemo(() => new Color(), []);
  const lit = useRef(STEPS.map(() => 0));
  useEffect(() => {
    STEPS.forEach((s, k) => {
      tmp.position.copy(s.pos);
      tmp.rotation.set(0, -s.theta, 0);
      tmp.updateMatrix();
      slabs.current?.setMatrixAt(k, tmp.matrix);
      tmp.position.set(Math.cos(s.theta) * (SPIRAL_R + 0.56), s.pos.y + 0.035, Math.sin(s.theta) * (SPIRAL_R + 0.56));
      tmp.updateMatrix();
      strips.current?.setMatrixAt(k, tmp.matrix);
    });
    if (slabs.current) slabs.current.instanceMatrix.needsUpdate = true;
    if (strips.current) strips.current.instanceMatrix.needsUpdate = true;
  }, [tmp]);
  useFrame((_, dt) => {
    const S = strips.current;
    if (!S) return;
    STEPS.forEach((s, k) => {
      // steps already climbed glow brighter: the path lights up behind you
      const climbed = journey.progress - 1 - s.i > (k % 3) / 3 ? 1 : 0;
      lit.current[k] = damp(lit.current[k], climbed, 4, dt);
      c.set(ACCENTS[s.i]).multiplyScalar(0.45 + lit.current[k] * 1.6);
      S.setColorAt(k, c);
    });
    if (S.instanceColor) S.instanceColor.needsUpdate = true;
  });
  return (
    <>
      <instancedMesh ref={slabs} args={[undefined, undefined, STEPS.length]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 0.09, 0.48]} />
        <meshStandardMaterial color="#0d1013" metalness={0.85} roughness={0.32} envMapIntensity={1.1} />
      </instancedMesh>
      <instancedMesh ref={strips} args={[undefined, undefined, STEPS.length]}>
        <boxGeometry args={[0.02, 0.012, 0.42]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </>
  );
}

/* ---------------- floor and pools of light ---------------- */

function Floor({ tier }: { tier: Tier }) {
  return (
    <mesh rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[160, 160]} />
      {tier === "high" ? (
        <MeshReflectorMaterial
          resolution={1024}
          blur={[320, 90]}
          mixBlur={1}
          mixStrength={22}
          mixContrast={1}
          mirror={0.85}
          depthScale={1.1}
          minDepthThreshold={0.35}
          maxDepthThreshold={1.3}
          color="#06080a"
          metalness={0.6}
          roughness={0.85}
        />
      ) : (
        <meshStandardMaterial color="#06080a" metalness={0.75} roughness={0.38} envMapIntensity={0.6} />
      )}
    </mesh>
  );
}

function Pools() {
  const tex = useMemo(() => radialTexture(), []);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <group position-y={0.012}>
      {PLATFORMS.map((p, i) => (
        <mesh key={i} position={[p.pos.x, 0, p.pos.z]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[5.4, 5.4]} />
          <meshBasicMaterial map={tex} color={ACCENTS[i]} transparent opacity={0.13 + i * 0.012} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      {/* the footprint of the spiral, very faint */}
      <mesh rotation-x={-Math.PI / 2}>
        <ringGeometry args={[SPIRAL_R - 0.01, SPIRAL_R + 0.01, 256]} />
        <meshBasicMaterial color="#5eead4" transparent opacity={0.1} depthWrite={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2}>
        <ringGeometry args={[SPIRAL_R + 2.6, SPIRAL_R + 2.615, 256]} />
        <meshBasicMaterial color="#5eead4" transparent opacity={0.045} depthWrite={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[7, 7]} />
        <meshBasicMaterial map={tex} color="#5eead4" transparent opacity={0.1} blending={AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  );
}

/* ---------------- lighting ---------------- */

/** A soft spotlight that glides to whichever platform you're looking at or hovering. */
function FocusLight({ tier }: { tier: Tier }) {
  const light = useRef<SpotLight>(null);
  const to = useMemo(() => new Vector3(), []);
  useEffect(() => {
    const L = light.current;
    if (!L) return;
    L.parent?.add(L.target);
  }, []);
  useFrame((_, dt) => {
    const L = light.current;
    if (!L) return;
    const i = journey.hovered >= 0 ? journey.hovered : Math.round(Math.min(7, Math.max(1, journey.progress))) - 1;
    to.copy(PLATFORMS[i].pos);
    damp3(L.target.position, to, 3, dt);
    to.y += 6.5;
    to.addScaledVector(PLATFORMS[i].out, 1.5);
    damp3(L.position, to, 3, dt);
    const near = journey.progress > 0.5 && journey.progress < 7.5 ? 1 : 0.4;
    L.intensity = damp(L.intensity, (journey.hovered >= 0 ? 70 : 55) * near, 3, dt);
  });
  return <spotLight ref={light} angle={0.42} penumbra={0.9} distance={18} decay={1.6} intensity={0} color="#cdeffd" castShadow={tier === "high"} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />;
}

function Lights({ tier }: { tier: Tier }) {
  const top = PLATFORMS[6].pos;
  return (
    <>
      <ambientLight intensity={0.16} color="#9fbfd6" />
      <hemisphereLight args={["#2b3f4d", "#020304", 0.35]} />
      <directionalLight
        position={[7, 16, 10]}
        intensity={1.05}
        color="#d9ecff"
        castShadow={tier === "high"}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={14}
        shadow-camera-bottom={-12}
        shadow-camera-near={1}
        shadow-camera-far={45}
        shadow-bias={-0.0003}
        shadow-normalBias={0.03}
      />
      <pointLight position={[-8, 3, 4]} intensity={26} distance={20} decay={1.6} color="#5eead4" />
      <pointLight position={[7, 7.5, -5]} intensity={22} distance={20} decay={1.6} color="#5a9cff" />
      <pointLight position={[top.x, top.y + 2.6, top.z]} intensity={16} distance={12} decay={1.6} color="#f0b46a" />
      <FocusLight tier={tier} />
      {/* image-based light for reflections, built from light panels: no HDR download */}
      <Environment resolution={256} frames={1} background={false}>
        <Lightformer form="rect" intensity={2.4} color="#d8f1ff" position={[0, 9, -8]} scale={[16, 2.5, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#5eead4" position={[-10, 3, 4]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.1} color="#f0b46a" position={[10, 4, 6]} rotation-y={-Math.PI / 2} scale={[6, 4, 1]} />
        <Lightformer form="ring" intensity={1.6} color="#ffffff" position={[0, 14, 0]} rotation-x={Math.PI / 2} scale={6} />
      </Environment>
    </>
  );
}

/* ---------------- post-processing ---------------- */

function HighEffects() {
  const dof = useRef<DepthOfFieldEffect>(null);
  useEffect(() => {
    if (dof.current) dof.current.target = focus;
  }, []);
  return (
    <EffectComposer multisampling={4}>
      <N8AO halfRes aoRadius={1.1} intensity={1.8} distanceFalloff={0.9} quality="medium" />
      <DepthOfField ref={dof} worldFocusRange={9} bokehScale={2.4} />
      <Bloom mipmapBlur intensity={0.8} luminanceThreshold={0.95} luminanceSmoothing={0.18} radius={0.72} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.26} darkness={0.75} />
      <Noise opacity={0.022} blendFunction={BlendFunction.SOFT_LIGHT} />
    </EffectComposer>
  );
}

function LowEffects() {
  return (
    <EffectComposer multisampling={0}>
      <Bloom mipmapBlur intensity={0.85} luminanceThreshold={0.95} luminanceSmoothing={0.2} radius={0.65} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.26} darkness={0.72} />
    </EffectComposer>
  );
}

/* ---------------- canvas ---------------- */

function initialTier(): Tier {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = window.innerWidth < 820;
  const weak = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
  return coarse || small || weak ? "low" : "high";
}

export default function World({ labels, onReady }: { labels: Label[]; onReady: () => void }) {
  const [tier, setTier] = useState<Tier>(() => initialTier());
  const host = useRef<HTMLDivElement>(null);
  const labelEls = useRef<(HTMLButtonElement | null)[]>([]);

  // drag to look around (mouse, or a sideways touch drag; vertical swipes move between platforms)
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let down: { x: number; y: number; yaw: number; pitch: number } | null = null;
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY, yaw: journey.look.yaw, pitch: journey.look.pitch };
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        journey.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        journey.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
      }
      if (!down) return;
      const dx = e.clientX - down.x;
      const dy = e.clientY - down.y;
      if (!journey.look.dragging && Math.hypot(dx, dy) < 6) return;
      journey.look.dragging = true;
      el.classList.add("dragging");
      journey.look.yaw = Math.max(-0.7, Math.min(0.7, down.yaw - dx * 0.0035));
      if (e.pointerType === "mouse") journey.look.pitch = Math.max(-0.22, Math.min(0.3, down.pitch + dy * 0.002));
    };
    const onUp = () => {
      down = null;
      journey.look.dragging = false;
      el.classList.remove("dragging");
    };
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  const high = tier === "high";
  return (
    <div ref={host} className="world3d">
      <Canvas
        dpr={high ? [1, 1.75] : [1, 1.4]}
        shadows={high}
        gl={{ antialias: false, alpha: false, stencil: false, powerPreference: "high-performance" }}
        camera={{ fov: 34, near: 0.1, far: 140, position: [1.5, 7.4, 23.5] }}
        onCreated={({ gl }) => {
          gl.setClearColor(BG);
          gl.debug.checkShaderErrors = false; // production: skip synchronous shader log checks
          requestAnimationFrame(() => requestAnimationFrame(onReady));
        }}
        onPointerMissed={() => setHovered(-1)}
        aria-hidden="true"
      >
        <PerformanceMonitor onDecline={() => setTier("low")} flipflops={2} />
        <color attach="background" args={[BG]} />
        <fog attach="fog" args={[BG, 22, 64]} />
        <Lights tier={tier} />
        <Floor tier={tier} />
        <Pools />
        <Steps />
        {PLATFORMS.map((_, i) => (
          <Platform key={i} i={i} tier={tier} />
        ))}
        <Sparkles count={high ? 90 : 40} scale={[18, 11, 18]} position={[0, 5, 0]} size={2.2} speed={0.18} opacity={0.35} color="#9eeee4" noise={0.6} />
        <CameraRig />
        <LabelProjector els={labelEls} />
        {high ? <HighEffects /> : <LowEffects />}
      </Canvas>
      <div className="p-labels">
        {labels.map((l, i) => (
          <button
            key={i}
            ref={(el) => void (labelEls.current[i] = el)}
            type="button"
            className="p-label"
            tabIndex={-1}
            style={{ ["--accent" as string]: ACCENTS[i] }}
            onPointerEnter={() => setHovered(i)}
            onPointerLeave={() => journey.hovered === i && setHovered(-1)}
            onClick={() => journey.goTo(i + 1)}
          >
            <span>{l.n}</span>
            {l.short}
          </button>
        ))}
      </div>
    </div>
  );
}
