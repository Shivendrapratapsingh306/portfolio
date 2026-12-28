'use client';
import { useFrame, useThree } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { stage } from '@/lib/motion';
import { buildForms, places } from './forms';

const ACCENT = '#d9a441', PLATE = '#6d6a67';
const mix = THREE.MathUtils.lerp, damp = THREE.MathUtils.damp;

export function Sculpture({ lite, still, shade }: { lite: boolean; still: boolean; shade: boolean }) {
  const count = lite ? 30 : 46;
  const mesh = useRef<THREE.InstancedMesh>(null!), group = useRef<THREE.Group>(null!);
  const key = useRef<THREE.DirectionalLight>(null!), rim = useRef<THREE.DirectionalLight>(null!);
  const forms = useMemo(() => buildForms(count), [count]);
  const box = useMemo(() => new RoundedBoxGeometry(1, 0.052, 1, lite ? 1 : 2, 0.02), [lite]);
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), s: new THREE.Vector3(), a: new THREE.Quaternion(), b: new THREE.Quaternion(), m: new THREE.Matrix4() }), []);
  const live = useRef({ scroll: 0, mx: 0, my: 0, spin: 0, enter: still ? 1 : 0 });
  const W = useThree(s => s.size.width), H = useThree(s => s.size.height), wide = W / H > 1.05;
  // On phones the hero sculpture fits between the menu and the name
  const spots = useMemo(() => {
    if (wide || W >= 820) return places[wide ? 'wide' : 'tall'];
    const tall = Math.min(H * 0.5, Math.max(185, H - 525)), view = 6.75 / H, [, , z, , tilt, light] = places.tall[0];
    return [[W * 0.2 * view, (H / 2 - 74 - tall / 2) * view, z, (tall / H) * 1.5, tilt, light], ...places.tall.slice(1)];
  }, [W, H, wide]);

  useLayoutEffect(() => {
    const plate = new THREE.Color(PLATE), accent = new THREE.Color(ACCENT), at = Math.round(count * 0.64);
    for (let i = 0; i < count; i++) mesh.current.setColorAt(i, i === at ? accent : plate);
    mesh.current.instanceColor!.needsUpdate = true;
  }, [count]);

  useFrame((_, raw) => {
    if (stage.paused) return;
    const dt = Math.min(raw, 0.05), L = live.current;
    L.scroll = still ? stage.scroll : damp(L.scroll, stage.scroll, 5.5, dt);
    L.mx = still ? 0 : damp(L.mx, stage.mx, 3, dt); L.my = still ? 0 : damp(L.my, stage.my, 3, dt);
    if (stage.ready) L.enter = damp(L.enter, 1, 2.4, dt);
    if (!still) L.spin += dt * 0.16;

    const top = forms.length - 1, at = THREE.MathUtils.clamp(L.scroll, 0, top), k = Math.min(top - 1, Math.floor(at));
    const f = forms[k], g = forms[k + 1], step = at - k;
    for (let i = 0; i < count; i++) {
      // Plates leave one after another, so the change travels through the sculpture
      const lead = (i / count) * 0.35, x = THREE.MathUtils.clamp((step - lead) / 0.65, 0, 1), t = x * x * (3 - 2 * x);
      const i3 = i * 3, i4 = i * 4, open = 1 + (1 - L.enter) * 1.4;
      tmp.p.set(mix(f.pos[i3], g.pos[i3], t), mix(f.pos[i3 + 1], g.pos[i3 + 1], t) * open, mix(f.pos[i3 + 2], g.pos[i3 + 2], t));
      tmp.s.set(mix(f.size[i3], g.size[i3], t), mix(f.size[i3 + 1], g.size[i3 + 1], t), mix(f.size[i3 + 2], g.size[i3 + 2], t)).multiplyScalar(0.35 + 0.65 * L.enter);
      tmp.a.fromArray(f.rot, i4); tmp.b.fromArray(g.rot, i4); tmp.a.slerp(tmp.b, t);
      mesh.current.setMatrixAt(i, tmp.m.compose(tmp.p, tmp.a, tmp.s));
    }
    mesh.current.instanceMatrix.needsUpdate = true;

    const P = spots, a = P[k], b = P[k + 1], s = step * step * (3 - 2 * step), G = group.current;
    G.position.set(mix(a[0], b[0], s), mix(a[1], b[1], s), mix(a[2], b[2], s));
    G.scale.setScalar(mix(a[3], b[3], s));
    // The wave and the ring face the viewer, the other forms turn slowly
    const flat = Math.max(0, 1 - Math.abs(at - 1)) + Math.max(0, at - 3);
    const turn = Math.atan2(Math.sin(L.spin), Math.cos(L.spin));
    G.rotation.set(mix(a[4], b[4], s) + L.my * 0.22, (flat > 0.001 ? mix(L.spin, Math.round((L.spin - turn) / (Math.PI * 2)) * Math.PI * 2 + Math.sin(L.spin) * 0.18, Math.min(1, flat)) : L.spin) + L.mx * 0.45, at > 3 ? L.spin * 0.25 * (at - 3) : 0);
    const light = mix(a[5], b[5], s) * L.enter;
    key.current.intensity = 3.1 * light; rim.current.intensity = 3.4 * light;
  });

  return (
    <>
      <hemisphereLight args={['#c9ccd6', '#0b0b0c', 0.22]} />
      <directionalLight ref={key} position={[-4, 6, 5]} color="#fff1dc" castShadow={shade} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-radius={5} shadow-blurSamples={8}>
        <orthographicCamera attach="shadow-camera" args={[-5, 5, 5, -5, 1, 20]} />
      </directionalLight>
      <directionalLight ref={rim} position={[6, 2, -6]} color="#b9c6e6" />
      <group ref={group}>
        <instancedMesh key={count} ref={mesh} args={[box, undefined, count]} castShadow={shade} receiveShadow={shade} frustumCulled={false}>
          <meshStandardMaterial roughness={0.82} metalness={0.04} />
        </instancedMesh>
      </group>
    </>
  );
}
