'use client';

import { useEffect, useRef, type PointerEvent, type RefObject } from 'react';

export type LiquidInkTheme = 'light' | 'dark';
export type LiquidInkCursorMode = 'merge' | 'divide';
export type LiquidInkStyle = 'sumi' | 'contour';
export type LiquidInkCohesion = 'tight' | 'loose';

type Point2D = readonly [number, number];
type EdgeIndex = 0 | 1 | 2 | 3;
type EdgePair = readonly [EdgeIndex, EdgeIndex];

interface Droplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

interface PointerState {
  x: number;
  y: number;
  smoothX: number;
  smoothY: number;
  active: boolean;
  energy: number;
}

interface Splash {
  x: number;
  y: number;
  age: number;
}

interface SimulationState {
  width: number;
  height: number;
  droplets: Droplet[];
  pointer: PointerState;
  splashes: Splash[];
}

export interface LiquidInkProps {
  theme?: LiquidInkTheme;
  cursorMode?: LiquidInkCursorMode;
  inkStyle?: LiquidInkStyle;
  cohesion?: LiquidInkCohesion;
  telemetryRef?: RefObject<HTMLElement | null> | null;
  className?: string;
}

const DROPLET_RADII: readonly number[] = [1.28, 1.12, 0.96, 0.88, 0.82, 0.74, 0.68, 0.62, 0.56];

const MS_CONTOUR_EDGES: readonly (readonly EdgePair[])[] = [
  [],
  [[3, 2]],
  [[2, 1]],
  [[3, 1]],
  [[0, 1]],
  [[0, 3], [1, 2]],
  [[0, 2]],
  [[0, 3]],
  [[0, 3]],
  [[0, 2]],
  [[0, 1], [3, 2]],
  [[0, 1]],
  [[3, 1]],
  [[2, 1]],
  [[3, 2]],
  [],
];

function createInitialDroplets(w: number, h: number): Droplet[] {
  const cx = w * 0.5;
  const cy = h * 0.5;
  const baseR = Math.min(w, h) * 0.085;

  return DROPLET_RADII.map((mul, i) => {
    const angle = (i / DROPLET_RADII.length) * Math.PI * 2 + 0.35;
    const dist = (i === 0 ? 0.08 : 0.42 + (i % 3) * 0.28) * Math.min(w, h) * 0.24;
    return {
      x: cx + Math.cos(angle) * dist,
      y: cy + Math.sin(angle) * dist,
      vx: Math.cos(angle + 1.4) * 16,
      vy: Math.sin(angle + 1.4) * 16,
      r: Math.max(18, baseR * mul),
    };
  });
}

export default function LiquidInk({
  theme = 'light',
  cursorMode = 'merge',
  inkStyle = 'sumi',
  cohesion = 'tight',
  telemetryRef = null,
  className = '',
}: LiquidInkProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const isDark = theme === 'dark';

  const propsRef = useRef({ isDark, cursorMode, inkStyle, cohesion });

  useEffect(() => {
    propsRef.current = { isDark, cursorMode, inkStyle, cohesion };
  }, [isDark, cursorMode, inkStyle, cohesion]);

  const simRef = useRef<SimulationState>({
    width: 0,
    height: 0,
    droplets: [],
    pointer: { x: 0, y: 0, smoothX: 0, smoothY: 0, active: false, energy: 0 },
    splashes: [],
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let inView = true;
    let disposed = false;

    const startLoop = () => {
      if (disposed || rafId || document.hidden || !inView) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const COLS = 92;
    const ROWS = 58;
    const field = new Float32Array((COLS + 1) * (ROWS + 1));

    const resize = (w: number, h: number): void => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const sim = simRef.current;
      const wasEmpty = sim.droplets.length === 0;
      sim.width = w;
      sim.height = h;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (wasEmpty) {
        sim.droplets = createInitialDroplets(w, h);
        sim.pointer.smoothX = w * 0.5;
        sim.pointer.smoothY = h * 0.5;
      } else {
        const baseR = Math.min(w, h) * 0.085;
        for (let i = 0; i < sim.droplets.length; i++) {
          const d = sim.droplets[i];
          if (!d) continue;
          d.r = Math.max(18, baseR * (DROPLET_RADII[i] ?? 0.7));
          d.x = Math.max(d.r + 20, Math.min(w - d.r - 20, d.x));
          d.y = Math.max(d.r + 20, Math.min(h - d.r - 20, d.y));
        }
      }
    };

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) resize(width, height);
      }
    });
    ro.observe(container);

    const interp = (a: number, b: number, iso: number): number => {
      const denom = b - a;
      if (Math.abs(denom) < 1e-6) return 0.5;
      const t = (iso - a) / denom;
      return t < 0 ? 0 : t > 1 ? 1 : t;
    };

    const edgePt = (
      edge: EdgeIndex,
      x0: number,
      y0: number,
      cw: number,
      ch: number,
      tl: number,
      tr: number,
      br: number,
      bl: number,
      iso: number
    ): Point2D => {
      if (edge === 0) return [x0 + interp(tl, tr, iso) * cw, y0];
      if (edge === 1) return [x0 + cw, y0 + interp(tr, br, iso) * ch];
      if (edge === 2) return [x0 + interp(bl, br, iso) * cw, y0 + ch];
      return [x0, y0 + interp(tl, bl, iso) * ch];
    };

    const addPoly = (pathCtx: CanvasRenderingContext2D, pts: readonly Point2D[]): void => {
      const first = pts[0];
      if (!first) return;
      pathCtx.moveTo(first[0], first[1]);
      for (let k = 1; k < pts.length; k++) {
        const pt = pts[k];
        if (pt) pathCtx.lineTo(pt[0], pt[1]);
      }
      pathCtx.closePath();
    };

    const strokeIsoContour = (iso: number, strokeColor: string, lineWidth: number): void => {
      const { width, height } = simRef.current;
      const cw = width / COLS;
      const ch = height / ROWS;

      ctx.beginPath();
      for (let j = 0; j < ROWS; j++) {
        const y0 = j * ch;
        const r0 = j * (COLS + 1);
        const r1 = (j + 1) * (COLS + 1);

        for (let i = 0; i < COLS; i++) {
          const tl = field[r0 + i] ?? 0;
          const tr = field[r0 + i + 1] ?? 0;
          const br = field[r1 + i + 1] ?? 0;
          const bl = field[r1 + i] ?? 0;

          const code =
            (tl >= iso ? 8 : 0) |
            (tr >= iso ? 4 : 0) |
            (br >= iso ? 2 : 0) |
            (bl >= iso ? 1 : 0);
          if (code === 0 || code === 15) continue;

          const x0 = i * cw;
          const segs = MS_CONTOUR_EDGES[code];
          if (!segs) continue;

          for (const [eA, eB] of segs) {
            const [xA, yA] = edgePt(eA, x0, y0, cw, ch, tl, tr, br, bl, iso);
            const [xB, yB] = edgePt(eB, x0, y0, cw, ch, tl, tr, br, bl, iso);
            ctx.moveTo(xA, yA);
            ctx.lineTo(xB, yB);
          }
        }
      }
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    };

    const tick = (now: number): void => {
      rafId = 0;
      if (disposed || document.hidden || !inView) return;
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;
      const tSec = now * 0.001;

      const sim = simRef.current;
      const { isDark: dark, cursorMode: mode, inkStyle: style, cohesion: coh } = propsRef.current;
      const { width, height, droplets, pointer, splashes } = sim;

      if (width > 0 && height > 0 && droplets.length > 0) {
        const cx = width * 0.5;
        const cy = height * 0.5;
        const isTight = coh === 'tight';

        const targetEnergy = pointer.active ? 1 : 0;
        pointer.energy += (targetEnergy - pointer.energy) * Math.min(1, dt * 10);
        if (pointer.active) {
          pointer.smoothX += (pointer.x - pointer.smoothX) * Math.min(1, dt * 18);
          pointer.smoothY += (pointer.y - pointer.smoothY) * Math.min(1, dt * 18);
        }

        for (let i = splashes.length - 1; i >= 0; i--) {
          const sp = splashes[i];
          if (!sp) continue;
          sp.age += dt;
          if (sp.age >= 0.55) splashes.splice(i, 1);
        }

        const centerPull = isTight ? 1.45 : 0.55;
        const pairAttract = isTight ? 320 : 120;
        const damping = isTight ? 2.1 : 1.55;

        for (let i = 0; i < droplets.length; i++) {
          const a = droplets[i];
          if (!a) continue;

          let fx = (cx - a.x) * centerPull + Math.sin(tSec * 0.65 + i * 1.9) * 14;
          let fy = (cy - a.y) * centerPull + Math.cos(tSec * 0.55 + i * 2.3) * 14;

          for (let j = 0; j < droplets.length; j++) {
            if (i === j) continue;
            const b = droplets[j];
            if (!b) continue;

            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy) || 0.001;
            const ux = dx / dist;
            const uy = dy / dist;

            const minComfort = (a.r + b.r) * (isTight ? 0.62 : 0.88);
            const attractRange = (a.r + b.r) * 3.1;

            if (dist < minComfort) {
              const push = ((minComfort - dist) / minComfort) * 380;
              fx -= ux * push;
              fy -= uy * push;
            } else if (dist < attractRange) {
              const pull = (1 - dist / attractRange) * pairAttract;
              fx += ux * pull;
              fy += uy * pull;
            }
          }

          if (pointer.energy > 0.01) {
            const dx = pointer.smoothX - a.x;
            const dy = pointer.smoothY - a.y;
            const dist = Math.hypot(dx, dy) || 0.001;
            const ux = dx / dist;
            const uy = dy / dist;

            if (mode === 'merge') {
              const range = Math.min(width, height) * 0.55;
              if (dist < range && dist > a.r * 0.45) {
                const pull = (1 - dist / range) * 620 * pointer.energy;
                fx += ux * pull;
                fy += uy * pull;
              }
            } else {
              const repelR = Math.min(width, height) * 0.34;
              if (dist < repelR) {
                const norm = 1 - dist / repelR;
                const push = norm * norm * 1650 * pointer.energy;
                fx -= ux * push;
                fy -= uy * push;
              }
            }
          }

          a.vx += (fx - a.vx * damping) * dt;
          a.vy += (fy - a.vy * damping) * dt;
        }

        const padX = 56;
        const padY = 56;
        for (const d of droplets) {
          d.x += d.vx * dt;
          d.y += d.vy * dt;

          if (d.x < padX) {
            d.x = padX;
            d.vx = Math.abs(d.vx) * 0.55;
          } else if (d.x > width - padX) {
            d.x = width - padX;
            d.vx = -Math.abs(d.vx) * 0.55;
          }
          if (d.y < padY) {
            d.y = padY;
            d.vy = Math.abs(d.vy) * 0.55;
          } else if (d.y > height - padY) {
            d.y = height - padY;
            d.vy = -Math.abs(d.vy) * 0.55;
          }
        }

        const cw = width / COLS;
        const ch = height / ROWS;
        const nDrops = droplets.length;
        const usePointerBead = mode === 'merge' && pointer.energy > 0.02;
        const pointerBeadR = Math.min(width, height) * 0.072 * pointer.energy;
        const pointerBeadR2 = pointerBeadR * pointerBeadR;

        const r2Arr = new Float32Array(nDrops);
        for (let d = 0; d < nDrops; d++) {
          const drop = droplets[d];
          r2Arr[d] = drop ? drop.r * drop.r : 0;
        }

        for (let j = 0; j <= ROWS; j++) {
          const py = j * ch;
          const rowOff = j * (COLS + 1);
          for (let i = 0; i <= COLS; i++) {
            const px = i * cw;
            let sum = 0;

            for (let d = 0; d < nDrops; d++) {
              const drop = droplets[d];
              if (!drop) continue;
              const dx = px - drop.x;
              const dy = py - drop.y;
              sum += (r2Arr[d] ?? 0) / (dx * dx + dy * dy + 24);
            }

            if (usePointerBead) {
              const dx = px - pointer.smoothX;
              const dy = py - pointer.smoothY;
              sum += pointerBeadR2 / (dx * dx + dy * dy + 24);
            }

            field[rowOff + i] = sum;
          }
        }

        ctx.clearRect(0, 0, width, height);

        const inkColor = dark ? '#EBE8DF' : '#141413';
        const innerRingColor = dark ? 'rgba(22, 22, 21, 0.52)' : 'rgba(250, 249, 246, 0.42)';
        const iso = 1.0;

        ctx.beginPath();
        let activeCells = 0;

        for (let j = 0; j < ROWS; j++) {
          const y0 = j * ch;
          const y1 = y0 + ch;
          const r0 = j * (COLS + 1);
          const r1 = (j + 1) * (COLS + 1);

          for (let i = 0; i < COLS; i++) {
            const tl = field[r0 + i] ?? 0;
            const tr = field[r0 + i + 1] ?? 0;
            const br = field[r1 + i + 1] ?? 0;
            const bl = field[r1 + i] ?? 0;

            const code =
              (tl >= iso ? 8 : 0) |
              (tr >= iso ? 4 : 0) |
              (br >= iso ? 2 : 0) |
              (bl >= iso ? 1 : 0);

            if (code === 0) continue;
            activeCells++;
            const x0 = i * cw;
            const x1 = x0 + cw;

            if (code === 15) {
              ctx.rect(x0 - 0.35, y0 - 0.35, cw + 0.7, ch + 0.7);
              continue;
            }

            const TL: Point2D = [x0, y0];
            const TR: Point2D = [x1, y0];
            const BR: Point2D = [x1, y1];
            const BL: Point2D = [x0, y1];
            const E0 = edgePt(0, x0, y0, cw, ch, tl, tr, br, bl, iso);
            const E1 = edgePt(1, x0, y0, cw, ch, tl, tr, br, bl, iso);
            const E2 = edgePt(2, x0, y0, cw, ch, tl, tr, br, bl, iso);
            const E3 = edgePt(3, x0, y0, cw, ch, tl, tr, br, bl, iso);

            switch (code) {
              case 1:
                addPoly(ctx, [E3, E2, BL]);
                break;
              case 2:
                addPoly(ctx, [E1, BR, E2]);
                break;
              case 3:
                addPoly(ctx, [E3, E1, BR, BL]);
                break;
              case 4:
                addPoly(ctx, [E0, TR, E1]);
                break;
              case 5: {
                const center = (tl + tr + br + bl) * 0.25;
                if (center >= iso) {
                  addPoly(ctx, [E0, TR, E1, E2, BL, E3]);
                } else {
                  addPoly(ctx, [E0, TR, E1]);
                  addPoly(ctx, [E3, E2, BL]);
                }
                break;
              }
              case 6:
                addPoly(ctx, [E0, TR, BR, E2]);
                break;
              case 7:
                addPoly(ctx, [E0, TR, BR, BL, E3]);
                break;
              case 8:
                addPoly(ctx, [TL, E0, E3]);
                break;
              case 9:
                addPoly(ctx, [TL, E0, E2, BL]);
                break;
              case 10: {
                const center = (tl + tr + br + bl) * 0.25;
                if (center >= iso) {
                  addPoly(ctx, [TL, E0, E1, BR, E2, E3]);
                } else {
                  addPoly(ctx, [TL, E0, E3]);
                  addPoly(ctx, [E1, BR, E2]);
                }
                break;
              }
              case 11:
                addPoly(ctx, [TL, E0, E1, BR, BL]);
                break;
              case 12:
                addPoly(ctx, [TL, TR, E1, E3]);
                break;
              case 13:
                addPoly(ctx, [TL, TR, E1, E2, BL]);
                break;
              case 14:
                addPoly(ctx, [TL, TR, BR, E2, E3]);
                break;
              default:
                break;
            }
          }
        }

        ctx.fillStyle = inkColor;
        ctx.fill();

        strokeIsoContour(iso, inkColor, 1.1);

        if (style === 'contour') {
          strokeIsoContour(1.48, innerRingColor, 1.05);
          strokeIsoContour(2.18, innerRingColor, 0.9);
          strokeIsoContour(3.15, innerRingColor, 0.75);
        }

        for (const sp of splashes) {
          const prog = sp.age / 0.55;
          const r = 14 + prog * 110;
          const alpha = (1 - prog) * 0.35;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2);
          ctx.strokeStyle = dark
            ? `rgba(243,242,238,${alpha.toFixed(3)})`
            : `rgba(20,20,19,${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        if (mode === 'divide' && pointer.energy > 0.04) {
          const px = pointer.smoothX;
          const py = pointer.smoothY;
          ctx.save();
          ctx.strokeStyle = dark
            ? `rgba(243,242,238,${(pointer.energy * 0.48).toFixed(3)})`
            : `rgba(20,20,19,${(pointer.energy * 0.42).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.arc(px, py, 20, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.moveTo(px - 5, py);
          ctx.lineTo(px + 5, py);
          ctx.moveTo(px, py - 5);
          ctx.lineTo(px, py + 5);
          ctx.stroke();
          ctx.restore();
        }

        if (telemetryRef?.current) {
          const coverage = ((activeCells / (COLS * ROWS)) * 100).toFixed(1);
          telemetryRef.current.textContent = `ISO 1.00 · ${nDrops} BEADS · AREA ${coverage}%`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const onVis = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener('visibilitychange', onVis);

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? true;
          if (inView) startLoop();
          else stopLoop();
        },
        { rootMargin: '80px 0px', threshold: 0.01 }
      );
      io.observe(container);
    }

    startLoop();
    return () => {
      disposed = true;
      stopLoop();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      ro.disconnect();
    };
  }, [telemetryRef]);

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>): void => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const sim = simRef.current;
    sim.pointer.x = e.clientX - rect.left;
    sim.pointer.y = e.clientY - rect.top;
    if (!sim.pointer.active) {
      sim.pointer.smoothX = sim.pointer.x;
      sim.pointer.smoothY = sim.pointer.y;
    }
    sim.pointer.active = true;
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>): void => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const sim = simRef.current;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    sim.pointer.x = x;
    sim.pointer.y = y;
    sim.pointer.smoothX = x;
    sim.pointer.smoothY = y;
    sim.pointer.active = true;

    sim.splashes.push({ x, y, age: 0 });
    sim.droplets = sim.droplets.map((d) => {
      const dx = d.x - x;
      const dy = d.y - y;
      const dist = Math.hypot(dx, dy) || 1;
      const impulse = Math.max(120, 440 - dist * 0.85);
      return {
        ...d,
        vx: d.vx + (dx / dist) * impulse,
        vy: d.vy + (dy / dist) * impulse,
      };
    });
  };

  const handlePointerLeave = (): void => {
    simRef.current.pointer.active = false;
  };

  return (
    <div ref={containerRef} className={`w-full h-full relative ${className}`}>
      <canvas
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerLeave={handlePointerLeave}
        className="w-full h-full block touch-none cursor-crosshair"
        aria-label="Interactive Liquid Ink Surface Tension Metaballs"
      />
    </div>
  );
}