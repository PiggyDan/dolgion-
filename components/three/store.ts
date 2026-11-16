// Shared, non-React state between the HTML page and the WebGL scene.
// The page writes scroll progress here every frame; the scene reads it inside useFrame,
// so scrolling never causes React re-renders.

export const journey = {
  /** 0 = overview, 1..7 = platforms, 8 = summit. Tweened by the page between stops. */
  progress: 0,
  /** Platform index (0..6) under the pointer, or -1. */
  hovered: -1,
  /** Pointer position in -1..1 (for parallax). */
  pointer: { x: 0, y: 0 },
  /** Drag-to-look offset in radians, eased back to 0 after release. */
  look: { yaw: 0, pitch: 0, dragging: false },
  reduced: false,
  /** True while a section panel (Work, Skills…) is open over the world. */
  panel: false,
  /** Set by the page: flies to a stop (0 = overview, 1..7 = platform, 8 = summit). */
  goTo: (_k: number) => {},
};

type Listener = () => void;
const listeners = new Set<Listener>();
export const onHoverChange = (l: Listener) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
export const setHovered = (i: number) => {
  if (journey.hovered === i) return;
  journey.hovered = i;
  listeners.forEach((l) => l());
};
