'use client';
import { Canvas } from '@react-three/fiber';
import { stage } from '@/lib/motion';
import { Portrait } from './Portrait';

export default function Scene({ lite, still }: { lite: boolean; still: boolean }) {
  return (
    <Canvas
      flat dpr={[1, lite ? 1.5 : 2]} camera={{ position: [0, 0, 8.2], fov: 38 }}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      onCreated={() => { stage.ready = true; dispatchEvent(new Event('scene:ready')); }}
    >
      <color attach="background" args={['#0b0b0c']} />
      <Portrait still={still} />
    </Canvas>
  );
}
