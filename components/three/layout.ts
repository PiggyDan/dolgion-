import { CatmullRomCurve3, Vector3 } from "three";

// The ascent: seven platforms on a rising spiral around an empty axis.
// Front of the scene is +z (where the overview camera stands).

export const SPIRAL_R = 6.2;
export const PLATFORM_R = 1.38;
export const PLATFORM_H = 0.26;
export const RISE = 1.25;
const THETA0 = Math.PI / 2 + 0.9; // first platform: front-left, low
const STEP = 0.8; // radians between platforms

export { ACCENTS } from "./accents";

export type PlatformPose = { pos: Vector3; theta: number; out: Vector3 };

export const PLATFORMS: PlatformPose[] = Array.from({ length: 7 }, (_, i) => {
  const theta = THETA0 + i * STEP;
  const out = new Vector3(Math.cos(theta), 0, Math.sin(theta));
  return { theta, out, pos: new Vector3(out.x * SPIRAL_R, 0.7 + i * RISE, out.z * SPIRAL_R) };
});

/** Floating steps between consecutive platforms. */
export const STEPS = PLATFORMS.slice(0, -1).flatMap((p, i) => {
  const fracs = [0.37, 0.5, 0.63];
  return fracs.map((f) => {
    const theta = p.theta + STEP * f;
    const y = p.pos.y + RISE * f + PLATFORM_H / 2 - 0.05;
    return { i, theta, pos: new Vector3(Math.cos(theta) * SPIRAL_R, y, Math.sin(theta) * SPIRAL_R) };
  });
});

const UP = new Vector3(0, 1, 0);

/** Camera keyframes: overview, the seven platforms, the summit. */
function keyframes() {
  const pos: Vector3[] = [];
  const look: Vector3[] = [];
  pos.push(new Vector3(4, 11.5, 34));
  look.push(new Vector3(0, 4.6, 0));
  PLATFORMS.forEach((p, i) => {
    // the beacon on the last platform is taller: step back and look higher
    const last = i === PLATFORMS.length - 1;
    pos.push(p.pos.clone().addScaledVector(p.out, last ? 8.6 : 6.4).addScaledVector(UP, last ? 2.6 : 2.1));
    look.push(p.pos.clone().addScaledVector(UP, last ? 1.55 : 0.95));
  });
  const top = PLATFORMS[6];
  pos.push(top.pos.clone().addScaledVector(top.out, 11).addScaledVector(UP, 6.5));
  look.push(new Vector3(0, 3.6, 0));
  return { pos, look };
}

const K = keyframes();
export const CAM_POS = new CatmullRomCurve3(K.pos, false, "centripetal");
export const CAM_LOOK = new CatmullRomCurve3(K.look, false, "centripetal");
export const KEY_COUNT = K.pos.length; // 9
/** Distance from camera to its subject at each keyframe (used for framing offsets). */
export const KEY_DIST = K.pos.map((p, i) => p.distanceTo(K.look[i]));
