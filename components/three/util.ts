import { CanvasTexture, Color, SRGBColorSpace, Vector3 } from "three";

/** A colour pushed above 1.0 so it reaches the bloom threshold. */
export const glow = (hex: string, k: number) => new Color(hex).multiplyScalar(k);

/** Frame-rate independent exponential smoothing. `lambda` ≈ how fast (1/s). */
export const damp = (a: number, b: number, lambda: number, dt: number) => a + (b - a) * (1 - Math.exp(-lambda * dt));
export const damp3 = (v: Vector3, to: Vector3, lambda: number, dt: number) => v.lerp(to, 1 - Math.exp(-lambda * dt));

export const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/** A soft radial spot, used for light pools on the floor and glows. */
export function radialTexture(size = 256) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.25, "rgba(255,255,255,0.45)");
  r.addColorStop(0.6, "rgba(255,255,255,0.1)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, size, size);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Vertical fade, bright at the bottom (v = 0), for light beams. */
export function beamTexture() {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 256;
  const g = c.getContext("2d")!;
  const l = g.createLinearGradient(0, 256, 0, 0);
  // alphaMap reads the green channel, so the fade is written as grey levels
  l.addColorStop(0, "rgb(230,230,230)");
  l.addColorStop(0.35, "rgb(64,64,64)");
  l.addColorStop(1, "rgb(0,0,0)");
  g.fillStyle = l;
  g.fillRect(0, 0, 4, 256);
  return new CanvasTexture(c);
}

/** An abstract help-desk screen: queue rows, status dots and a small chart. Decorative only. */
export function screenTexture(accent: string) {
  const W = 512;
  const H = 304;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#07161a");
  bg.addColorStop(1, "#030709");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  g.fillStyle = "rgba(255,255,255,0.06)";
  g.fillRect(0, 0, W, 30);
  ["#ff6b6b", "#f0b46a", accent].forEach((col, i) => {
    g.fillStyle = col;
    g.globalAlpha = 0.8;
    g.beginPath();
    g.arc(18 + i * 16, 15, 4.5, 0, Math.PI * 2);
    g.fill();
  });
  g.globalAlpha = 1;
  const status = [accent, accent, "#f0b46a", accent, "#6aa8ff", accent];
  for (let r = 0; r < 6; r++) {
    const y = 48 + r * 38;
    g.fillStyle = "rgba(255,255,255,0.035)";
    g.fillRect(16, y, 300, 30);
    g.fillStyle = status[r];
    g.beginPath();
    g.arc(32, y + 15, 5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(220,240,245,0.55)";
    g.fillRect(48, y + 9, 120 + ((r * 53) % 110), 5);
    g.fillStyle = "rgba(220,240,245,0.22)";
    g.fillRect(48, y + 19, 70 + ((r * 31) % 60), 4);
  }
  g.strokeStyle = accent;
  g.lineWidth = 3;
  g.globalAlpha = 0.85;
  g.beginPath();
  const pts = [0.62, 0.55, 0.7, 0.48, 0.52, 0.36, 0.42, 0.3, 0.33];
  pts.forEach((v, i) => {
    const x = 336 + i * 20;
    const y = 60 + v * 150;
    if (i) g.lineTo(x, y);
    else g.moveTo(x, y);
  });
  g.stroke();
  g.globalAlpha = 0.3;
  for (let i = 0; i < 8; i++) {
    g.fillStyle = accent;
    const h = 20 + ((i * 37) % 60);
    g.fillRect(338 + i * 20, 280 - h, 12, h);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
