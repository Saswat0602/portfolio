'use client';

import { useEffect, useRef, type PointerEvent, type RefObject } from 'react';

export type SolarMonolithsTheme = 'light' | 'dark';
export type ArchLayoutId = 'courtyard' | 'colonnade' | 'monoliths';

type MaterialTone = 'stone' | 'plaster' | 'concrete' | 'terracotta';
type Point2D = readonly [number, number];

interface BoxMonolith {
  readonly type: 'box';
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly d: number;
  readonly h: number;
  readonly tone: MaterialTone;
}

interface CylinderMonolith {
  readonly type: 'cylinder';
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly h: number;
  readonly tone: MaterialTone;
}

type ArchMonolith = BoxMonolith | CylinderMonolith;

interface ToneColors {
  readonly top: string;
  readonly lit: string;
  readonly shade: string;
  readonly edge: string;
}

interface SolarState {
  width: number;
  height: number;
  dpr: number;
  sunX: number;
  sunY: number;
  vSunX: number;
  vSunY: number;
  targetSunX: number;
  targetSunY: number;
  smoothAlt: number;
  orbitAngle: number;
  pointerActive: boolean;
}

export interface SolarMonolithsProps {
  theme?: SolarMonolithsTheme;
  layoutId?: ArchLayoutId;
  altitudeDeg?: number;
  slowOrbit?: boolean;
  telemetryRef?: RefObject<HTMLElement | null> | null;
  className?: string;
}

const ARCH_LAYOUTS: Record<ArchLayoutId, readonly ArchMonolith[]> = {
  courtyard: [
    { type: 'box', x: -0.06, y: 0.04, w: 0.34, d: 0.28, h: 0.045, tone: 'stone' },
    { type: 'box', x: -0.04, y: 0.06, w: 0.22, d: 0.17, h: 0.088, tone: 'plaster' },
    { type: 'box', x: -0.34, y: -0.14, w: 0.075, d: 0.44, h: 0.22, tone: 'plaster' },
    { type: 'box', x: -0.16, y: -0.32, w: 0.43, d: 0.075, h: 0.22, tone: 'plaster' },
    { type: 'box', x: 0.24, y: -0.16, w: 0.125, d: 0.15, h: 0.36, tone: 'concrete' },
    { type: 'cylinder', x: 0.19, y: 0.19, r: 0.052, h: 0.31, tone: 'terracotta' },
    { type: 'box', x: -0.19, y: 0.25, w: 0.19, d: 0.055, h: 0.07, tone: 'concrete' },
  ],
  colonnade: [
    { type: 'box', x: 0.0, y: 0.14, w: 0.74, d: 0.19, h: 0.05, tone: 'stone' },
    { type: 'box', x: 0.0, y: -0.24, w: 0.72, d: 0.072, h: 0.25, tone: 'plaster' },
    { type: 'cylinder', x: -0.3, y: 0.02, r: 0.038, h: 0.32, tone: 'plaster' },
    { type: 'box', x: -0.15, y: 0.02, w: 0.068, d: 0.068, h: 0.32, tone: 'concrete' },
    { type: 'cylinder', x: 0.0, y: 0.02, r: 0.042, h: 0.35, tone: 'terracotta' },
    { type: 'box', x: 0.15, y: 0.02, w: 0.068, d: 0.068, h: 0.32, tone: 'concrete' },
    { type: 'cylinder', x: 0.3, y: 0.02, r: 0.038, h: 0.32, tone: 'plaster' },
    { type: 'box', x: 0.36, y: -0.13, w: 0.09, d: 0.2, h: 0.19, tone: 'stone' },
  ],
  monoliths: [
    { type: 'box', x: 0.02, y: 0.03, w: 0.56, d: 0.44, h: 0.036, tone: 'stone' },
    { type: 'box', x: -0.18, y: -0.05, w: 0.085, d: 0.34, h: 0.38, tone: 'concrete' },
    { type: 'box', x: -0.06, y: -0.05, w: 0.085, d: 0.34, h: 0.3, tone: 'plaster' },
    { type: 'cylinder', x: 0.16, y: -0.14, r: 0.062, h: 0.4, tone: 'terracotta' },
    { type: 'box', x: 0.17, y: 0.13, w: 0.16, d: 0.16, h: 0.17, tone: 'plaster' },
    { type: 'box', x: 0.19, y: 0.11, w: 0.09, d: 0.09, h: 0.29, tone: 'concrete' },
    { type: 'box', x: -0.31, y: 0.19, w: 0.11, d: 0.11, h: 0.16, tone: 'plaster' },
  ],
};

function computeConvexHull(points: readonly Point2D[]): Point2D[] {
  const pts = points.slice().sort((a, b) => (a[0] === b[0] ? a[1] - b[1] : a[0] - b[0]));
  const cross = (o: Point2D, a: Point2D, b: Point2D): number =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

  const lower: Point2D[] = [];
  for (const pt of pts) {
    while (lower.length >= 2) {
      const o = lower[lower.length - 2];
      const a = lower[lower.length - 1];
      if (!o || !a || cross(o, a, pt) > 0) break;
      lower.pop();
    }
    lower.push(pt);
  }

  const upper: Point2D[] = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const pt = pts[i];
    if (!pt) continue;
    while (upper.length >= 2) {
      const o = upper[upper.length - 2];
      const a = upper[upper.length - 1];
      if (!o || !a || cross(o, a, pt) > 0) break;
      upper.pop();
    }
    upper.push(pt);
  }

  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

export default function SolarMonoliths({
  theme = 'light',
  layoutId = 'courtyard',
  altitudeDeg = 34,
  slowOrbit = false,
  telemetryRef = null,
  className = '',
}: SolarMonolithsProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const shadowCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const isDark = theme === 'dark';
  const accent = isDark ? '#D96443' : '#C84B31';

  const propsRef = useRef({ isDark, accent, layoutId, altitudeDeg, slowOrbit });

  useEffect(() => {
    propsRef.current = { isDark, accent, layoutId, altitudeDeg, slowOrbit };
  }, [isDark, accent, layoutId, altitudeDeg, slowOrbit]);

  const stateRef = useRef<SolarState>({
    width: 0,
    height: 0,
    dpr: 1,
    sunX: -0.68,
    sunY: -0.52,
    vSunX: 0,
    vSunY: 0,
    targetSunX: -0.68,
    targetSunY: -0.52,
    smoothAlt: altitudeDeg,
    orbitAngle: -2.4,
    pointerActive: false,
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!shadowCanvasRef.current) {
      shadowCanvasRef.current = document.createElement('canvas');
    }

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

    const resize = (w: number, h: number): void => {
      const st = stateRef.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      st.width = w;
      st.height = h;
      st.dpr = dpr;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const sh = shadowCanvasRef.current;
      if (sh) {
        sh.width = canvas.width;
        sh.height = canvas.height;
      }
    };

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) resize(width, height);
      }
    });
    ro.observe(container);

    const drawShadowsOnBuffer = (
      shCtx: CanvasRenderingContext2D,
      items: readonly ArchMonolith[],
      cx: number,
      cy: number,
      scale: number,
      ux: number,
      uy: number,
      tanFactor: number,
      expandPx: number
    ): void => {
      shCtx.clearRect(0, 0, stateRef.current.width, stateRef.current.height);
      shCtx.fillStyle = '#000000';

      for (const m of items) {
        const mx = cx + m.x * scale;
        const my = cy + m.y * scale;
        const hPx = m.h * scale;
        const shadowLen = hPx * tanFactor;
        const sx = -ux * shadowLen;
        const sy = -uy * shadowLen;

        if (m.type === 'box') {
          const hw = m.w * scale * 0.5 + expandPx;
          const hd = m.d * scale * 0.5 + expandPx;
          const pts: Point2D[] = [
            [mx - hw, my - hd],
            [mx + hw, my - hd],
            [mx + hw, my + hd],
            [mx - hw, my + hd],
            [mx - hw + sx, my - hd + sy],
            [mx + hw + sx, my - hd + sy],
            [mx + hw + sx, my + hd + sy],
            [mx - hw + sx, my + hd + sy],
          ];
          const hull = computeConvexHull(pts);
          shCtx.beginPath();
          hull.forEach((pt, idx) => {
            if (idx === 0) shCtx.moveTo(pt[0], pt[1]);
            else shCtx.lineTo(pt[0], pt[1]);
          });
          shCtx.closePath();
          shCtx.fill();
        } else {
          const r = m.r * scale + expandPx;
          const len = Math.hypot(sx, sy);

          shCtx.beginPath();
          shCtx.arc(mx, my, r, 0, Math.PI * 2);
          shCtx.arc(mx + sx, my + sy, r, 0, Math.PI * 2);
          shCtx.fill();

          if (len > 0.5) {
            const px = (-sy / len) * r;
            const py = (sx / len) * r;
            shCtx.beginPath();
            shCtx.moveTo(mx + px, my + py);
            shCtx.lineTo(mx + sx + px, my + sy + py);
            shCtx.lineTo(mx + sx - px, my + sy - py);
            shCtx.lineTo(mx - px, my - py);
            shCtx.closePath();
            shCtx.fill();
          }
        }
      }
    };

    const tick = (now: number): void => {
      rafId = 0;
      if (disposed || document.hidden || !inView) return;
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;

      const st = stateRef.current;
      const {
        isDark: dark,
        accent: accentColor,
        layoutId: layout,
        altitudeDeg: altDeg,
        slowOrbit: orbit,
      } = propsRef.current;
      const { width, height, dpr } = st;

      if (width > 0 && height > 0) {
        if (orbit && !st.pointerActive) {
          st.orbitAngle += dt * 0.42;
          st.targetSunX = Math.cos(st.orbitAngle) * 0.82;
          st.targetSunY = Math.sin(st.orbitAngle) * 0.82;
        }

        const k = 95;
        const d = 17.5;
        st.vSunX += ((st.targetSunX - st.sunX) * k - st.vSunX * d) * dt;
        st.vSunY += ((st.targetSunY - st.sunY) * k - st.vSunY * d) * dt;
        st.sunX += st.vSunX * dt;
        st.sunY += st.vSunY * dt;

        st.smoothAlt += (altDeg - st.smoothAlt) * Math.min(1, dt * 12);

        const sunDist = Math.hypot(st.sunX, st.sunY);
        const ux = sunDist > 0.001 ? st.sunX / sunDist : -0.707;
        const uy = sunDist > 0.001 ? st.sunY / sunDist : -0.707;

        const clampedAlt = Math.max(10, Math.min(82, st.smoothAlt));
        const altRad = (clampedAlt * Math.PI) / 180;
        const tanFactor = Math.min(3.4, 1 / Math.tan(altRad));

        const cx = width * 0.5;
        const cy = height * 0.5;
        const scale = Math.min(width * 0.88, height * 0.94);

        const groundGrad = ctx.createRadialGradient(
          cx + ux * scale * 0.55,
          cy + uy * scale * 0.55,
          scale * 0.05,
          cx,
          cy,
          Math.max(width, height) * 0.85
        );
        if (dark) {
          groundGrad.addColorStop(0, '#201F1D');
          groundGrad.addColorStop(1, '#141413');
        } else {
          groundGrad.addColorStop(0, '#FBF9F4');
          groundGrad.addColorStop(1, '#EDE9DF');
        }
        ctx.fillStyle = groundGrad;
        ctx.fillRect(0, 0, width, height);

        const gridStep = Math.max(36, scale * 0.09);
        ctx.strokeStyle = dark ? 'rgba(243,242,238,0.04)' : 'rgba(20,20,19,0.045)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let gx = cx % gridStep; gx < width; gx += gridStep) {
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, height);
        }
        for (let gy = cy % gridStep; gy < height; gy += gridStep) {
          ctx.moveTo(0, gy);
          ctx.lineTo(width, gy);
        }
        ctx.stroke();

        const items = ARCH_LAYOUTS[layout].slice().sort((a, b) => a.h - b.h);

        const sh = shadowCanvasRef.current;
        const shCtx = sh?.getContext('2d') ?? null;
        if (sh && shCtx) {
          shCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

          drawShadowsOnBuffer(shCtx, items, cx, cy, scale, ux, uy, tanFactor * 1.03, 2.4);
          ctx.save();
          ctx.globalAlpha = dark ? 0.22 : 0.065;
          ctx.drawImage(sh, 0, 0, width, height);

          drawShadowsOnBuffer(shCtx, items, cx, cy, scale, ux, uy, tanFactor, 0);
          ctx.globalAlpha = dark ? 0.56 : 0.19;
          ctx.drawImage(sh, 0, 0, width, height);
          ctx.restore();
        }

        const toneMap: Record<MaterialTone, ToneColors> = dark
          ? {
              plaster: { top: '#353430', lit: '#4A4842', shade: '#1F1E1C', edge: 'rgba(243,242,238,0.18)' },
              concrete: { top: '#2A2A28', lit: '#3C3C39', shade: '#191918', edge: 'rgba(243,242,238,0.16)' },
              stone: { top: '#252421', lit: '#34322E', shade: '#181715', edge: 'rgba(243,242,238,0.14)' },
              terracotta: { top: '#B6472E', lit: '#D46247', shade: '#6E2616', edge: 'rgba(255,220,210,0.25)' },
            }
          : {
              plaster: { top: '#F7F4ED', lit: '#FFFFFF', shade: '#D2CCC0', edge: 'rgba(20,20,19,0.16)' },
              concrete: { top: '#E5E1D8', lit: '#F2EFE8', shade: '#BCB7AC', edge: 'rgba(20,20,19,0.18)' },
              stone: { top: '#ECE7DC', lit: '#F6F3EC', shade: '#C9C3B6', edge: 'rgba(20,20,19,0.14)' },
              terracotta: { top: '#C84B31', lit: '#DC654B', shade: '#8C2F1B', edge: 'rgba(40,14,8,0.22)' },
            };

        const liftFactor = 0.055;

        for (const m of items) {
          const mx = cx + m.x * scale;
          const my = cy + m.y * scale;
          const colors = toneMap[m.tone];
          const hPx = m.h * scale;
          const bevelX = -ux * Math.min(8, hPx * liftFactor);
          const bevelY = -uy * Math.min(8, hPx * liftFactor);

          if (m.type === 'box') {
            const wPx = m.w * scale;
            const dPx = m.d * scale;
            const x0 = mx - wPx * 0.5;
            const y0 = my - dPx * 0.5;

            ctx.fillStyle = colors.shade;
            ctx.fillRect(x0 + bevelX, y0 + bevelY, wPx, dPx);

            const topGrad = ctx.createLinearGradient(
              x0 + ux * wPx * 0.6,
              y0 + uy * dPx * 0.6,
              x0 + wPx - ux * wPx * 0.4,
              y0 + dPx - uy * dPx * 0.4
            );
            topGrad.addColorStop(0, colors.lit);
            topGrad.addColorStop(1, colors.top);
            ctx.fillStyle = topGrad;
            ctx.fillRect(x0, y0, wPx, dPx);

            ctx.strokeStyle = colors.edge;
            ctx.lineWidth = 1;
            ctx.strokeRect(x0 + 0.5, y0 + 0.5, wPx - 1, dPx - 1);

            ctx.strokeStyle = dark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.85)';
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            if (ux < 0) {
              ctx.moveTo(x0 + 1, y0 + 1);
              ctx.lineTo(x0 + 1, y0 + dPx - 1);
            } else {
              ctx.moveTo(x0 + wPx - 1, y0 + 1);
              ctx.lineTo(x0 + wPx - 1, y0 + dPx - 1);
            }
            if (uy < 0) {
              ctx.moveTo(x0 + 1, y0 + 1);
              ctx.lineTo(x0 + wPx - 1, y0 + 1);
            } else {
              ctx.moveTo(x0 + 1, y0 + dPx - 1);
              ctx.lineTo(x0 + wPx - 1, y0 + dPx - 1);
            }
            ctx.stroke();
          } else {
            const r = m.r * scale;

            ctx.fillStyle = colors.shade;
            ctx.beginPath();
            ctx.arc(mx + bevelX, my + bevelY, r, 0, Math.PI * 2);
            ctx.fill();

            const capGrad = ctx.createRadialGradient(
              mx + ux * r * 0.45,
              my + uy * r * 0.45,
              r * 0.08,
              mx,
              my,
              r
            );
            capGrad.addColorStop(0, colors.lit);
            capGrad.addColorStop(1, colors.top);

            ctx.fillStyle = capGrad;
            ctx.beginPath();
            ctx.arc(mx, my, r, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = colors.edge;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        const indR = Math.min(width, height) * 0.43;
        const sunIndX = cx + ux * indR;
        const sunIndY = cy + uy * indR;
        ctx.save();
        ctx.strokeStyle = dark ? 'rgba(243,242,238,0.28)' : 'rgba(20,20,19,0.24)';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(sunIndX, sunIndY);
        ctx.lineTo(sunIndX - ux * 22, sunIndY - uy * 22);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.arc(sunIndX, sunIndY, 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(sunIndX, sunIndY, 8.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        if (telemetryRef?.current) {
          const azDeg = Math.round(((Math.atan2(uy, ux) * 180) / Math.PI + 450) % 360);
          telemetryRef.current.textContent = `AZ ${String(azDeg).padStart(3, '0')}° · ALT ${Math.round(
            clampedAlt
          )}°`;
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

  const updateSunFromPointer = (e: PointerEvent<HTMLCanvasElement>): void => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const st = stateRef.current;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    st.pointerActive = true;
    st.targetSunX = nx;
    st.targetSunY = ny;
    st.orbitAngle = Math.atan2(ny, nx);
  };

  return (
    <div ref={containerRef} className={`w-full h-full relative ${className}`}>
      <canvas
        ref={canvasRef}
        onPointerMove={updateSunFromPointer}
        onPointerDown={updateSunFromPointer}
        onPointerLeave={() => {
          stateRef.current.pointerActive = false;
        }}
        className="w-full h-full block touch-none cursor-crosshair"
        aria-label="Interactive Solar Monoliths Architectural Cast Shadows"
      />
    </div>
  );
}