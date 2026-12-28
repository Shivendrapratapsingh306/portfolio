'use client';
import { useEffect, useRef } from 'react';
import { calm, stage } from '@/lib/motion';

const CELL = 12;
const COLOURS = ['#ededed', '#ededed', '#ededed', '#d9a441', '#6f73e8', '#f07c7c'];
const PRESSABLE = 'a, button, label, input, [role="button"]';
type Tile = { x: number; y: number; vx: number; vy: number; life: number; colour: string };

/**
 * The pointer is one amber tile from the portrait. Four corners travel with it and frame whatever can be pressed.
 * Moving leaves a short trail of tiles on a grid. Only for a mouse, and never when less motion is asked for.
 */
export function Cursor() {
  const tile = useRef<HTMLDivElement>(null), word = useRef<HTMLSpanElement>(null), frame = useRef<HTMLDivElement>(null), trail = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(forced-colors: active)').matches || calm()) return;
    const root = document.documentElement, canvas = trail.current!, ink = canvas.getContext('2d')!, box = frame.current!;
    let x = 0, y = 0, id = 0, last = 0, seen = false, down = false, label = '', cell = '';
    let target: Element | null = null; const now = { x: 0, y: 0, w: 26, h: 26, c: 7 }; let tiles: Tile[] = [];

    const size = () => { const d = Math.min(devicePixelRatio || 1, 2); canvas.width = innerWidth * d; canvas.height = innerHeight * d; ink.setTransform(d, 0, 0, d, 0, 0); };
    const wake = () => { if (!id) { last = performance.now(); id = requestAnimationFrame(loop); } };
    const add = (px: number, py: number, vx = 0, vy = 0) => { tiles.push({ x: px, y: py, vx, vy, life: 1, colour: COLOURS[Math.floor(Math.random() * COLOURS.length)] }); if (tiles.length > 70) tiles.shift(); };

    const look = (el: Element | null) => {
      const card = el?.closest<HTMLElement>('[data-cursor]');
      target = card ? card.querySelector('[data-frame]') || card : el?.closest(PRESSABLE) || null;
      // A hidden radio button sits inside its visible label
      if (target instanceof HTMLInputElement && target.parentElement?.tagName === 'LABEL') target = target.parentElement;
      const next = card?.dataset.cursor || '';
      if (next !== label) { label = next; if (next) word.current!.textContent = next; tile.current!.dataset.label = next ? 'on' : ''; }
      tile.current!.dataset.quiet = target && !next ? 'on' : '';
    };
    const place = () => { tile.current!.style.transform = `translate3d(${x}px, ${y}px, 0)`; };

    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const ox = x, oy = y; x = e.clientX; y = e.clientY;
      if (!seen) { seen = true; now.x = x; now.y = y; root.classList.add('tile-cursor'); }
      else if (!target && !stage.near) {
        // Fill in the squares crossed since the last move, so a fast flick has no gaps
        const steps = Math.min(24, Math.ceil(Math.hypot(x - ox, y - oy) / (CELL * 0.8)));
        for (let i = 1; i <= steps; i++) {
          const gx = Math.floor((ox + ((x - ox) * i) / steps) / CELL), gy = Math.floor((oy + ((y - oy) * i) / steps) / CELL), k = gx + ',' + gy;
          if (k !== cell) { cell = k; add((gx + 0.5) * CELL, (gy + 0.5) * CELL); }
        }
      }
      place(); look(e.target as Element); wake();
    };
    const press = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      down = true; tile.current!.dataset.down = 'on';
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + Math.random() * 0.4, s = 90 + Math.random() * 130; add(x, y, Math.cos(a) * s, Math.sin(a) * s); }
      wake();
    };
    const lift = () => { down = false; tile.current!.dataset.down = ''; wake(); };
    // The page can move under a still mouse
    const scrolled = () => { if (seen) { look(document.elementFromPoint(x, y)); wake(); } };
    const leave = () => { seen = false; root.classList.remove('tile-cursor'); };

    function loop(t: number) {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (target && !target.isConnected) look(document.elementFromPoint(x, y));
      let gx = x, gy = y, gw = 26, gh = 26, gc = 7;
      if (target) {
        const r = target.getBoundingClientRect(), big = r.width > 420, pad = big ? -16 : 7;
        gx = r.left + r.width / 2; gy = r.top + r.height / 2; gw = r.width + pad * 2; gh = r.height + pad * 2; gc = big ? 30 : 11;
      } else if (stage.near) { gw = gh = Math.min(236, innerHeight * 0.27); gc = 26; }
      box.dataset.near = stage.near && !target ? 'on' : '';
      if (down) { gw -= target ? 10 : gw * 0.3; gh -= target ? 10 : gh * 0.3; }
      const k = 1 - Math.exp(-dt * (target ? 15 : 20));
      now.x += (gx - now.x) * k; now.y += (gy - now.y) * k; now.w += (gw - now.w) * k; now.h += (gh - now.h) * k; now.c += (gc - now.c) * k;
      box.style.transform = `translate3d(${now.x - now.w / 2}px, ${now.y - now.h / 2}px, 0)`;
      box.style.width = now.w + 'px'; box.style.height = now.h + 'px'; box.style.setProperty('--c', now.c + 'px');

      ink.clearRect(0, 0, innerWidth, innerHeight);
      tiles = tiles.filter(p => (p.life -= dt * (p.vx || p.vy ? 1.9 : 2.3)) > 0);
      for (const p of tiles) {
        p.x += p.vx * dt; p.y += p.vy * dt; const s = 8 * Math.sqrt(p.life);
        ink.globalAlpha = p.life * 0.85; ink.fillStyle = p.colour; ink.fillRect(p.x - s / 2, p.y - s / 2, s, s);
      }
      ink.globalAlpha = 1;
      const settled = Math.abs(gx - now.x) + Math.abs(gy - now.y) + Math.abs(gw - now.w) + Math.abs(gh - now.h) < 0.3;
      id = tiles.length || !settled ? requestAnimationFrame(loop) : 0;
    }

    size(); addEventListener('resize', size); addEventListener('pointermove', move, { passive: true }); addEventListener('pointerdown', press); addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
    addEventListener('scroll', scrolled, { passive: true, capture: true }); root.addEventListener('pointerleave', leave); addEventListener('portrait:near', wake); addEventListener('cursor:look', scrolled);
    return () => {
      cancelAnimationFrame(id); leave(); removeEventListener('resize', size); removeEventListener('pointermove', move); removeEventListener('pointerdown', press); removeEventListener('pointerup', lift); removeEventListener('pointercancel', lift);
      removeEventListener('scroll', scrolled, { capture: true }); root.removeEventListener('pointerleave', leave); removeEventListener('portrait:near', wake); removeEventListener('cursor:look', scrolled);
    };
  }, []);

  return (
    <div aria-hidden="true" className="cursor">
      <canvas ref={trail} className="cursor-trail" />
      <div ref={frame} className="cursor-frame"><i /><i /><i /><i /></div>
      <div ref={tile} className="cursor-tile"><b><span ref={word} /></b></div>
    </div>
  );
}
