'use client';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { stage } from '@/lib/motion';
import { cols, light, rows } from './portrait';

const bytes = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
/** What the camera sees at the portrait's distance, in 3D units. Matches the camera in Scene.tsx. */
const VIEW = 2 * 8.2 * Math.tan((19 * Math.PI) / 180);
const ramp = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const vertex = /* glsl */ `
attribute vec3 home; attribute vec3 away; attribute vec4 info; // info: brightness, two random numbers, picture number
uniform float uForm, uFly, uTime, uCell, uSpare, uPixels, uSwarm, uAside; uniform vec3 uPlace; uniform vec2 uTilt; uniform vec3 uMouse;
varying vec2 vUv, vAt, vHalf; varying float vLight, vFade, vKind, vScreen;
void main() {
  // Tiles arrive one after another
  float t = clamp(uForm * 1.6 - info.y * 0.6, 0.0, 1.0); t = t * t * (3.0 - 2.0 * t);

  // In the portrait. It is flat, like the photo, so the face keeps its real shape
  vec3 h = home; float a = uTilt.x, b = uTilt.y;
  h.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * h.xz; h.yz = mat2(cos(b), -sin(b), sin(b), cos(b)) * h.yz;
  h = h * uPlace.z + vec3(uPlace.xy, 0.0);
  // Tiles near the cursor come loose, lift towards you and float there until the cursor leaves
  float scale = uPlace.z / 5.0; vec2 off = (h.xy - uMouse.xy) / scale; float push = exp(-dot(off, off) * 5.0) * uMouse.z;
  h.xy += normalize(off + 0.0001) * push * scale * (0.12 + 0.24 * info.z);
  h.xy += push * scale * 0.07 * vec2(sin(uTime * 1.5 + info.y * 40.0), cos(uTime * 1.25 + info.z * 40.0));
  h.z += push * scale * (0.3 + info.y * 0.9 + 0.12 * sin(uTime * 1.1 + info.z * 30.0));

  // Flying through space, wrapping around so there are always some ahead
  vec3 f = away; f.z = mod(away.z + uFly * 5.0 + uTime * 0.16, 18.0) - 10.0;
  f.xy += vec2(sin(uTime * 0.2 + info.y * 40.0), cos(uTime * 0.17 + info.z * 40.0)) * 0.12;

  // When a project is open, the whole field moves over to the right
  f.xy = f.xy * mix(1.0, 0.55, uAside > 0.0 ? 1.0 - exp(-uAside) : 0.0) + vec2(uAside, 0.0);

  vec3 p = mix(f, h, t); p.z += sin(t * 3.14159) * (0.6 + info.z * 1.2);
  // Bright spots get big tiles, dark spots get small ones, and there is always a gap so the grid shows
  float light = min(1.0, info.x * 1.22);
  float size = mix(step(info.z, mix(uSpare, 0.06, uSwarm)) * (0.03 + 0.055 * info.y + uSwarm * (0.05 + 0.2 * info.y * info.y)), uCell * uPlace.z * mix(0.13, 0.91, pow(light, 0.74)), t);
  vec4 mv = viewMatrix * vec4(p, 1.0);
  // Every tile is drawn one pixel larger, and the edge is blended, so tiles keep an even size on any screen
  float px = uPixels / -mv.z; vec2 halfSize = 0.5 * size * vec2(1.0, mix(0.9, 0.625, uSwarm * (1.0 - t))); vec2 q = position.xy * 2.0 * (halfSize + step(0.00001, size) / px);
  vAt = q * px; vHalf = halfSize * px;
  float r = (1.0 - t + push * t * 0.8) * (info.y - 0.5) * 2.4 * (1.0 - uSwarm * (1.0 - t)); mv.xy += mat2(cos(r), -sin(r), sin(r), cos(r)) * q;
  gl_Position = projectionMatrix * mv;
  vec2 at = clamp(q / max(halfSize, 0.00001) * 0.5 + 0.5, 0.0, 1.0); vScreen = uSwarm * (1.0 - t);
  vUv = vScreen > 0.5 ? (vec2(mod(info.w, 4.0), floor(mod(info.w, 16.0) / 4.0)) + at) / 4.0 : (vec2(mod(info.w, 8.0), floor(info.w / 8.0)) + clamp(at, 0.03, 0.97)) / 8.0;
  vLight = mix(0.75, mix(0.46, 1.1, light), t); vKind = info.y;
  vFade = mix(smoothstep(-10.0, -3.0, p.z) * (1.0 - smoothstep(2.5, 5.5, p.z)), 1.0, t);
}`;
const fragment = /* glsl */ `
uniform sampler2D uTiles, uScreens; uniform float uHasTiles, uHasScreens, uAlpha;
varying vec2 vUv, vAt, vHalf; varying float vLight, vFade, vKind, vScreen;
void main() {
  vec2 cover = clamp(min(vAt + 0.5, vHalf) - max(vAt - 0.5, -vHalf), 0.0, 1.0);
  vec3 c = mix(vec3(0.97, 0.95, 0.91), texture2D(uTiles, vUv).rgb, uHasTiles * step(vKind, 0.5) * 0.72);
  if (vKind > 0.98) c = vec3(0.90, 0.67, 0.28);
  // In the work section the loose tiles are tiny screens from the projects
  if (vScreen > 0.5 && uHasScreens > 0.5 && vKind > 0.12) c = texture2D(uScreens, vUv).rgb * 1.2;
  gl_FragColor = vec4(c * vLight, cover.x * cover.y * vFade * uAlpha);
}`;

/** Thousands of small tiles that gather into a portrait, and fly apart as you scroll. */
export function Portrait({ still }: { still: boolean }) {
  const W = useThree(s => s.size.width), H = useThree(s => s.size.height);

  const [geometry, material] = useMemo(() => {
    const L = bytes(light), home: number[] = [], away: number[] = [], info: number[] = [];
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = y * cols + x; if (!L[i]) continue;
      // The lower edge breaks up instead of ending in a straight line
      const low = (y / rows - 0.8) / 0.2; if (low > 0 && rnd() < low * low * 0.85) continue;
      home.push((x + 0.5 - cols / 2) / rows, 0.5 - (y + 0.5) / rows, 0);
      away.push((rnd() - 0.5) * 15, (rnd() - 0.5) * 9.5, rnd() * 18);
      info.push((L[i] - 1) / 254 * (low > 0 ? 1 - low * 0.5 : 1), rnd(), rnd(), Math.floor(rnd() * 64));
    }
    const g = new THREE.InstancedBufferGeometry(), quad = new THREE.PlaneGeometry(1, 1);
    g.index = quad.index; g.setAttribute('position', quad.attributes.position); g.setAttribute('uv', quad.attributes.uv);
    g.setAttribute('home', new THREE.InstancedBufferAttribute(new Float32Array(home), 3));
    g.setAttribute('away', new THREE.InstancedBufferAttribute(new Float32Array(away), 3));
    g.setAttribute('info', new THREE.InstancedBufferAttribute(new Float32Array(info), 4));
    g.instanceCount = home.length / 3;
    const m = new THREE.ShaderMaterial({
      vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false,
      uniforms: { uForm: { value: 0 }, uFly: { value: 0 }, uTime: { value: 0 }, uCell: { value: 1 / rows }, uPixels: { value: 1 }, uSpare: { value: 0.055 }, uPlace: { value: new THREE.Vector3() }, uTilt: { value: new THREE.Vector2() }, uMouse: { value: new THREE.Vector3(99, 99, 0) }, uSwarm: { value: 0 }, uAside: { value: 0 }, uTiles: { value: null }, uHasTiles: { value: 0 }, uScreens: { value: null }, uHasScreens: { value: 0 }, uAlpha: { value: 1 } },
    });
    return [g, m] as const;
  }, []);

  useEffect(() => {
    const u = material.uniforms;
    const pic = new THREE.TextureLoader().load('images/tiles.webp', t => { t.colorSpace = THREE.NoColorSpace; u.uTiles.value = t; u.uHasTiles.value = 1; });
    const minis = new THREE.TextureLoader().load('images/screens.webp', t => { t.colorSpace = THREE.NoColorSpace; u.uScreens.value = t; u.uHasScreens.value = 1; });
    return () => { minis.dispose(); pic.dispose(); geometry.dispose(); material.dispose(); };
  }, [geometry, material]);

  // Where the portrait stands: [x, y, height] in the hero and in the About section
  const spots = useMemo(() => {
    const px = VIEW / H, wide = W / H > 1.05, half = (W / 2) * px;
    if (wide) { const a = VIEW * 0.9, b = VIEW * 0.72; return { hero: [Math.max(0.6, half - a * 0.56), -VIEW / 2 + a / 2 - 0.05, a], about: [half - b * 0.55, -0.1, b], dim: 0.9 }; }
    // On phones it fits between the menu and the text
    const tall = Math.min(W * 0.86, Math.max(210, H - 455)), top = 66;
    return { hero: [0, VIEW / 2 - (top + tall / 2) * px, tall * px], about: [0, VIEW * 0.2, Math.min(W * 0.8, H * 0.42) * px], dim: 0.42 };
  }, [W, H]);

  const live = useMemo(() => ({ scroll: 0, mx: 0, my: 0, enter: still ? 1 : 0, push: 0, flight: 0, swarm: 0 }), [still]);
  useFrame((state, raw) => {
    if (stage.paused) return;
    const dt = Math.min(raw, 0.05), u = material.uniforms, damp = THREE.MathUtils.damp;
    live.scroll = still ? stage.scroll : damp(live.scroll, stage.scroll, 5, dt);
    live.mx = still ? 0 : damp(live.mx, stage.mx, 3.5, dt); live.my = still ? 0 : damp(live.my, stage.my, 3.5, dt);
    if (stage.open && live.enter < 1) live.enter = Math.min(1, live.enter + dt / 2.6);
    const s = live.scroll, inHero = 1 - ramp(0.04, 0.62, s), inAbout = ramp(1.35, 1.95, s) * (1 - ramp(2.2, 2.75, s)), spot = s < 1.2 ? spots.hero : spots.about;
    const shown = s < 1.2 ? inHero : inAbout;
    u.uForm.value = still ? 1 : shown * ramp(0, 1, live.enter);
    live.flight = damp(live.flight, stage.flight, 7, dt); live.swarm = damp(live.swarm, stage.swarm, 4, dt);
    u.uSwarm.value = still ? 0 : live.swarm; u.uAside.value = stage.aside * (VIEW / 2) * (state.size.width / state.size.height);
    u.uFly.value = still ? 0 : s + live.flight * 0.95; if (!still) u.uTime.value += dt;
    // Between portraits the tiles are quieter, so the text stays easy to read
    u.uAlpha.value = still ? shown * (s < 1.2 ? 1 : spots.dim) : THREE.MathUtils.lerp((s > 2.2 ? 0.34 : 0.55) + live.swarm * 0.35, s < 1.2 ? 1 : spots.dim, shown);
    u.uPlace.value.set(spot[0], spot[1], spot[2]); u.uTilt.value.set(live.mx * -0.1 + Math.sin(u.uTime.value * 0.35) * 0.02, live.my * 0.04);
    u.uPixels.value = (state.size.height * state.viewport.dpr * 8.2) / VIEW;
    const reach = spot[2] * 0.5, px = (stage.mx * VIEW * state.size.width) / state.size.height / 2 - spot[0], py = (-stage.my * VIEW) / 2 - spot[1];
    const near = !still && shown > 0.9 && stage.touched && Math.abs(px) < reach * 0.62 && Math.abs(py) < reach * 0.95;
    if (near !== stage.near) { stage.near = near; dispatchEvent(new Event('portrait:near')); }
    live.push = damp(live.push, stage.touched && shown > 0.9 ? 1 : 0, 4, dt);
    u.uMouse.value.set((live.mx * VIEW * state.size.width) / state.size.height / 2, (-live.my * VIEW) / 2, live.push);
  });
  return <mesh geometry={geometry} material={material} frustumCulled={false} />;
}
