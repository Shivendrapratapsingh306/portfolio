'use client';
import { PerformanceMonitor } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { useState } from 'react';
import { stage } from '@/lib/motion';
import { Sculpture } from './Sculpture';

export default function Scene({ lite, still }: { lite: boolean; still: boolean }) {
  const [dpr, setDpr] = useState(lite ? 1.25 : 1.75);
  const [effects, setEffects] = useState(!lite); const [slow, setSlow] = useState(false);
  return (
    <Canvas
      dpr={[1, Math.min(dpr, 2)]} shadows={lite ? false : "variance"} camera={{ position: [0, 0, 8.2], fov: 38 }}
      gl={{ antialias: lite, powerPreference: 'high-performance' }}
      onCreated={() => { stage.ready = true; dispatchEvent(new Event('scene:ready')); }}
    >
      <color attach="background" args={['#0b0b0c']} />
      <fog attach="fog" args={['#0b0b0c', 7.5, 17]} />
      {/* Slow device: lower the sharpness first, then drop the glow, then the shadows */}
      <PerformanceMonitor onDecline={() => { if (dpr > 1.25) setDpr(1.25); else if (effects) setEffects(false); else { setDpr(1); setSlow(true); } }} />
      <Sculpture lite={lite} still={still} shade={!lite && !slow} />
      {effects && <EffectComposer multisampling={4}><Bloom intensity={0.22} luminanceThreshold={0.72} luminanceSmoothing={0.3} mipmapBlur /></EffectComposer>}
    </Canvas>
  );
}
