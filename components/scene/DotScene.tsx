"use client";

// The site-wide background: one 3D object made of dots, fixed behind the page.
// A section picks the object with data-shape="rack|code|laptop|steps|windows|envelope|note|doc";
// when another section takes over, the object melts into the next one. The mouse is a lamp: it
// lights the dots, the object, and any text marked .lit, and it turns .t3d headlines.
//
// One small fragment shader on raw WebGL (no three.js), ray-marched at one sample per dot, 30 fps,
// paused in hidden tabs. Decorative: without WebGL the page is simply plain, and with reduced
// motion it draws single still frames.

import { useEffect, useRef } from "react";

const SHAPES = ["rack", "code", "laptop", "steps", "windows", "envelope", "note", "doc"];

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
const FRAG = `
precision highp float;
uniform vec2 res; uniform vec2 center; uniform vec2 ptr; uniform vec3 lamp;
uniform float t; uniform float scale; uniform float spin; uniform float intro; uniform float glow; uniform float lampR;
uniform float sa; uniform float sb; uniform float m;

mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float box(vec3 p, vec3 b, float r){ vec3 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r; }
float seg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }
float slab(float d, float z, float h){ vec2 w = vec2(d, abs(z) - h); return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)); }
float smin(float a, float b, float k){ float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
float hash(float n){ return fract(sin(n * 91.7) * 4375.85); }

float rack(vec3 p){
  float d = box(p, vec3(0.78, 1.36, 0.6), 0.05);
  float y = mod(p.y + 1.26, 0.28) - 0.14;
  float gap = box(vec3(p.x, abs(y) - 0.14, p.z - 0.62), vec3(0.66, 0.022, 0.16), 0.0);
  float inset = box(p - vec3(0.0, 0.0, 0.62), vec3(0.67, 1.26, 0.05), 0.0);
  return max(d, -min(gap, inset));
}
float code(vec3 p){
  vec2 q = vec2(abs(p.x), p.y);
  float d = min(seg(q, vec2(0.85, 0.8), vec2(1.55, 0.0)), seg(q, vec2(0.85, -0.8), vec2(1.55, 0.0)));
  d = min(d, seg(p.xy, vec2(0.32, 1.05), vec2(-0.32, -1.05)));
  return slab(d - 0.16, p.z, 0.24) - 0.02;
}
float laptop(vec3 p){
  float d = box(p - vec3(0.0, -0.8, 0.3), vec3(1.3, 0.06, 0.85), 0.04);
  d = max(d, -box(p - vec3(0.0, -0.74, 0.1), vec3(1.1, 0.03, 0.42), 0.0));
  vec3 q = p - vec3(0.0, 0.08, -0.72); q.yz *= rot(-0.2);
  float s = box(q, vec3(1.3, 0.86, 0.05), 0.04);
  s = max(s, -box(q - vec3(0.0, 0.0, 0.06), vec3(1.2, 0.76, 0.04), 0.0));
  s = min(s, box(q - vec3(-0.45, 0.2, 0.05), vec3(0.55, 0.05, 0.03), 0.0));
  s = min(s, box(q - vec3(-0.2, -0.05, 0.05), vec3(0.8, 0.05, 0.03), 0.0));
  s = min(s, box(q - vec3(-0.6, -0.3, 0.05), vec3(0.4, 0.05, 0.03), 0.0));
  return min(d, s);
}
float steps(vec3 p){
  float d = 1e3;
  for (int i = 0; i < 5; i++) {
    float h = 0.26 + 0.27 * float(i);
    d = min(d, box(p - vec3(-1.24 + 0.62 * float(i), h - 1.35, 0.0), vec3(0.27, h, 0.5), 0.03));
  }
  return d;
}
float pane(vec3 p){
  float d = box(p, vec3(1.1, 0.74, 0.06), 0.03);
  // open frame with a solid title bar and three lines of content
  d = max(d, -box(p - vec3(0.0, -0.13, 0.0), vec3(1.0, 0.52, 0.2), 0.0));
  d = min(d, box(p - vec3(-0.3, 0.14, 0.0), vec3(0.58, 0.055, 0.04), 0.0));
  d = min(d, box(p - vec3(-0.1, -0.13, 0.0), vec3(0.78, 0.055, 0.04), 0.0));
  return min(d, box(p - vec3(-0.42, -0.4, 0.0), vec3(0.46, 0.055, 0.04), 0.0));
}
float windows(vec3 p){
  return min(pane(p - vec3(-0.5, 0.6, -0.6)), pane(p - vec3(0.4, -0.5, 0.6)));
}
float envelope(vec3 p){
  float d = box(p, vec3(1.45, 0.95, 0.16), 0.04);
  vec2 q = vec2(abs(p.x), p.y);
  float g = min(seg(q, vec2(1.45, 0.95), vec2(0.0, -0.15)), seg(q, vec2(1.45, -0.95), vec2(0.42, 0.12)));
  return max(d, -max(g - 0.055, 0.06 - abs(p.z)));
}
float note(vec3 p){
  vec3 a = p - vec3(-0.8, -0.95, 0.0), b = p - vec3(0.62, -0.72, 0.0);
  a.xy *= rot(0.35); b.xy *= rot(0.35);
  float d = min(length(a * vec3(0.78, 1.1, 1.0)) - 0.36, length(b * vec3(0.78, 1.1, 1.0)) - 0.36);
  d = min(d, slab(min(seg(p.xy, vec2(-0.42, -0.9), vec2(-0.42, 0.95)), seg(p.xy, vec2(1.0, -0.65), vec2(1.0, 1.2))) - 0.08, p.z, 0.1));
  return min(d, slab(seg(p.xy, vec2(-0.42, 0.95), vec2(1.0, 1.2)) - 0.19, p.z, 0.14)) * 0.85;
}
float doc(vec3 p){
  float d = box(p, vec3(0.98, 1.36, 0.08), 0.03);
  float y = clamp(floor((p.y + 1.1) / 0.24), 0.0, 8.0);
  float w = y > 7.5 ? 0.4 : (y == 4.0 ? 0.5 : 0.74);
  vec3 q = vec3(p.x + 0.74 - w, p.y + 1.1 - (y + 0.5) * 0.24, abs(p.z) - 0.08);
  return max(d, -box(q, vec3(w, 0.045, 0.05), 0.0));
}
float shape(vec3 p, float s){
  if (s < 0.5) return rack(p);
  if (s < 1.5) return code(p);
  if (s < 2.5) return laptop(p);
  if (s < 3.5) return steps(p);
  if (s < 4.5) return windows(p);
  if (s < 5.5) return envelope(p);
  if (s < 6.5) return note(p);
  return doc(p);
}
float nodes(vec3 p){
  float d = 1e3;
  for (int i = 0; i < 5; i++) {
    float f = float(i);
    float a = t * (0.22 + 0.05 * f) + f * 1.25;
    vec3 c = vec3(cos(a) * (1.6 + 0.3 * sin(f * 2.0)), sin(t * 0.35 + f * 1.9) * 1.3, sin(a) * 1.45);
    d = smin(d, length(p - c) - (0.14 + 0.1 * hash(f + 2.0)), 0.5);
  }
  return d;
}
float map(vec3 p){
  float d = shape(p, sa);
  if (m > 0.0) {
    float swell = sin(m * 3.14159);
    d = mix(d, shape(p, sb), m) - 0.12 * swell + 0.09 * swell * sin(p.x * 5.0 + t * 3.0) * sin(p.y * 5.0) * sin(p.z * 5.0);
  }
  return smin(d, nodes(p), 0.28);
}

float bayer2(vec2 a){ a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer8(vec2 a){ return ((bayer2(a * 0.25) * 0.25 + bayer2(a * 0.5)) * 0.25) + bayer2(a); }

void main(){
  vec2 uv = (gl_FragCoord.xy - center * res) / (res.y * scale);
  mat2 ry = rot(-0.6 + 0.35 * sin(t * 0.22) + ptr.x * 0.55 + spin);
  mat2 rx = rot(0.22 + ptr.y * 0.3);
  vec3 ro = vec3(0.0, 0.0, 7.0);
  vec3 rd = normalize(vec3(uv, -1.6));
  vec3 lp = vec3((lamp.xy - center * res) / (res.y * scale) * 3.6, 2.6);
  ro.yz *= rx; rd.yz *= rx; ro.xz *= ry; rd.xz *= ry; lp.yz *= rx; lp.xz *= ry;

  float near = length((gl_FragCoord.xy - lamp.xy) / lampR);
  float beam = lamp.z * exp(-near * near * 1.6);

  // skip rays that miss the object's bounding sphere
  float b = dot(ro, rd), h = b * b - dot(ro, ro) + 7.0;
  float z = 99.0, d = 1.0;
  if (h > 0.0) {
    float far = -b + sqrt(h);
    z = max(-b - sqrt(h), 0.0);
    for (int i = 0; i < 60; i++) { d = map(ro + rd * z); if (d < 0.003 || z > far) break; z += d * 0.8; }
    if (z > far || d > 0.05) z = 99.0;
  }

  float v;
  if (z < 90.0) {
    vec3 p = ro + rd * z;
    // four samples in a loop: map() is compiled once here, so the scene starts much sooner
    vec3 n = vec3(0.0);
    for (int i = 0; i < 4; i++) {
      float f = float(i);
      vec3 e = vec3(f < 0.5 || f > 2.5 ? 1.0 : -1.0, f > 1.5 ? 1.0 : -1.0, f == 1.0 || f == 3.0 ? 1.0 : -1.0);
      n += e * map(p + e * 0.004);
    }
    n = normalize(n);
    vec3 l = normalize(vec3(-0.5, 0.8, 0.75)); l.yz *= rx; l.xz *= ry;
    float rim = pow(1.0 - max(dot(n, -rd), 0.0), 3.0);
    v = 0.05 + max(dot(n, l), 0.0) * 0.62 + rim * 0.4;
    float rk = sa < 0.5 ? 1.0 - m : (sb < 0.5 ? m : 0.0);
    if (rk > 0.6 && p.z > 0.5 && abs(p.x) < 0.66 && abs(p.y) < 1.26) {
      float u = floor((p.y + 1.26) / 0.28), cy = mod(p.y + 1.26, 0.28) - 0.14, k = floor((p.x + 0.66) / 0.11);
      float on = step(0.45, hash(k + u * 13.0 + floor(t * 1.5 + hash(u + k) * 7.0)));
      if (p.x > 0.1 && abs(cy) < 0.05) v = mix(0.04, 1.0, on);
      else if (p.x < -0.2 && abs(cy) < 0.06) v *= 0.3;
    }
    v *= smoothstep(-1.9, -1.5, p.y + intro * 3.8 - 2.0) * glow;
    // the lamp is a real light: faces turned towards the mouse catch it
    vec3 tl = lp - p;
    v += lamp.z * max(dot(n, normalize(tl)), 0.0) * 1.5 / (1.0 + dot(tl, tl) * 0.35) * max(glow, 0.45);
  } else {
    vec2 q = (gl_FragCoord.xy - 0.5 * res) / res.y * 2.4;
    float f = sin(q.x * 1.3 + t * 0.12) + sin(q.y * 1.7 - t * 0.1 + q.x) + sin(length(q - 1.2) * 2.4 - t * 0.16);
    v = 0.12 * smoothstep(0.25, 0.6, abs(fract(f * 0.5) - 0.5) * 2.0) * intro * max(glow, 0.35);
    v += beam * 0.42;
  }
  float lit = step(bayer8(gl_FragCoord.xy) + 0.01, v);
  float a = lit * min(0.2 + 0.62 * v, 0.95) * mix(0.55, 1.0, max(glow, beam));
  // the lamp is the only colour on the page: yellow, orange, pink, violet, then back to cream.
  // Same rings as .lit in theme.css (380px wide; lampR is 230px).
  float ring = near * 0.605;
  vec3 glowCol = mix(vec3(1.0, 0.80, 0.30), vec3(1.0, 0.42, 0.24), smoothstep(0.08, 0.32, ring));
  glowCol = mix(glowCol, vec3(1.0, 0.39, 0.66), smoothstep(0.32, 0.54, ring));
  glowCol = mix(glowCol, vec3(0.63, 0.52, 1.0), smoothstep(0.54, 0.78, ring));
  vec3 col = mix(vec3(0.976, 0.957, 0.922), glowCol, lamp.z * (1.0 - smoothstep(0.72, 1.0, ring)));
  gl_FragColor = vec4(col * a, a);
}`;

const UNIFORMS = ["res", "center", "ptr", "lamp", "t", "scale", "spin", "intro", "glow", "lampR", "sa", "sb", "m"];

export default function DotScene() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });

    let U: Record<string, WebGLUniformLocation | null> = {};
    let prog: WebGLProgram | null = null;
    if (gl) {
      const compile = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };
      prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, "p");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        U = Object.fromEntries(UNIFORMS.map((n) => [n, gl.getUniformLocation(prog!, n)]));
        canvas.dataset.ready = "";
      } else prog = null;
    }

    let cell = 5;
    let raf = 0;
    let last = 0;
    let clock = 0;
    // machines without a working GPU: first bigger dots, then only two scene updates a second
    let level = 0;
    let slow = 0;
    let drawn = 0;
    const mouse = { x: 0, y: 0, seen: false, on: 0, at: 0 };
    const s = { a: -1, b: 0, m: 0, glow: 0, cx: 0.66, cy: 0.58, px: 0, py: 0 };

    /** The section being read decides the object, how bright it is and where it stands. */
    const target = () => {
      const h = window.innerHeight;
      const wide = window.innerWidth >= 900;
      let el: HTMLElement | null = null;
      for (const x of document.querySelectorAll<HTMLElement>("[data-shape]")) if (!el || x.getBoundingClientRect().top < h * 0.6) el = x;
      if (!el) return { shape: s.a < 0 ? 0 : s.a, glow: 0.15, cx: 0.7, cy: 0.5 };
      // past the end of its section the object steps back so the text stays easy to read
      const past = el.getBoundingClientRect().bottom < h * 0.45;
      const glow = past ? 0.14 : Number(el.dataset.glow ?? 1);
      return {
        shape: Math.max(0, SHAPES.indexOf(el.dataset.shape!)),
        glow: wide || el.hasAttribute("data-top") ? glow : glow * 0.45,
        cx: wide ? Number(el.dataset.x ?? 0.74) : 0.56,
        cy: wide ? 0.56 : el.hasAttribute("data-top") ? 0.775 : 0.5,
      };
    };

    const text = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      for (const el of document.querySelectorAll<HTMLElement>(".lit, .t3d")) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -50 || r.top > h + 50) continue;
        if (el.classList.contains("lit")) {
          el.style.setProperty("--lx", `${mouse.x - r.left}px`);
          el.style.setProperty("--ly", `${mouse.y - r.top}px`);
        } else {
          // headlines lean with the mouse, and tip as they travel up the screen
          const tip = (r.top + r.height / 2) / h - 0.5;
          el.style.setProperty("--ry", `${(s.px * 16 - 9 * (1 - mouse.on)).toFixed(2)}deg`);
          el.style.setProperty("--rx", `${(-s.py * 12 + tip * 16).toFixed(2)}deg`);
        }
      }
      return w;
    };

    const draw = (dt: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const wide = w >= 900;
      const to = target();
      const k = still ? 1 : 1 - Math.exp(-3.2 * dt);
      if (s.a < 0 || still) {
        s.a = s.b = to.shape;
        s.m = 0;
      } else if (s.m > 0) {
        s.m += dt / 1.1;
        if (s.m >= 1) {
          s.a = s.b;
          s.m = 0;
        }
      } else if (to.shape !== s.a) {
        s.b = to.shape;
        s.m = 0.001;
      }
      s.glow += (to.glow - s.glow) * k;
      s.cx += (to.cx - s.cx) * k;
      s.cy += (to.cy - s.cy) * k;
      mouse.on += ((mouse.seen ? 1 : 0) - mouse.on) * k;
      s.px += ((mouse.seen ? (mouse.x / w) * 2 - 1 : 0) - s.px) * k;
      s.py += ((mouse.seen ? (mouse.y / h) * 2 - 1 : 0) - s.py) * k;
      if (!still) text();
      if (!gl || !prog) return;
      if (level > 1 && dt > 0 && clock - drawn < 0.5) return;
      // behind plain reading sections nothing much moves: 10 fps unless the mouse is in use
      if (dt > 0 && s.glow < 0.16 && s.m === 0 && performance.now() - mouse.at > 600 && clock - drawn < 0.1) return;
      drawn = clock;
      const e = s.m * s.m * (3 - 2 * s.m);
      gl.uniform2f(U.center, s.cx, s.cy);
      gl.uniform2f(U.ptr, s.px, s.py);
      gl.uniform3f(U.lamp, mouse.x / cell, canvas.height - mouse.y / cell, mouse.on);
      gl.uniform1f(U.lampR, 230 / cell);
      gl.uniform1f(U.t, clock + 4);
      gl.uniform1f(U.scale, wide ? 0.82 : Math.min(0.5, (w / h) * 0.8));
      gl.uniform1f(U.spin, still ? 0 : Math.sin(window.scrollY / 900) * 0.5 + e * Math.PI * 2);
      gl.uniform1f(U.intro, still ? 1 : 1 - Math.pow(1 - Math.min(1, clock / 1.6), 3));
      gl.uniform1f(U.glow, s.glow);
      gl.uniform1f(U.sa, s.a);
      gl.uniform1f(U.sb, s.b);
      gl.uniform1f(U.m, e);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const resize = () => {
      // bigger dots on very large screens keep the work per frame about the same
      cell = level > 0 ? 10 : window.innerWidth > 2200 ? 7 : 5;
      canvas.style.setProperty("--cell", `${cell}px`);
      const cols = Math.ceil(window.innerWidth / cell);
      const rows = Math.ceil(window.innerHeight / cell);
      canvas.width = cols;
      canvas.height = rows;
      canvas.style.width = `${cols * cell}px`;
      canvas.style.height = `${rows * cell}px`;
      if (gl && prog) {
        gl.viewport(0, 0, cols, rows);
        gl.uniform2f(U.res, cols, rows);
      }
      draw(0);
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 32) return;
      const gap = now - last;
      const dt = Math.min(gap / 1000, 0.1);
      last = now;
      clock += dt;
      draw(dt);
      slow = gap > 70 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 12 && level < 2) {
        level++;
        slow = 0;
        resize();
      }
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      if (document.visibilityState !== "visible") return;
      last = performance.now();
      raf = requestAnimationFrame(still ? () => draw(0) : loop);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.seen = true;
      mouse.at = performance.now();
    };
    const onLeave = () => (mouse.seen = false);

    resize();
    sync();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", sync);
    if (still) window.addEventListener("scroll", sync, { passive: true });
    else {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", sync);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", sync);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (gl && prog) gl.deleteProgram(prog);
    };
  }, []);

  return <canvas ref={ref} className="hx-dots" aria-hidden="true" />;
}
