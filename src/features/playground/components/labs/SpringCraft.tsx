'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from 'react';

export type SpringCraftTheme = 'light' | 'dark';
export type SpringProfileId = 'crisp' | 'editorial' | 'bounce';

type WorkspaceTabId = 'overview' | 'architecture' | 'benchmarks' | 'deploy';
type CtaState = 'idle' | 'processing' | 'verified';
type CSSVars = CSSProperties & Record<`--${string}`, string>;

interface SpringStepResult {
  readonly x: number;
  readonly v: number;
  readonly settled: boolean;
}

interface SpringProfile {
  readonly label: string;
  readonly stiffness: number;
  readonly damping: number;
}

interface CraftProject {
  readonly id: string;
  readonly num: string;
  readonly title: string;
  readonly stack: string;
  readonly year: string;
  readonly metric: string;
  readonly summary: string;
}

interface WorkspaceTab {
  readonly id: WorkspaceTabId;
  readonly label: string;
  readonly headline: string;
  readonly detail: string;
  readonly stat: string;
}

interface IndexSpringState {
  y: number;
  vy: number;
  h: number;
  vh: number;
  targetY: number;
  targetH: number;
  init: boolean;
}

interface TabSpringState {
  x: number;
  vx: number;
  w: number;
  vw: number;
  tx: number;
  tw: number;
  init: boolean;
  historyX: Float32Array;
  historyV: Float32Array;
  historyPtr: number;
  maxXRange: number;
}

interface IconProps {
  className?: string;
  style?: CSSProperties;
}

export interface SpringCraftProps {
  theme?: SpringCraftTheme;
  profileId?: SpringProfileId;
  soundOn?: boolean;
  reduceMotion?: boolean;
  telemetryRef?: RefObject<HTMLElement | null> | null;
  className?: string;
}

const SPRING_PROFILES: Record<SpringProfileId, SpringProfile> = {
  crisp: { label: 'Crisp (180ms)', stiffness: 420, damping: 38 },
  editorial: { label: 'Editorial (320ms)', stiffness: 220, damping: 28 },
  bounce: { label: 'Tactile Bounce', stiffness: 340, damping: 18 },
};

const CRAFT_PROJECTS: readonly [CraftProject, ...CraftProject[]] = [
  {
    id: 'agent-runtime',
    num: '01',
    title: 'Distributed AI Agent Runtime',
    stack: 'Node · Express · SSE · MongoDB',
    year: '2026',
    metric: '18ms TTFT',
    summary:
      'Deterministic tool-calling orchestrator with resumable SSE streams, Zod schema guards, and MongoDB checkpoint persistence.',
  },
  {
    id: 'collab-canvas',
    num: '02',
    title: 'Real-Time Collaborative Canvas',
    stack: 'React · WebGL1 · CRDT · WS',
    year: '2026',
    metric: '120 FPS',
    summary:
      'Spatial infinite canvas supporting sub-frame vector rendering, conflict-free state replication, and optimistic multiplayer cursors.',
  },
  {
    id: 'design-kit',
    num: '03',
    title: 'Design System & Primitive Kit',
    stack: 'TypeScript · ARIA 1.2 · CSS',
    year: '2025',
    metric: '4.1 KB gz',
    summary:
      'Unstyled accessible component primitives featuring roving tabindex, interruptible spring layout transitions, and zero layout shift.',
  },
  {
    id: 'telemetry-api',
    num: '04',
    title: 'High-Throughput Telemetry API',
    stack: 'Node · MongoDB TimeSeries · Redis',
    year: '2025',
    metric: '42k req/s',
    summary:
      'Batched ingestion pipeline with adaptive backpressure, compound index projections, and live P95 anomaly detection.',
  },
];

const WORKSPACE_TABS: readonly [WorkspaceTab, ...WorkspaceTab[]] = [
  {
    id: 'overview',
    label: 'Overview',
    headline: 'Velocity-preserving layout transitions',
    detail:
      'Clicking rapidly mid-flight preserves momentum instead of resetting or snapping awkwardly.',
    stat: '0 dropped frames',
  },
  {
    id: 'architecture',
    label: 'Architecture',
    headline: 'RK4 integrator with direct DOM refs',
    detail:
      'Physics runs inside requestAnimationFrame without triggering React reconciliation on every frame.',
    stat: '4th-order RK4',
  },
  {
    id: 'benchmarks',
    label: 'Benchmarks',
    headline: 'Compositor-only GPU properties',
    detail: 'Indicator slides strictly via translate3d and measured width, preventing layout thrashing.',
    stat: '0.000 CLS',
  },
  {
    id: 'deploy',
    label: 'Deploy',
    headline: 'WCAG 2.3.3 reduced-motion safe',
    detail:
      'Flipping Reduce Motion instantly collapses spatial springs into crisp, zero-displacement switches.',
    stat: '100% accessible',
  },
];

function stepSpringRK4(
  x: number,
  v: number,
  target: number,
  stiffness: number,
  damping: number,
  dt: number
): SpringStepResult {
  const clampedDt = Math.min(0.032, Math.max(0.0001, dt));
  const accel = (pos: number, vel: number): number => (target - pos) * stiffness - vel * damping;

  const a1 = accel(x, v);
  const v1 = v;

  const x2 = x + v1 * clampedDt * 0.5;
  const v2 = v + a1 * clampedDt * 0.5;
  const a2 = accel(x2, v2);

  const x3 = x + v2 * clampedDt * 0.5;
  const v3 = v + a2 * clampedDt * 0.5;
  const a3 = accel(x3, v3);

  const x4 = x + v3 * clampedDt;
  const v4 = v + a3 * clampedDt;
  const a4 = accel(x4, v4);

  const nextX = x + ((v1 + 2 * v2 + 2 * v3 + v4) * clampedDt) / 6;
  const nextV = v + ((a1 + 2 * a2 + 2 * a3 + a4) * clampedDt) / 6;

  if (Math.abs(target - nextX) < 0.001 && Math.abs(nextV) < 0.01) {
    return { x: target, v: 0, settled: true };
  }
  return { x: nextX, v: nextV, settled: false };
}

let sharedAudioCtx: AudioContext | null = null;

function playTactileTick(pitchHz = 1150, gainPeak = 0.045): void {
  try {
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    const ctx = sharedAudioCtx;
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitchHz, now);
    osc.frequency.exponentialRampToValueAtTime(pitchHz * 0.38, now + 0.022);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.Q.setValueAtTime(1.4, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.028);
  } catch {
    // Ignore when autoplay policy blocks synthesized feedback
  }
}

function CheckIcon({ className = 'w-3.5 h-3.5', style }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path d="M3.2 8.4 6.4 11.5 12.8 4.8" />
    </svg>
  );
}

function ArrowUpRightIcon({ className = 'w-3.5 h-3.5', style }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path d="M4.8 11.2 11.2 4.8M5.8 4.8h5.4v5.4" />
    </svg>
  );
}

export default function SpringCraft({
  theme = 'light',
  profileId = 'crisp',
  soundOn = false,
  reduceMotion = false,
  telemetryRef = null,
  className = '',
}: SpringCraftProps) {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(CRAFT_PROJECTS[0].id);
  const [hoveredProjectIdx, setHoveredProjectIdx] = useState<number>(0);
  const [activeTabId, setActiveTabId] = useState<WorkspaceTabId>(WORKSPACE_TABS[0].id);
  const [ctaState, setCtaState] = useState<CtaState>('idle');

  const isDark = theme === 'dark';

  const tokens = useMemo(
    () => ({
      isDark,
      surface: isDark ? '#131315' : '#FFFFFF',
      recessed: isDark ? '#1A1A1E' : '#ECEAE4',
      ink: isDark ? '#F4F4F2' : '#111110',
      muted: isDark ? '#8E8E93' : '#6E6D68',
      border: isDark ? 'rgba(255, 255, 255, 0.09)' : 'rgba(17, 17, 16, 0.09)',
      borderStrong: isDark ? 'rgba(255, 255, 255, 0.17)' : 'rgba(17, 17, 16, 0.16)',
      pillShadow: isDark
        ? '0 1px 2px rgba(0, 0, 0, 0.55)'
        : '0 1px 2px rgba(17, 17, 16, 0.06)',
      accent: isDark ? '#E55A3C' : '#D44224',
    }),
    [isDark]
  );

  const profile = SPRING_PROFILES[profileId];
  const profileRef = useRef(profile);
  const reducedRef = useRef(reduceMotion);
  const tokensRef = useRef(tokens);

  useEffect(() => {
    profileRef.current = profile;
    reducedRef.current = reduceMotion;
    tokensRef.current = tokens;
  }, [profile, reduceMotion, tokens]);

  const indexListRef = useRef<HTMLDivElement | null>(null);
  const indexRowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const indexIndicatorRef = useRef<HTMLDivElement | null>(null);
  const indexSpringRef = useRef<IndexSpringState>({
    y: 0,
    vy: 0,
    h: 52,
    vh: 0,
    targetY: 0,
    targetH: 52,
    init: false,
  });

  const tabBarRef = useRef<HTMLDivElement | null>(null);
  const tabBtnRefs = useRef<Partial<Record<WorkspaceTabId, HTMLButtonElement | null>>>({});
  const tabPillRef = useRef<HTMLDivElement | null>(null);
  const oscCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dispReadoutRef = useRef<HTMLSpanElement | null>(null);
  const velReadoutRef = useRef<HTMLSpanElement | null>(null);

  const tabSpringRef = useRef<TabSpringState>({
    x: 0,
    vx: 0,
    w: 84,
    vw: 0,
    tx: 0,
    tw: 84,
    init: false,
    historyX: new Float32Array(120),
    historyV: new Float32Array(120),
    historyPtr: 0,
    maxXRange: 260,
  });

  const syncIndexTarget = useCallback((): void => {
    const rowEl = indexRowRefs.current[hoveredProjectIdx];
    if (!rowEl) return;
    const sp = indexSpringRef.current;
    sp.targetY = rowEl.offsetTop;
    sp.targetH = rowEl.offsetHeight;
    if (!sp.init) {
      sp.y = sp.targetY;
      sp.h = sp.targetH;
      sp.init = true;
    }
  }, [hoveredProjectIdx]);

  const syncTabTarget = useCallback((): void => {
    const btnEl = tabBtnRefs.current[activeTabId];
    const barEl = tabBarRef.current;
    if (!btnEl || !barEl) return;
    const sp = tabSpringRef.current;
    sp.tx = btnEl.offsetLeft;
    sp.tw = btnEl.offsetWidth;
    sp.maxXRange = Math.max(120, barEl.offsetWidth - btnEl.offsetWidth);
    if (!sp.init) {
      sp.x = sp.tx;
      sp.w = sp.tw;
      sp.init = true;
      sp.historyX.fill(sp.x / sp.maxXRange);
      sp.historyV.fill(0);
    }
  }, [activeTabId]);

  useLayoutEffect(() => {
    syncIndexTarget();
  }, [syncIndexTarget, selectedProjectId]);

  useLayoutEffect(() => {
    syncTabTarget();
  }, [syncTabTarget]);

  useEffect(() => {
    const ro = new ResizeObserver(() => {
      syncIndexTarget();
      syncTabTarget();
    });
    if (indexListRef.current) ro.observe(indexListRef.current);
    if (tabBarRef.current) ro.observe(tabBarRef.current);
    return () => ro.disconnect();
  }, [syncIndexTarget, syncTabTarget]);

  useEffect(() => {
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

    const tick = (now: number): void => {
      rafId = 0;
      if (disposed || document.hidden || !inView) return;
      const dt = Math.min(0.032, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const { stiffness, damping } = profileRef.current;
      const isReduced = reducedRef.current;
      const tok = tokensRef.current;

      const idxSp = indexSpringRef.current;
      if (idxSp.init) {
        if (isReduced) {
          idxSp.y = idxSp.targetY;
          idxSp.h = idxSp.targetH;
          idxSp.vy = 0;
          idxSp.vh = 0;
        } else {
          const sy = stepSpringRK4(idxSp.y, idxSp.vy, idxSp.targetY, stiffness, damping, dt);
          const sh = stepSpringRK4(idxSp.h, idxSp.vh, idxSp.targetH, stiffness, damping, dt);
          idxSp.y = sy.x;
          idxSp.vy = sy.v;
          idxSp.h = sh.x;
          idxSp.vh = sh.v;
        }
        if (indexIndicatorRef.current) {
          indexIndicatorRef.current.style.transform = `translate3d(0, ${idxSp.y.toFixed(2)}px, 0)`;
          indexIndicatorRef.current.style.height = `${Math.max(0, idxSp.h).toFixed(2)}px`;
          indexIndicatorRef.current.style.opacity = '1';
        }
      }

      const tabSp = tabSpringRef.current;
      if (tabSp.init) {
        if (isReduced) {
          tabSp.x = tabSp.tx;
          tabSp.w = tabSp.tw;
          tabSp.vx = 0;
          tabSp.vw = 0;
        } else {
          const sx = stepSpringRK4(tabSp.x, tabSp.vx, tabSp.tx, stiffness, damping, dt);
          const sw = stepSpringRK4(tabSp.w, tabSp.vw, tabSp.tw, stiffness, damping, dt);
          tabSp.x = sx.x;
          tabSp.vx = sx.v;
          tabSp.w = sw.x;
          tabSp.vw = sw.v;
        }

        if (tabPillRef.current) {
          tabPillRef.current.style.transform = `translate3d(${tabSp.x.toFixed(2)}px, 0, 0)`;
          tabPillRef.current.style.width = `${Math.max(10, tabSp.w).toFixed(2)}px`;
          tabPillRef.current.style.opacity = '1';
        }

        const ptr = tabSp.historyPtr;
        tabSp.historyX[ptr] = tabSp.x / Math.max(1, tabSp.maxXRange);
        tabSp.historyV[ptr] = Math.max(-1, Math.min(1, tabSp.vx / 1400));
        tabSp.historyPtr = (ptr + 1) % tabSp.historyX.length;

        if (dispReadoutRef.current) {
          dispReadoutRef.current.textContent = `${tabSp.x.toFixed(1)} px`;
        }
        if (velReadoutRef.current) {
          const sign = tabSp.vx >= 0 ? '+' : '';
          velReadoutRef.current.textContent = `${sign}${Math.round(tabSp.vx)} px/s`;
        }
        if (telemetryRef?.current) {
          telemetryRef.current.textContent = `k=${stiffness} · c=${damping} · v=${Math.abs(
            Math.round(tabSp.vx)
          )} px/s`;
        }

        const osc = oscCanvasRef.current;
        if (osc) {
          const rect = osc.getBoundingClientRect();
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const targetW = Math.max(1, Math.floor(rect.width * dpr));
          const targetH = Math.max(1, Math.floor(rect.height * dpr));
          if (osc.width !== targetW || osc.height !== targetH) {
            osc.width = targetW;
            osc.height = targetH;
          }
          const ctx = osc.getContext('2d');
          if (ctx) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const w = rect.width;
            const h = rect.height;
            ctx.clearRect(0, 0, w, h);

            ctx.strokeStyle = tok.border;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, h * 0.5);
            ctx.lineTo(w, h * 0.5);
            ctx.stroke();

            const targetNorm = tabSp.tx / Math.max(1, tabSp.maxXRange);
            const targetY = h - 14 - targetNorm * (h - 28);
            ctx.save();
            ctx.setLineDash([2.5, 3.5]);
            ctx.strokeStyle = tok.isDark ? 'rgba(255,255,255,0.20)' : 'rgba(17,17,16,0.20)';
            ctx.beginPath();
            ctx.moveTo(0, targetY);
            ctx.lineTo(w, targetY);
            ctx.stroke();
            ctx.restore();

            const len = tabSp.historyX.length;

            ctx.strokeStyle = tok.isDark ? 'rgba(229,90,60,0.68)' : 'rgba(212,66,36,0.62)';
            ctx.lineWidth = 1.15;
            ctx.beginPath();
            for (let i = 0; i < len; i++) {
              const idx = (tabSp.historyPtr + i) % len;
              const px = (i / (len - 1)) * w;
              const py = h * 0.5 - (tabSp.historyV[idx] ?? 0) * (h * 0.42);
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();

            ctx.strokeStyle = tok.ink;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            for (let i = 0; i < len; i++) {
              const idx = (tabSp.historyPtr + i) % len;
              const px = (i / (len - 1)) * w;
              const py = h - 14 - (tabSp.historyX[idx] ?? 0) * (h - 28);
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }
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
    const observeTarget = oscCanvasRef.current || tabBarRef.current || indexListRef.current;
    if (observeTarget && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? true;
          if (inView) startLoop();
          else stopLoop();
        },
        { rootMargin: '120px 0px', threshold: 0.01 }
      );
      io.observe(observeTarget);
    }

    startLoop();
    return () => {
      disposed = true;
      stopLoop();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [telemetryRef]);

  const ctaTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => {
    return () => {
      ctaTimersRef.current.forEach((id) => clearTimeout(id));
    };
  }, []);

  const handleTriggerAction = (): void => {
    if (soundOn) playTactileTick(1220, 0.05);
    ctaTimersRef.current.forEach((id) => clearTimeout(id));
    ctaTimersRef.current = [];

    if (ctaState === 'verified') {
      setCtaState('idle');
      return;
    }

    setCtaState('processing');
    const t1 = setTimeout(() => {
      setCtaState('verified');
      if (soundOn) playTactileTick(1640, 0.045);
      const t2 = setTimeout(() => {
        setCtaState('idle');
      }, 2200);
      ctaTimersRef.current.push(t2);
    }, 620);
    ctaTimersRef.current.push(t1);
  };

  const handleSelectTab = (id: WorkspaceTabId): void => {
    if (soundOn) playTactileTick(1040, 0.038);
    setActiveTabId(id);
  };

  const handleSelectProject = (id: string, idx: number): void => {
    if (soundOn) playTactileTick(940, 0.035);
    setSelectedProjectId(id);
    setHoveredProjectIdx(idx);
  };

  const activeTab = WORKSPACE_TABS.find((t) => t.id === activeTabId) ?? WORKSPACE_TABS[0];

  const rootStyle: CSSVars = {
    '--bg-surface': tokens.surface,
    '--bg-recessed': tokens.recessed,
    '--ink-primary': tokens.ink,
    '--ink-muted': tokens.muted,
    '--border-subtle': tokens.border,
    '--border-strong': tokens.borderStrong,
    '--pill-shadow': tokens.pillShadow,
    '--accent': tokens.accent,
    backgroundColor: isDark ? '#0E0E10' : '#FAF9F6',
    color: tokens.ink,
  };

  return (
    <div
      className={`w-full h-full overflow-y-auto p-4 sm:p-6 lg:p-8 flex items-center ${className}`}
      style={rootStyle}
    >
      <style>{`
        .sc-tabular-nums { font-variant-numeric: tabular-nums; }
        .sc-focus-ring:focus-visible { outline: 2px solid var(--ink-primary); outline-offset: 2px; }
        .sc-roll-trigger .sc-roll-primary {
          transform: translateY(0%);
          transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .sc-roll-trigger .sc-roll-clone {
          transform: translateY(105%);
          transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .sc-roll-trigger:hover .sc-roll-primary,
        .sc-roll-trigger:focus-visible .sc-roll-primary {
          transform: translateY(-105%);
        }
        .sc-roll-trigger:hover .sc-roll-clone,
        .sc-roll-trigger:focus-visible .sc-roll-clone {
          transform: translateY(0%);
        }
        .sc-roll-reduced .sc-roll-clone { display: none; }
        .sc-roll-reduced:hover .sc-roll-primary,
        .sc-roll-reduced:focus-visible .sc-roll-primary { opacity: 0.72; }
        .sc-tactile-cta:active:not(:disabled) { transform: scale(0.97); }
        @keyframes scInlineFade {
          from { opacity: 0; transform: translateY(3px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .sc-inline-reveal {
          animation: scInlineFade 180ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        <div
          className="lg:col-span-7 rounded-xl overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div
            className="px-4 py-3 sm:px-5 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.06em]"
            style={{
              borderBottom: '1px solid var(--border-subtle)',
              color: 'var(--ink-muted)',
            }}
          >
            <span>01 · Clipped Kinetic Index</span>
            <span>Hover to roll · Click to expand</span>
          </div>

          <div ref={indexListRef} className="relative">
            <div
              ref={indexIndicatorRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 right-0 top-0"
              style={{
                opacity: 0,
                backgroundColor: isDark
                  ? 'rgba(255, 255, 255, 0.035)'
                  : 'rgba(17, 17, 16, 0.03)',
                borderLeft: '2px solid var(--ink-primary)',
                willChange: 'transform, height',
              }}
            />

            {CRAFT_PROJECTS.map((project, idx) => {
              const isSelected = project.id === selectedProjectId;
              return (
                <div
                  key={project.id}
                  ref={(el) => {
                    indexRowRefs.current[idx] = el;
                  }}
                  style={{
                    borderBottom:
                      idx < CRAFT_PROJECTS.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={isSelected}
                    onMouseEnter={() => setHoveredProjectIdx(idx)}
                    onFocus={() => setHoveredProjectIdx(idx)}
                    onClick={() => handleSelectProject(project.id, idx)}
                    className={`sc-focus-ring group relative z-10 w-full text-left px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 cursor-pointer ${
                      reduceMotion ? 'sc-roll-reduced' : 'sc-roll-trigger'
                    }`}
                  >
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span
                        className="font-mono text-[11px] sc-tabular-nums shrink-0"
                        style={{ color: isSelected ? 'var(--ink-primary)' : 'var(--ink-muted)' }}
                      >
                        {project.num} /
                      </span>

                      <span className="relative inline-block overflow-hidden align-bottom">
                        <span
                          className="sc-roll-primary block text-[14px] sm:text-[15px] font-medium tracking-[-0.02em] truncate"
                          style={{ color: 'var(--ink-primary)' }}
                        >
                          {project.title}
                        </span>
                        <span
                          aria-hidden="true"
                          className="sc-roll-clone absolute inset-0 block text-[14px] sm:text-[15px] font-medium tracking-[-0.02em] truncate"
                          style={{ color: 'var(--ink-primary)' }}
                        >
                          {project.title}
                        </span>
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className="hidden sm:inline font-mono text-[11px] sc-tabular-nums"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        {project.metric}
                      </span>
                      <ArrowUpRightIcon
                        className="w-3.5 h-3.5 transition-transform duration-150"
                        style={{
                          color: isSelected ? 'var(--ink-primary)' : 'var(--ink-muted)',
                        }}
                      />
                    </div>
                  </button>

                  {isSelected && (
                    <div
                      className={`relative z-10 px-4 pb-4 sm:px-5 sm:pl-12 ${
                        reduceMotion ? '' : 'sc-inline-reveal'
                      }`}
                    >
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                        {project.summary}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-2 font-mono text-[10.5px]">
                        <span
                          className="rounded px-2 py-0.5"
                          style={{
                            backgroundColor: 'var(--bg-recessed)',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--ink-primary)',
                          }}
                        >
                          {project.stack}
                        </span>
                        <span className="sc-tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                          {project.year}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-4">
          <div
            className="rounded-xl overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div
              className="px-4 py-3 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.06em]"
              style={{
                borderBottom: '1px solid var(--border-subtle)',
                color: 'var(--ink-muted)',
              }}
            >
              <span>02 · Interruptible Spring</span>
              <span>Click rapidly mid-flight</span>
            </div>

            <div className="p-4 space-y-3.5">
              <div
                ref={tabBarRef}
                role="tablist"
                aria-label="Workspace inspect tabs"
                className="relative grid grid-cols-4 rounded-lg p-1"
                style={{
                  backgroundColor: 'var(--bg-recessed)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div
                  ref={tabPillRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-md"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-strong)',
                    boxShadow: 'var(--pill-shadow)',
                    opacity: 0,
                    willChange: 'transform, width',
                  }}
                />
                {WORKSPACE_TABS.map((tab) => {
                  const isActive = tab.id === activeTabId;
                  return (
                    <button
                      key={tab.id}
                      ref={(el) => {
                        tabBtnRefs.current[tab.id] = el;
                      }}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      onClick={() => handleSelectTab(tab.id)}
                      className="sc-focus-ring relative z-10 py-1.5 px-1 text-[11.5px] font-medium rounded-md text-center cursor-pointer select-none truncate"
                      style={{
                        color: isActive ? 'var(--ink-primary)' : 'var(--ink-muted)',
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div
                key={activeTab.id}
                className={`rounded-lg px-3.5 py-2.5 ${reduceMotion ? '' : 'sc-inline-reveal'}`}
                style={{
                  backgroundColor: 'var(--bg-recessed)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium" style={{ color: 'var(--ink-primary)' }}>
                    {activeTab.headline}
                  </span>
                  <span
                    className="font-mono text-[10px] sc-tabular-nums shrink-0"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    {activeTab.stat}
                  </span>
                </div>
                <p
                  className="mt-1 text-[11.5px] leading-relaxed"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  {activeTab.detail}
                </p>
              </div>

              <div
                className="rounded-lg overflow-hidden"
                style={{
                  backgroundColor: isDark ? '#0E0E10' : '#FAF9F6',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div className="h-[74px] w-full">
                  <canvas
                    ref={oscCanvasRef}
                    className="w-full h-full block"
                    aria-label="Live spring displacement and velocity curve"
                  />
                </div>
                <div
                  className="px-3 py-1.5 flex items-center justify-between font-mono text-[10.5px] sc-tabular-nums"
                  style={{
                    borderTop: '1px solid var(--border-subtle)',
                    color: 'var(--ink-muted)',
                  }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="inline-block w-2 h-0.5"
                      style={{ backgroundColor: 'var(--ink-primary)' }}
                    />
                    <span>x:</span>
                    <span ref={dispReadoutRef} style={{ color: 'var(--ink-primary)' }}>
                      0.0 px
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="inline-block w-2 h-0.5"
                      style={{ backgroundColor: 'var(--accent)' }}
                    />
                    <span>v:</span>
                    <span ref={velReadoutRef} style={{ color: 'var(--ink-primary)' }}>
                      +0 px/s
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div
            className="rounded-xl p-4 flex items-center justify-between gap-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="min-w-0">
              <div
                className="font-mono text-[10.5px] uppercase tracking-[0.06em]"
                style={{ color: 'var(--ink-muted)' }}
              >
                03 · Tactile Intent CTA
              </div>
              <div className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
                Scale press · state crossfade{soundOn ? ' · audio tick' : ''}
              </div>
            </div>

            <button
              type="button"
              onClick={handleTriggerAction}
              disabled={ctaState === 'processing'}
              className={`sc-focus-ring relative shrink-0 inline-flex items-center justify-center gap-2 min-w-[138px] h-9 px-4 rounded-lg text-xs font-medium cursor-pointer select-none ${
                reduceMotion ? '' : 'sc-tactile-cta'
              }`}
              style={{
                backgroundColor:
                  ctaState === 'verified'
                    ? isDark
                      ? '#15803D'
                      : '#166534'
                    : 'var(--ink-primary)',
                color: ctaState === 'verified' ? '#FFFFFF' : 'var(--bg-surface)',
                opacity: ctaState === 'processing' ? 0.88 : 1,
                transition: reduceMotion
                  ? 'none'
                  : 'background-color 180ms cubic-bezier(0.22, 1, 0.36, 1), transform 120ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {ctaState === 'idle' && (
                <span className="inline-flex items-center gap-1.5">
                  <span>Trigger Action</span>
                  <ArrowUpRightIcon className="w-3.5 h-3.5" />
                </span>
              )}
              {ctaState === 'processing' && (
                <span className="inline-flex items-center gap-2">
                  <span
                    className={`inline-block w-3 h-3 rounded-full border-[1.5px] border-current border-t-transparent ${
                      reduceMotion ? '' : 'animate-spin'
                    }`}
                  />
                  <span>Processing</span>
                </span>
              )}
              {ctaState === 'verified' && (
                <span className="inline-flex items-center gap-1.5">
                  <CheckIcon className="w-3.5 h-3.5" />
                  <span>Verified</span>
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}