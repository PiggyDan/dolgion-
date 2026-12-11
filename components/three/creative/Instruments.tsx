"use client";

// Procedural instruments: a grand piano, a steel-string cutaway acoustic guitar,
// a violin with bow, and a diatonic harmonica. Real proportions, metres.

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { bodyShape, segments, type CreativeMaterials } from "./materials";

type P = { m: CreativeMaterials; shadows?: boolean };

function useDispose(items: { dispose(): void }[]) {
  useEffect(() => () => items.forEach((i) => i.dispose()), [items]);
}

/* ------------------------------------------------------------------ */
/* Grand piano                                                         */
/* ------------------------------------------------------------------ */

const CASE_Y = 0.62;
const CASE_H = 0.3;
const LID_ANGLE = 0.5;

function pianoOutline(): THREE.Shape {
  // x across the keyboard, y going back from the keyboard
  const s = new THREE.Shape();
  s.moveTo(-0.74, 0);
  s.lineTo(0.74, 0);
  s.lineTo(0.74, 0.22);
  s.splineThru([
    new THREE.Vector2(0.64, 0.58),
    new THREE.Vector2(0.42, 0.9),
    new THREE.Vector2(0.26, 1.2),
    new THREE.Vector2(0.15, 1.5),
    new THREE.Vector2(0.0, 1.71),
    new THREE.Vector2(-0.3, 1.81),
    new THREE.Vector2(-0.6, 1.77),
    new THREE.Vector2(-0.74, 1.6),
  ]);
  s.lineTo(-0.74, 0);
  return s;
}

export function Piano({ m, shadows }: P) {
  const g = useMemo(() => {
    const outline = pianoOutline();
    const body = new THREE.ExtrudeGeometry(outline, { depth: CASE_H, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 40 });
    body.rotateX(-Math.PI / 2);
    const lid = new THREE.ExtrudeGeometry(outline, { depth: 0.018, bevelEnabled: false, curveSegments: 40 });
    lid.rotateX(-Math.PI / 2);
    lid.translate(0.74, 0, 0);
    const inner = new THREE.ShapeGeometry(outline, 40);
    inner.rotateX(-Math.PI / 2);
    const plate = new THREE.ShapeGeometry(outline, 40);
    plate.rotateX(-Math.PI / 2);
    const strings: [THREE.Vector3Tuple, THREE.Vector3Tuple][] = [];
    for (let i = 0; i < 46; i++) {
      const t = i / 45;
      const x = -0.66 + t * 1.26;
      const back = 1.62 - t * t * 1.15 - t * 0.12;
      strings.push([
        [x, 0, -0.22],
        [x - 0.12 * (1 - t), 0, -back],
      ]);
    }
    const stringGeo = segments(strings);
    const white = new THREE.BoxGeometry(0.0224, 0.022, 0.148);
    const black = new THREE.BoxGeometry(0.0128, 0.024, 0.094);
    const leg = new THREE.CylinderGeometry(0.05, 0.034, CASE_Y, 20);
    return { body, lid, inner, plate, stringGeo, white, black, leg };
  }, []);
  useDispose(useMemo(() => Object.values(g), [g]));

  const whiteRef = useRef<THREE.InstancedMesh>(null);
  const blackRef = useRef<THREE.InstancedMesh>(null);
  const counts = useMemo(() => {
    const letters = "ABCDEFG";
    const blacks: number[] = [];
    for (let i = 0; i < 51; i++) if ("ACDFG".includes(letters[i % 7])) blacks.push(i);
    return { white: 52, black: blacks };
  }, []);

  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const w = 1.24 / 52;
    const x0 = -0.62 + w / 2;
    for (let i = 0; i < 52; i++) {
      o.position.set(x0 + i * w, CASE_Y + 0.085, 0.074);
      o.updateMatrix();
      whiteRef.current?.setMatrixAt(i, o.matrix);
    }
    counts.black.forEach((i, k) => {
      o.position.set(x0 + i * w + w / 2, CASE_Y + 0.098, 0.047);
      o.updateMatrix();
      blackRef.current?.setMatrixAt(k, o.matrix);
    });
    if (whiteRef.current) whiteRef.current.instanceMatrix.needsUpdate = true;
    if (blackRef.current) blackRef.current.instanceMatrix.needsUpdate = true;
  }, [counts]);

  const top = CASE_Y + CASE_H;
  const stickX = 1.12;
  const stickTop = top + stickX * Math.sin(LID_ANGLE);

  return (
    <group>
      {/* case */}
      <mesh geometry={g.body} material={m.lacquer} position-y={CASE_Y} castShadow={shadows} receiveShadow={shadows} />
      {/* soundboard, iron plate and strings */}
      <mesh geometry={g.inner} material={m.spruce} position-y={top + 0.003} scale={[0.95, 1, 0.97]} position-z={-0.03} />
      <mesh geometry={g.plate} material={m.gold} position={[0.02, top + 0.02, -0.16]} scale={[0.86, 1, 0.84]} />
      <lineSegments geometry={g.stringGeo} material={m.string} position-y={top + 0.035} />
      {/* lid, hinged on the bass side */}
      <group position={[-0.74, top + 0.01, 0]} rotation-z={LID_ANGLE}>
        <mesh geometry={g.lid} material={m.lacquer} castShadow={shadows} />
      </group>
      <mesh material={m.ebony} position={[-0.74 + stickX * Math.cos(LID_ANGLE) - 0.02, (top + stickTop) / 2, -0.78]}>
        <cylinderGeometry args={[0.007, 0.007, stickTop - top, 8]} />
      </mesh>
      {/* keybed, cheeks, fallboard, music desk */}
      <mesh material={m.lacquer} position={[0, CASE_Y + 0.045, 0.07]} castShadow={shadows}>
        <boxGeometry args={[1.48, 0.07, 0.2]} />
      </mesh>
      {[-0.68, 0.68].map((x) => (
        <mesh key={x} material={m.lacquer} position={[x, CASE_Y + 0.1, 0.08]}>
          <boxGeometry args={[0.12, 0.08, 0.18]} />
        </mesh>
      ))}
      <mesh material={m.lacquer} position={[0, top - 0.04, -0.02]}>
        <boxGeometry args={[1.24, 0.1, 0.05]} />
      </mesh>
      <mesh material={m.lacquer} position={[0, top + 0.17, -0.24]} rotation-x={-0.28}>
        <boxGeometry args={[0.78, 0.26, 0.012]} />
      </mesh>
      <instancedMesh ref={whiteRef} args={[g.white, m.ivory, 52]} castShadow={shadows} />
      <instancedMesh ref={blackRef} args={[g.black, m.ebony, counts.black.length]} />
      {/* legs, casters, pedal lyre */}
      {(
        [
          [-0.64, -0.12],
          [0.64, -0.12],
          [-0.32, -1.58],
        ] as const
      ).map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, CASE_Y / 2, z]}>
          <mesh geometry={g.leg} material={m.lacquer} castShadow={shadows} />
          <mesh material={m.gold} position-y={-CASE_Y / 2 + 0.025}>
            <sphereGeometry args={[0.028, 16, 12]} />
          </mesh>
        </group>
      ))}
      <mesh material={m.lacquer} position={[0, CASE_Y / 2 + 0.04, -0.3]} castShadow={shadows}>
        <boxGeometry args={[0.07, CASE_Y - 0.08, 0.04]} />
      </mesh>
      <mesh material={m.lacquer} position={[0, 0.05, -0.28]}>
        <boxGeometry args={[0.26, 0.06, 0.1]} />
      </mesh>
      {[-0.06, 0, 0.06].map((x) => (
        <mesh key={x} material={m.gold} position={[x, 0.05, -0.2]} rotation-x={0.12}>
          <boxGeometry args={[0.022, 0.012, 0.09]} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Acoustic guitar (cutaway, sunburst)                                 */
/* ------------------------------------------------------------------ */

const G_DEPTH = 0.1;
const G_TOP = G_DEPTH + 0.006;
const NUT = 0.76;
const SADDLE = 0.12;
const SCALE = NUT - SADDLE;

export function Guitar({ m, shadows }: P) {
  const g = useMemo(() => {
    const lower: [number, number][] = [
      [0, 0],
      [0.1, 0.006],
      [0.165, 0.04],
      [0.19, 0.11],
      [0.18, 0.19],
      [0.135, 0.255],
      [0.125, 0.29],
    ];
    const treble: [number, number][] = [...lower, [0.135, 0.33], [0.118, 0.368], [0.072, 0.384], [0.046, 0.41], [0.036, 0.46], [0.026, 0.494], [0, 0.497]];
    const bass: [number, number][] = [...lower, [0.14, 0.35], [0.13, 0.42], [0.085, 0.475], [0.03, 0.495], [0, 0.497]];
    const body = new THREE.ExtrudeGeometry(bodyShape(treble, bass), {
      depth: G_DEPTH,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.005,
      bevelSegments: 2,
      curveSegments: 40,
    });
    const frets: number[] = [];
    for (let n = 1; n <= 20; n++) {
      const y = NUT - SCALE * (1 - Math.pow(2, -n / 12));
      if (y > 0.41) frets.push(y);
    }
    const pairs: [THREE.Vector3Tuple, THREE.Vector3Tuple][] = [];
    for (let i = 0; i < 6; i++) {
      const t = i / 5 - 0.5;
      pairs.push([
        [t * 0.054, SADDLE + 0.004, G_TOP + 0.012],
        [t * 0.04, NUT, G_TOP + 0.011],
      ]);
      pairs.push([
        [t * 0.04, NUT, G_TOP + 0.011],
        [t * 0.05, NUT + 0.09, G_TOP + 0.006],
      ]);
    }
    return { body, frets, strings: segments(pairs) };
  }, []);
  useDispose(useMemo(() => [g.body, g.strings], [g]));

  const dots = [3, 5, 7, 9].map((n) => {
    const a = NUT - SCALE * (1 - Math.pow(2, -(n - 1) / 12));
    const b = NUT - SCALE * (1 - Math.pow(2, -n / 12));
    return (a + b) / 2;
  });

  return (
    <group>
      <mesh geometry={g.body} material={[m.sunburst, m.guitarSide]} castShadow={shadows} receiveShadow={shadows} />
      {/* sound hole and rosette */}
      <mesh material={m.hole} position={[0, 0.3, G_TOP + 0.0005]}>
        <circleGeometry args={[0.044, 40]} />
      </mesh>
      <mesh material={m.binding} position={[0, 0.3, G_TOP + 0.0006]}>
        <ringGeometry args={[0.05, 0.057, 48]} />
      </mesh>
      {/* bridge and saddle */}
      <mesh material={m.rosewood} position={[0, SADDLE, G_TOP + 0.005]}>
        <boxGeometry args={[0.15, 0.03, 0.01]} />
      </mesh>
      <mesh material={m.binding} position={[0, SADDLE + 0.004, G_TOP + 0.011]}>
        <boxGeometry args={[0.072, 0.003, 0.004]} />
      </mesh>
      {/* neck, fretboard, frets, inlays */}
      <mesh material={m.maple} position={[0, (0.46 + NUT) / 2, G_TOP - 0.016]} castShadow={shadows}>
        <boxGeometry args={[0.048, NUT - 0.46, 0.03]} />
      </mesh>
      <mesh material={m.rosewood} position={[0, (0.405 + NUT) / 2, G_TOP + 0.004]}>
        <boxGeometry args={[0.052, NUT - 0.405, 0.007]} />
      </mesh>
      {g.frets.map((y) => (
        <mesh key={y} material={m.satin} position={[0, y, G_TOP + 0.008]}>
          <boxGeometry args={[0.052, 0.0016, 0.002]} />
        </mesh>
      ))}
      {dots.map((y) => (
        <mesh key={y} material={m.binding} position={[0, y, G_TOP + 0.0076]}>
          <circleGeometry args={[0.0035, 12]} />
        </mesh>
      ))}
      <mesh material={m.binding} position={[0, NUT, G_TOP + 0.009]}>
        <boxGeometry args={[0.052, 0.004, 0.005]} />
      </mesh>
      {/* headstock with tuners, tilted back from the nut */}
      <group position={[0, NUT, G_TOP - 0.004]} rotation-x={-0.22}>
        <mesh material={m.maple} position={[0, 0.09, 0]} castShadow={shadows}>
          <boxGeometry args={[0.078, 0.18, 0.016]} />
        </mesh>
        {[0.04, 0.09, 0.14].map((y) =>
          [-1, 1].map((side) => (
            <group key={`${y}${side}`} position={[side * 0.039, y, -0.004]}>
              <mesh material={m.chrome} rotation-z={Math.PI / 2} position-x={side * 0.012}>
                <cylinderGeometry args={[0.005, 0.005, 0.024, 10]} />
              </mesh>
              <mesh material={m.chrome} position-x={side * 0.03} scale={[0.6, 1, 0.35]}>
                <sphereGeometry args={[0.012, 14, 10]} />
              </mesh>
            </group>
          )),
        )}
      </group>
      <lineSegments geometry={g.strings} material={m.string} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Violin and bow                                                      */
/* ------------------------------------------------------------------ */

const V_TOP = 0.034 + 0.007;

export function Violin({ m, shadows }: P) {
  const g = useMemo(() => {
    const side: [number, number][] = [
      [0, 0],
      [0.06, 0.004],
      [0.093, 0.03],
      [0.102, 0.075],
      [0.09, 0.118],
      [0.062, 0.138],
      [0.054, 0.165],
      [0.06, 0.194],
      [0.079, 0.214],
      [0.084, 0.255],
      [0.072, 0.3],
      [0.044, 0.332],
      [0, 0.356],
    ];
    const body = new THREE.ExtrudeGeometry(bodyShape(side), {
      depth: 0.034,
      bevelEnabled: true,
      bevelThickness: 0.007,
      bevelSize: 0.006,
      bevelSegments: 3,
      curveSegments: 36,
    });
    const strings = segments(
      [0, 1, 2, 3].flatMap((i) => {
        const t = i / 3 - 0.5;
        return [
          [
            [t * 0.016, 0.045, V_TOP + 0.016],
            [t * 0.034, 0.165, V_TOP + 0.031],
          ],
          [
            [t * 0.034, 0.165, V_TOP + 0.031],
            [t * 0.017, 0.486, V_TOP + 0.016],
          ],
        ] as [THREE.Vector3Tuple, THREE.Vector3Tuple][];
      }),
    );
    return { body, strings };
  }, []);
  useDispose(useMemo(() => [g.body, g.strings], [g]));

  return (
    <group>
      <mesh geometry={g.body} material={[m.violin, m.violinSide]} castShadow={shadows} receiveShadow={shadows} />
      {/* f-holes */}
      {[-1, 1].map((s) => (
        <mesh key={s} material={m.hole} position={[s * 0.038, 0.168, V_TOP + 0.0005]} rotation-z={s * -0.12}>
          <planeGeometry args={[0.005, 0.064]} />
        </mesh>
      ))}
      {/* bridge, tailpiece, chinrest */}
      <mesh material={m.maple} position={[0, 0.165, V_TOP + 0.015]}>
        <boxGeometry args={[0.042, 0.0035, 0.03]} />
      </mesh>
      <mesh material={m.ebony} position={[0, 0.075, V_TOP + 0.012]} rotation-x={0.08}>
        <boxGeometry args={[0.036, 0.11, 0.008]} />
      </mesh>
      <mesh material={m.ebony} position={[-0.045, 0.03, V_TOP + 0.008]} scale={[1, 0.7, 0.25]}>
        <sphereGeometry args={[0.04, 20, 14]} />
      </mesh>
      {/* neck, fingerboard, pegbox, scroll, pegs */}
      <mesh material={m.violinSide} position={[0, 0.42, V_TOP - 0.012]}>
        <boxGeometry args={[0.022, 0.13, 0.02]} />
      </mesh>
      <mesh material={m.ebony} position={[0, 0.355, V_TOP + 0.017]} rotation-x={-0.045} castShadow={shadows}>
        <boxGeometry args={[0.036, 0.27, 0.007]} />
      </mesh>
      <group position={[0, 0.487, V_TOP - 0.004]} rotation-x={-0.35}>
        <mesh material={m.violinSide} position={[0, 0.035, 0]}>
          <boxGeometry args={[0.022, 0.07, 0.02]} />
        </mesh>
        <mesh material={m.violinSide} position={[0, 0.082, -0.004]} rotation-y={Math.PI / 2}>
          <torusGeometry args={[0.014, 0.0065, 10, 24]} />
        </mesh>
        {[0.014, 0.03, 0.046, 0.062].map((y, i) => (
          <mesh key={y} material={m.ebony} position={[(i % 2 ? 1 : -1) * 0.02, y, 0]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.004, 0.006, 0.03, 10]} />
          </mesh>
        ))}
      </group>
      <lineSegments geometry={g.strings} material={m.string} />
    </group>
  );
}

export function Bow({ m }: P) {
  return (
    <group>
      <mesh material={m.rosewood} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.0042, 0.003, 0.74, 10]} />
      </mesh>
      <mesh material={m.ivory} position={[0, -0.014, 0]}>
        <boxGeometry args={[0.66, 0.001, 0.008]} />
      </mesh>
      <mesh material={m.ebony} position={[-0.3, -0.01, 0]}>
        <boxGeometry args={[0.045, 0.02, 0.012]} />
      </mesh>
      <mesh material={m.chrome} position={[-0.345, 0, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.005, 0.005, 0.02, 10]} />
      </mesh>
      <mesh material={m.ivory} position={[0.37, -0.007, 0]}>
        <boxGeometry args={[0.012, 0.018, 0.008]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Harmonica                                                           */
/* ------------------------------------------------------------------ */

export function Harmonica({ m, shadows }: P) {
  const g = useMemo(() => ({ cover: new RoundedBoxGeometry(0.104, 0.007, 0.03, 3, 0.003) }), []);
  useDispose(useMemo(() => [g.cover], [g]));
  return (
    <group>
      <mesh material={m.maple} castShadow={shadows}>
        <boxGeometry args={[0.1, 0.011, 0.026]} />
      </mesh>
      <mesh geometry={g.cover} material={m.chrome} position-y={0.0085} castShadow={shadows} />
      <mesh geometry={g.cover} material={m.chrome} position-y={-0.0085} />
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} material={m.hole} position={[-0.0405 + i * 0.009, 0, 0.0131]}>
          <planeGeometry args={[0.0055, 0.0065]} />
        </mesh>
      ))}
    </group>
  );
}
