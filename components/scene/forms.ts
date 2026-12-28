import * as THREE from 'three';

/**
 * The sculpture is one set of thin plates, like stacked screens.
 * Each section of the page gives every plate a new place, turn and size,
 * and scrolling blends from one arrangement to the next.
 */
export type Form = { pos: Float32Array; rot: Float32Array; size: Float32Array };
type Plate = { p: [number, number, number]; r: [number, number, number]; s: [number, number, number] };

const TAU = Math.PI * 2;
const shapes: ((u: number, v: number) => Plate)[] = [
  // 0 Hero: a twisted vessel
  (u, v) => { const w = 1.02 + 0.62 * Math.sin(u * Math.PI * 1.55 + 0.35); return { p: [0, v * 2.05, 0], r: [0, v * 1.9, 0], s: [w * 1.35, 1, w * 0.92] }; },
  // 1 Work: plates stand up and spread into a long wave
  (u, v) => ({ p: [v * 6.4, Math.sin(u * TAU * 1.2) * 0.55, -1.6 + Math.cos(u * TAU) * 0.7], r: [u * TAU * 0.5, 0, Math.PI / 2], s: [2.3, 0.7, 1.15] }),
  // 2 About: a sphere cut into slices
  (u, v) => { const w = 2.75 * Math.sqrt(Math.max(0.012, 1 - v * v)); return { p: [0, v * 1.5, 0], r: [0, u * 1.25, 0], s: [w, 0.8, w] }; },
  // 3 Skills: a spiral staircase
  (u, v) => { const a = u * TAU * 1.35; return { p: [Math.cos(a) * 0.95, v * 2.5, Math.sin(a) * 0.95], r: [0, -a, 0], s: [1.5, 1, 0.62] }; },
  // 4 Contact: an open ring
  (u) => { const a = u * TAU; return { p: [Math.cos(a) * 2.45, Math.sin(a) * 2.45, 0], r: [0, 0, a + 0.5], s: [1.25, 0.8, 1.0] }; },
];

/** Where the whole sculpture sits for each form: x, y, z, scale, tilt, light */
export const places = {
  wide: [[2.35, 0, 0, 1, 0.28, 1], [0, 0, -2.6, 1, 0.1, 0.5], [2.95, 0, -0.4, 0.96, 0.42, 0.95], [4, 0, -2.4, 1.05, 0.12, 0.3], [0, 0.1, -1.7, 1.12, 0.32, 0.42]],
  tall: [[0, 1.35, -1.6, 0.82, 0.3, 0.85], [0, 0, -5, 0.8, 0.1, 0.3], [0, 1.7, -2.6, 0.72, 0.42, 0.5], [1.3, 0, -4, 0.9, 0.12, 0.28], [0, 0.5, -3.6, 0.9, 0.32, 0.36]],
};

export function buildForms(n: number): Form[] {
  const q = new THREE.Quaternion(), e = new THREE.Euler();
  return shapes.map(shape => {
    const f: Form = { pos: new Float32Array(n * 3), rot: new Float32Array(n * 4), size: new Float32Array(n * 3) };
    for (let i = 0; i < n; i++) {
      const u = shape === shapes[4] ? i / n : i / (n - 1), t = shape(u, u * 2 - 1);
      f.pos.set(t.p, i * 3); f.size.set(t.s, i * 3);
      q.setFromEuler(e.set(...t.r)); f.rot.set([q.x, q.y, q.z, q.w], i * 4);
    }
    return f;
  });
}
