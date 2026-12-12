"use client";

import type { Theme } from "./ThemeContext";

interface FxPalette {
  ink: string;
  muted: string;
}

interface ActiveFx {
  owner: HTMLButtonElement;
  onCancel?: () => void;
  onComplete?: () => void;
  updateAndDraw: (ctx: CanvasRenderingContext2D, dtMs: number) => boolean;
}

type AsymmetricPageStyle = "portal-zoom" | "vortex-twist";

interface VerletNode {
  x: number;
  y: number;
  ox: number;
  oy: number;
}

const FX_DURATION_MS = 560;
const VT_DURATION_MS = 460;

const LIGHT_FX_PALETTE: FxPalette = { ink: "#0b1727", muted: "#64748b" };
const DARK_FX_PALETTE: FxPalette = { ink: "#f8fafc", muted: "#94a3b8" };

let sharedCanvas: HTMLCanvasElement | null = null;
let sharedCtx: CanvasRenderingContext2D | null = null;
let fxWidth = 0;
let fxHeight = 0;
let activeEffects: ActiveFx[] = [];
let rafRunning = false;
let lastFrameTime = 0;
let resizeBound = false;

function getFxPalette(theme: Theme): FxPalette {
  return theme === "dark" ? DARK_FX_PALETTE : LIGHT_FX_PALETTE;
}

function resizeSharedCanvas() {
  if (!sharedCanvas || !sharedCtx || typeof window === "undefined") return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  fxWidth = window.innerWidth;
  fxHeight = window.innerHeight;
  sharedCanvas.width = Math.max(1, Math.round(fxWidth * dpr));
  sharedCanvas.height = Math.max(1, Math.round(fxHeight * dpr));
  sharedCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function ensureFxCanvas(): CanvasRenderingContext2D | null {
  if (typeof window === "undefined" || typeof document === "undefined") return null;

  if (!sharedCanvas || !sharedCanvas.isConnected) {
    const existing = document.querySelector<HTMLCanvasElement>("[data-theme-fx-canvas='true']");
    if (existing) {
      sharedCanvas = existing;
    } else {
      const canvas = document.createElement("canvas");
      canvas.setAttribute("data-theme-fx-canvas", "true");
      canvas.setAttribute("aria-hidden", "true");
      Object.assign(canvas.style, {
        position: "fixed",
        inset: "0",
        width: "100vw",
        height: "100vh",
        zIndex: "9999",
        pointerEvents: "none",
        viewTransitionName: "theme-fx-canvas",
      });
      document.body.appendChild(canvas);
      sharedCanvas = canvas;
    }
    sharedCtx = sharedCanvas.getContext("2d");
  }

  if (!resizeBound) {
    resizeBound = true;
    window.addEventListener("resize", resizeSharedCanvas, { passive: true });
  }

  if (sharedCanvas) {
    sharedCanvas.style.display = "block";
  }
  resizeSharedCanvas();
  return sharedCtx;
}

function fxLoop(now: number) {
  if (!sharedCtx || !sharedCanvas) {
    rafRunning = false;
    return;
  }

  const dtMs = Math.max(0, Math.min(32, now - lastFrameTime));
  lastFrameTime = now;
  sharedCtx.clearRect(0, 0, fxWidth, fxHeight);

  for (let i = activeEffects.length - 1; i >= 0; i--) {
    if (!activeEffects[i].updateAndDraw(sharedCtx, dtMs)) {
      activeEffects[i].onComplete?.();
      activeEffects.splice(i, 1);
    }
  }

  if (activeEffects.length > 0) {
    requestAnimationFrame(fxLoop);
  } else {
    sharedCtx.clearRect(0, 0, fxWidth, fxHeight);
    sharedCanvas.style.display = "none";
    rafRunning = false;
  }
}

function spawnEffect(eff: ActiveFx) {
  if (!ensureFxCanvas()) {
    eff.onComplete?.();
    return;
  }

  activeEffects = activeEffects.filter((existing) => {
    if (existing.owner === eff.owner) {
      existing.onCancel?.();
      return false;
    }
    return true;
  });

  activeEffects.push(eff);
  if (!rafRunning) {
    rafRunning = true;
    lastFrameTime = performance.now();
    requestAnimationFrame(fxLoop);
  }
}

function getPageTransitionSpec(
  cx: number,
  cy: number,
  style: AsymmetricPageStyle
): {
  isOldOnTop: boolean;
  keyframes: Keyframe[];
  options: KeyframeAnimationOptions & { pseudoElement: string };
} {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const maxR = Math.hypot(Math.max(cx, width - cx), Math.max(cy, height - cy));

  if (style === "portal-zoom") {
    return {
      isOldOnTop: true,
      keyframes: [
        { clipPath: `circle(${maxR}px at ${cx}px ${cy}px)`, transform: "scale(1)", opacity: 1 },
        { clipPath: `circle(0px at ${cx}px ${cy}px)`, transform: "scale(1.03)", opacity: 0.92 },
      ],
      options: {
        duration: VT_DURATION_MS,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        pseudoElement: "::view-transition-old(root)",
      },
    };
  }

  return {
    isOldOnTop: false,
    keyframes: [
      {
        clipPath: `circle(0px at ${cx}px ${cy}px)`,
        transform: "scale(0.992)",
      },
      {
        clipPath: `circle(${maxR}px at ${cx}px ${cy}px)`,
        transform: "scale(1)",
      },
    ],
    options: {
      duration: VT_DURATION_MS,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      pseudoElement: "::view-transition-new(root)",
    },
  };
}

let activeViewTransition: ViewTransition | null = null;

async function triggerAsymmetricPageFlip(
  cx: number,
  cy: number,
  style: AsymmetricPageStyle,
  applyTheme: () => void
) {
  if (typeof document.startViewTransition !== "function") {
    document.documentElement.classList.add("vt-switching");
    applyTheme();
    requestAnimationFrame(() => {
      document.documentElement.classList.remove("vt-switching");
    });
    return;
  }

  if (activeViewTransition) {
    try {
      activeViewTransition.skipTransition();
    } catch {
      // Ignore already-finished transitions
    }
    activeViewTransition = null;
  }

  const spec = getPageTransitionSpec(cx, cy, style);
  const root = document.documentElement;
  if (spec.isOldOnTop) {
    root.setAttribute("data-vt-layer", "old-on-top");
  } else {
    root.removeAttribute("data-vt-layer");
  }

  root.classList.add("vt-switching");

  try {
    const vt = document.startViewTransition(() => {
      applyTheme();
    });
    activeViewTransition = vt;

    vt.finished.finally(() => {
      if (activeViewTransition === vt) {
        activeViewTransition = null;
      }
      root.classList.remove("vt-switching");
      root.removeAttribute("data-vt-layer");
    });

    await vt.ready;
    root.animate(spec.keyframes, spec.options);
  } catch {
    root.classList.remove("vt-switching");
    root.removeAttribute("data-vt-layer");
    applyTheme();
  }
}

function resolvePillThumbCenters(btn: HTMLButtonElement, fromTheme: Theme, cx: number) {
  const rect = btn.getBoundingClientRect();
  const isPill = btn.classList.contains("t-pill");
  if (!isPill) {
    return { startX: cx, endX: cx, isPill: false };
  }

  // Matches 72x34 pill with 24x24 thumb at left: 4px (light) / left: 42px (dark) + 1px border
  const leftCenter = rect.left + 17;
  const rightCenter = rect.left + 55;
  return {
    startX: fromTheme === "light" ? leftCenter : rightCenter,
    endX: fromTheme === "light" ? rightCenter : leftCenter,
    isPill: true,
  };
}

/**
 * Day -> Night (Dusk): Dual-Portal Void Drop + Portal Zoom
 */
function runPortalDrop(
  btn: HTMLButtonElement,
  fromTheme: Theme,
  nextTheme: Theme,
  onSyncTheme: () => void
) {
  const rect = btn.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const { startX, endX, isPill } = resolvePillThumbCenters(btn, fromTheme, cx);

  const botPortalY = Math.min(window.innerHeight - 16, cy + 72);
  const topPortalY = cy >= 96 ? cy - 72 : Math.max(12, cy - 22);

  const thumbEl = btn.querySelector<HTMLElement>(".t-pill-thumb");
  if (thumbEl) thumbEl.style.opacity = "0";
  else btn.style.opacity = "0";

  let elapsed = 0;
  let flipped = false;
  const fromPalette = getFxPalette(fromTheme);
  const toPalette = getFxPalette(nextTheme);

  const restoreThumb = () => {
    if (thumbEl) thumbEl.style.opacity = "1";
    else btn.style.opacity = "1";
  };

  spawnEffect({
    owner: btn,
    onCancel: () => {
      restoreThumb();
      btn.style.transform = "";
    },
    onComplete: () => {
      restoreThumb();
      btn.animate(
        [
          { transform: "translateY(0px)" },
          { transform: "translateY(4px)", offset: 0.35 },
          { transform: "translateY(0px)" },
        ],
        { duration: 180, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      );
    },
    updateAndDraw(ctx, dtMs) {
      elapsed += dtMs;
      const t = Math.max(0, Math.min(1, elapsed / FX_DURATION_MS));

      if (t >= 0.38 && !flipped) {
        flipped = true;
        triggerAsymmetricPageFlip(cx, cy, "portal-zoom", onSyncTheme);
      }

      const palette = flipped ? toPalette : fromPalette;
      const portalOpen = Math.max(0, t < 0.18 ? t / 0.18 : t > 0.82 ? (1 - t) / 0.18 : 1);
      const portalW = Math.max(0.1, (isPill ? 24 : 30) * portalOpen);
      const portalH = Math.max(0.1, 4.5 * portalOpen);

      if (portalOpen > 0.02) {
        ctx.save();
        ctx.fillStyle = palette.ink;
        ctx.strokeStyle = palette.muted;
        ctx.lineWidth = 1.2;

        ctx.beginPath();
        ctx.ellipse(startX, botPortalY, portalW, portalH, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(endX, topPortalY, portalW, portalH, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      let tx: number;
      let ty: number;
      let stretchY = 1;

      if (t < 0.38) {
        const k = t / 0.38;
        tx = startX;
        ty = cy + (botPortalY - cy) * (k * k);
        stretchY = 1 + k * 0.9;
      } else {
        const k = (t - 0.38) / 0.62;
        const ease = 1 - Math.pow(1 - k, 2.2);
        tx = endX;
        ty = topPortalY + (cy - topPortalY) * ease;
        stretchY = 1 + (1 - k) * 0.9;
      }

      const rad = isPill ? 12 : 17;
      ctx.fillStyle = palette.ink;
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.ellipse(
        tx,
        ty - 14 * (stretchY - 1),
        Math.max(0.1, rad * 0.75),
        Math.max(0.1, rad * stretchY),
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.beginPath();
      ctx.ellipse(
        tx,
        ty,
        Math.max(0.1, rad / Math.sqrt(stretchY)),
        Math.max(0.1, rad * Math.sqrt(stretchY)),
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      return t < 1;
    },
  });
}

/**
 * Night -> Day (Dawn): Verlet Whip Sunrise Arc + Vortex Spiral Twist
 */
function runVerletWhipArc(
  btn: HTMLButtonElement,
  fromTheme: Theme,
  nextTheme: Theme,
  onSyncTheme: () => void
) {
  const rect = btn.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const { startX, endX, isPill } = resolvePillThumbCenters(btn, fromTheme, cx);

  const thumbEl = btn.querySelector<HTMLElement>(".t-pill-thumb");
  if (thumbEl) thumbEl.style.opacity = "0";
  else btn.style.opacity = "0";

  // Swing downward when mounted in top sticky navbar so the full arc & shockwave stay in view
  const arcSign = cy < 110 ? 1 : -1;
  const maxOrbitR = cy < 110 ? 84 : 92;

  const nodeCount = 8;
  const nodes: VerletNode[] = [];
  for (let i = 0; i < nodeCount; i++) {
    const u = i / (nodeCount - 1);
    const x = cx + (startX - cx) * u;
    nodes.push({ x, y: cy, ox: x, oy: cy });
  }

  let elapsed = 0;
  let flipped = false;
  let shockR = 0;
  let apexPt = { x: cx, y: cy + arcSign * maxOrbitR };
  const fromPalette = getFxPalette(fromTheme);
  const toPalette = getFxPalette(nextTheme);

  const restoreThumb = () => {
    if (thumbEl) thumbEl.style.opacity = "1";
    else btn.style.opacity = "1";
  };

  spawnEffect({
    owner: btn,
    onCancel: () => {
      restoreThumb();
      btn.style.transform = "";
    },
    onComplete: () => {
      restoreThumb();
      btn.animate(
        [
          { transform: "translateX(0px)" },
          { transform: `translateX(${fromTheme === "light" ? 4 : -4}px)`, offset: 0.35 },
          { transform: "translateX(0px)" },
        ],
        { duration: 180, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      );
    },
    updateAndDraw(ctx, dtMs) {
      elapsed += dtMs;
      const t = Math.max(0, Math.min(1, elapsed / FX_DURATION_MS));
      const dir = fromTheme === "light" ? 1 : -1;

      const arcAng = dir === 1 ? Math.PI - t * Math.PI : t * Math.PI;
      const sinT = Math.max(0, Math.sin(t * Math.PI));
      const orbitR = sinT * maxOrbitR + (1 - sinT) * (isPill ? 19 : 0);
      const targetX = t > 0.88 ? endX : cx + Math.cos(arcAng) * orbitR;
      const targetY = t > 0.88 ? cy : cy + arcSign * Math.sin(arcAng) * orbitR;

      if (t >= 0.38 && !flipped) {
        flipped = true;
        apexPt = { x: targetX, y: targetY };
        shockR = 6;
        triggerAsymmetricPageFlip(cx, cy, "vortex-twist", onSyncTheme);
      }

      for (let i = 1; i < nodeCount - 1; i++) {
        const n = nodes[i];
        const vx = (n.x - n.ox) * 0.88;
        const vy = (n.y - n.oy) * 0.88;
        n.ox = n.x;
        n.oy = n.y;
        n.x += vx;
        n.y += vy;
      }
      nodes[0].x = cx;
      nodes[0].y = cy;
      nodes[nodeCount - 1].x = targetX;
      nodes[nodeCount - 1].y = targetY;

      const segLen = Math.hypot(targetX - cx, targetY - cy) / (nodeCount - 1);
      for (let iter = 0; iter < 5; iter++) {
        for (let i = 0; i < nodeCount - 1; i++) {
          const a = nodes[i];
          const b = nodes[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 0.001;
          const diff = (d - segLen) / d;
          if (i !== 0) {
            a.x += dx * diff * 0.5;
            a.y += dy * diff * 0.5;
          }
          if (i + 1 !== nodeCount - 1) {
            b.x -= dx * diff * 0.5;
            b.y -= dy * diff * 0.5;
          }
        }
      }

      const palette = flipped ? toPalette : fromPalette;

      ctx.beginPath();
      ctx.moveTo(nodes[0].x, nodes[0].y);
      for (let i = 1; i < nodeCount; i++) {
        ctx.lineTo(nodes[i].x, nodes[i].y);
      }
      ctx.strokeStyle = palette.ink;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = palette.ink;
      for (let i = 1; i < nodeCount - 1; i++) {
        ctx.beginPath();
        ctx.arc(nodes[i].x, nodes[i].y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (flipped && shockR < 74) {
        shockR += dtMs * 0.22;
        const alpha = Math.max(0, 1 - shockR / 74);
        ctx.beginPath();
        ctx.arc(apexPt.x, apexPt.y, Math.max(0.1, shockR), 0, Math.PI * 2);
        ctx.strokeStyle = palette.ink;
        ctx.lineWidth = 1.8 * alpha;
        ctx.globalAlpha = alpha;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      ctx.beginPath();
      ctx.arc(targetX, targetY, isPill ? 12 : 16, 0, Math.PI * 2);
      ctx.fillStyle = palette.ink;
      ctx.fill();

      return t < 1;
    },
  });
}

/**
 * Triggers the asymmetric Dusk/Dawn transition:
 * - Day -> Night: Dual-Portal Void Drop + Portal Zoom
 * - Night -> Day: Verlet Whip Sunrise Arc + Vortex Spiral Twist
 */
export function runAsymmetricThemeTransition(
  btn: HTMLButtonElement,
  fromTheme: Theme,
  onSyncTheme: () => void
) {
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (typeof document === "undefined" || prefersReduced) {
    document.documentElement.classList.add("theme-transitioning");
    onSyncTheme();
    window.setTimeout(() => {
      document.documentElement.classList.remove("theme-transitioning");
    }, 380);
    return;
  }

  const goingDark = fromTheme === "light";
  const nextTheme: Theme = goingDark ? "dark" : "light";

  if (goingDark) {
    runPortalDrop(btn, fromTheme, nextTheme, onSyncTheme);
  } else {
    runVerletWhipArc(btn, fromTheme, nextTheme, onSyncTheme);
  }
}
