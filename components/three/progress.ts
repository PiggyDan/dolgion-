// Scroll position of the home story, written by GSAP ScrollTrigger (components/scene/HomeStage)
// and read every frame by the Lattice scene. A plain mutable object: no React re-renders.
//   0 = hero (tower) · 1 = infrastructure (topology) · 2 = software (layers) · 3 = projects (tower, far)
export const sceneProgress = { target: 0 };
