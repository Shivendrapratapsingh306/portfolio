'use client';
import { useEffect, useRef } from 'react';
import { calm } from '@/lib/motion';

const V = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const F = `precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 m;uniform float s,k,a;
void main(){vec2 d=v-m;d.x*=a;float r=length(d);float w=sin(r*34.-s*5.)*exp(-r*5.5)*k;
vec2 u=v+normalize(d+1e-4)*w*.013;u=(u-.5)/(1.+.025*k)+.5;vec3 c=texture2D(t,u).rgb;gl_FragColor=vec4(c+w*.05,1.);}`;

/** Draws a soft ripple over an image while the pointer is on it. The WebGL context exists only during the hover. */
export function Ripple({ src }: { src: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!, card = canvas.parentElement!;
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches || calm()) return;
    let stop: (() => void) | null = null;
    const enter = () => {
      if (stop) return;
      const c = document.createElement('canvas'); c.width = 1000; c.height = 625; c.className = 'size-full';
      const gl = c.getContext('webgl'); if (!gl) return;
      const make = (type: number, code: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, code); gl.compileShader(s); return s; };
      const pr = gl.createProgram()!; gl.attachShader(pr, make(gl.VERTEX_SHADER, V)); gl.attachShader(pr, make(gl.FRAGMENT_SHADER, F)); gl.linkProgram(pr); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const U = (n: string) => gl.getUniformLocation(pr, n); const um = U('m'), us = U('s'), uk = U('k'); gl.uniform1f(U('a'), 1.6);
      let mx = 0.5, my = 0.5, k = 0, goal = 1, id = 0; const t0 = performance.now();
      const move = (e: PointerEvent) => { const r = card.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; my = 1 - (e.clientY - r.top) / r.height; };
      const end = () => { cancelAnimationFrame(id); card.removeEventListener('pointermove', move); gl.getExtension('WEBGL_lose_context')?.loseContext(); c.remove(); stop = null; };
      const draw = (t: number) => { k += (goal - k) * 0.07; gl.uniform2f(um, mx, my); gl.uniform1f(us, (t - t0) / 1000); gl.uniform1f(uk, k); gl.drawArrays(gl.TRIANGLES, 0, 3); if (!goal && k < 0.01) end(); else id = requestAnimationFrame(draw); };
      stop = () => { goal = 0; };
      const img = new Image(); img.onload = () => {
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        card.appendChild(c); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; id = requestAnimationFrame(draw);
      }; img.src = src;
      card.addEventListener('pointermove', move);
    };
    const leave = () => stop?.();
    card.addEventListener('pointerenter', enter); card.addEventListener('pointerleave', leave);
    return () => { card.removeEventListener('pointerenter', enter); card.removeEventListener('pointerleave', leave); };
  }, [src]);
  return <canvas ref={ref} hidden aria-hidden="true" />;
}
