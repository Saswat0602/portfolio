import { useCallback, useEffect, useRef, type Dispatch, type MutableRefObject, type RefObject, type SetStateAction } from "react";
import type {
  CompanionElements,
  CompanionTimers,
  LiveSnapshot,
  ParticleKind,
  SimState,
  SnackEntity,
  TouchZone,
  ViewMode,
} from "../types";
import { FLING_QUIPS, TICKLE_QUIPS } from "@/lib/data/companion";
import { clamp } from "../utils/physics";
import { closeSharedAudioContext, playComedySound } from "../utils/audio";
import { hasActiveStageFx, renderCompanionStageCanvas } from "../utils/canvasRenderer";
import { clearAllCompanionTimers } from "../utils/simInitial";
import { stepBugsAndLasers, stepCatchBall, stepMiniClonesAndRings } from "../utils/modeStep";
import {
  stepCharacterKinematics,
  stepCloneDuel,
  stepRigAndCommitDom,
  stepSnacks,
  syncConnectedElements,
} from "../utils/simStep";

export interface UseCompanionLoopParams {
  stageRef: RefObject<HTMLDivElement | null>;
  fxCanvasRef: RefObject<HTMLCanvasElement | null>;
  elementsRef: MutableRefObject<CompanionElements>;
  simRef: MutableRefObject<SimState>;
  liveRef: MutableRefObject<LiveSnapshot>;
  timersRef: MutableRefObject<CompanionTimers>;
  viewMode: ViewMode;
  consumeSnack: (snack: SnackEntity) => void;
  say: (text: string, holdMs?: number, silent?: boolean) => void;
  spawnParticles: (kind: ParticleKind, x: number, y: number, count?: number, customColor?: string | null) => void;
  handleBodyPoke: (zone?: TouchZone, tapX?: number, tapY?: number) => void;
  setIsHeld: Dispatch<SetStateAction<boolean>>;
  setDizzyActive: Dispatch<SetStateAction<boolean>>;
  setTickledActive: Dispatch<SetStateAction<boolean>>;
  setCursorSnatched: Dispatch<SetStateAction<boolean>>;
  setWidgetOpen: Dispatch<SetStateAction<boolean>>;
  setRallyCount: Dispatch<SetStateAction<number>>;
  setBugsLeft: Dispatch<SetStateAction<number>>;
  onHomeTuckChange: (tucked: boolean) => void;
  onIdleSleep: () => void;
}

export function useCompanionLoop({
  stageRef,
  fxCanvasRef,
  elementsRef,
  simRef,
  liveRef,
  timersRef,
  viewMode,
  consumeSnack,
  say,
  spawnParticles,
  handleBodyPoke,
  setIsHeld,
  setDizzyActive,
  setTickledActive,
  setCursorSnatched,
  setWidgetOpen,
  setRallyCount,
  setBugsLeft,
  onHomeTuckChange,
  onIdleSleep,
}: UseCompanionLoopParams): () => void {
  const wakeRef = useRef<(() => void) | null>(null);
  const stageRectRef = useRef({ left: 0, top: 0, width: 1000, height: 680 });
  const canvasSizedRef = useRef(false);
  const wakeLoop = useCallback(() => {
    wakeRef.current?.();
  }, []);

  // Natural blinking
  useEffect(() => {
    let alive = true;
    let t1: ReturnType<typeof setTimeout> | null = null;
    let t2: ReturnType<typeof setTimeout> | null = null;

    const sched = () => {
      t1 = setTimeout(() => {
        if (!alive) return;
        const m = liveRef.current.displayMood;
        if (m !== "sleepy" && !liveRef.current.dizzyActive && !liveRef.current.sourActive) {
          simRef.current.targetEyelid = 0.04;
          wakeRef.current?.();
          t2 = setTimeout(() => {
            if (alive) {
              simRef.current.targetEyelid = 1;
              wakeRef.current?.();
            }
            sched();
          }, 105);
        } else {
          sched();
        }
      }, 2200 + Math.random() * 2800);
    };

    sched();
    return () => {
      alive = false;
      if (t1) clearTimeout(t1);
      if (t2) clearTimeout(t2);
    };
  }, [liveRef, simRef]);

  // Measure Stage & Cache Rect (Canvas buffer allocated lazily when FX are active)
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = fxCanvasRef.current;
    if (!stage || !canvas) return;

    const sizeCanvasIfNeeded = (w: number, h: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, viewMode === "home" ? 1.5 : 2);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      canvasSizedRef.current = true;
    };

    const sync = () => {
      const r = stage.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      stageRectRef.current = { left: r.left, top: r.top, width: r.width, height: r.height };
      const sim = simRef.current;
      const isInit = sim.w === 1000 && sim.x === 500;

      sim.w = r.width;
      sim.h = r.height;
      if (viewMode === "home") {
        const isDesktop = r.width >= 768;
        const isCompact = r.width < 640;
        const tucked = liveRef.current.homeTucked;
        sim.floorY = isDesktop ? r.height - 175 : r.height - 165;
        sim.ceilY = 86;
        if (isCompact) {
          sim.homeX = Math.max(70, r.width - 52);
          sim.homeY = 104;
        } else if (tucked) {
          sim.homeX = Math.max(120, r.width - 76);
          sim.homeY = 122;
        } else {
          sim.homeX = isDesktop
            ? clamp(r.width * 0.88, r.width * 0.78, r.width - 108)
            : Math.max(82, r.width - 78);
          sim.homeY = isDesktop
            ? clamp(r.height * 0.44, 130, r.height - 235)
            : clamp(r.height * 0.36, 125, r.height - 210);
        }
        sim.tramp.x = isDesktop ? Math.min(r.width - 140, r.width * 0.78) : r.width * 0.5;
      } else {
        sim.floorY = viewMode === "portfolio" ? r.height - 62 : r.height - 178;
        sim.ceilY = 86;
        sim.homeX = viewMode === "portfolio" ? Math.max(84, r.width - 96) : r.width * 0.5;
        sim.homeY = viewMode === "portfolio" ? Math.max(120, r.height - 118) : Math.max(170, sim.floorY - 64);
        sim.tramp.x = r.width * 0.5;
      }

      if (canvasSizedRef.current) {
        sizeCanvasIfNeeded(r.width, r.height);
      }

      if (isInit) {
        sim.x = sim.homeX;
        sim.y = sim.homeY;
      } else {
        sim.x = clamp(sim.x, 72, Math.max(72, r.width - 72));
        sim.y = clamp(sim.y, sim.ceilY, Math.max(sim.ceilY, sim.floorY));
      }
      wakeRef.current?.();
    };

    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(stage);

    let scrollRaf = 0;
    const onScroll = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        if (viewMode !== "home") {
          const r = stage.getBoundingClientRect();
          stageRectRef.current = { left: r.left, top: r.top, width: r.width, height: r.height };
          return;
        }
        const tucked = window.scrollY > 360;
        if (tucked !== liveRef.current.homeTucked) {
          onHomeTuckChange(tucked);
          const { width, height } = stageRectRef.current;
          if (width >= 640) {
            simRef.current.homeX = tucked
              ? Math.max(120, width - 76)
              : width >= 768
                ? clamp(width * 0.88, width * 0.78, width - 108)
                : Math.max(82, width - 78);
            simRef.current.homeY = tucked
              ? 122
              : width >= 768
                ? clamp(height * 0.44, 130, height - 235)
                : clamp(height * 0.36, 125, height - 210);
          }
          simRef.current.lastInteractionAt = performance.now();
          wakeRef.current?.();
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [fxCanvasRef, liveRef, onHomeTuckChange, simRef, stageRef, viewMode]);

  // Cleanup Timers & AudioContext on Unmount
  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      clearAllCompanionTimers(timers);
      closeSharedAudioContext();
    };
  }, [timersRef]);

  // Single 60 FPS Simulation & Canvas FX Loop (sleeps automatically when idle, hidden, or off-screen)
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    let inView = true;
    let idleSleepFired = false;
    simRef.current.lastInteractionAt = last;

    const onPortalDizzy = () => {
      setDizzyActive(true);
      if (timersRef.current.dizzy) clearTimeout(timersRef.current.dizzy);
      timersRef.current.dizzy = setTimeout(() => setDizzyActive(false), 1400);
    };

    const callbacks = { consumeSnack, say, spawnParticles, onPortalDizzy };
    const modeCallbacks = {
      say,
      spawnParticles,
      onRallyChange: setRallyCount,
      onBugsCountChange: setBugsLeft,
    };

    const canvas = fxCanvasRef.current;
    const cachedCtx = canvas?.getContext("2d") ?? null;

    const canIdleSleep = (sim: SimState, live: LiveSnapshot, now: number): boolean => {
      if (live.viewMode !== "home" || live.playMode !== "interact") return false;
      if (sim.drag.active || sim.ballistic || sim.flipping) return false;
      if (
        live.featherTool ||
        live.portalTool ||
        live.spicyActive ||
        live.sourActive ||
        live.pizzaActive ||
        live.caffeinatedActive ||
        live.spinTopActive ||
        live.dizzyActive ||
        live.tickledActive ||
        live.pettingActive ||
        live.cursorSnatched ||
        live.cloneDuelActive ||
        live.fridayDeployActive ||
        live.fakeCrashActive ||
        live.gravityFlipped ||
        live.accessory === "propeller"
      ) {
        return false;
      }
      if (hasActiveStageFx(sim, live)) return false;

      const idleMs = now - sim.lastInteractionAt;
      if (!live.reducedMotion && live.displayMood !== "sleepy" && idleMs < 3500) {
        return false;
      }

      const goalEyelid = live.displayMood === "sleepy" ? 0.14 : sim.targetEyelid;
      return (
        Math.hypot(sim.x - sim.homeX, sim.y - sim.homeY) < 0.75 &&
        Math.abs(sim.vx) < 1.2 &&
        Math.abs(sim.vy) < 1.2 &&
        Math.abs(sim.rot) < 0.4 &&
        Math.abs(sim.sx - 1) < 0.015 &&
        Math.abs(sim.sy - 1) < 0.015 &&
        Math.abs(sim.eyelid - goalEyelid) < 0.03 &&
        Math.abs(sim.vEyelid) < 0.08 &&
        Math.abs(sim.vHeadX) < 0.05 &&
        Math.abs(sim.vHeadY) < 0.05
      );
    };

    const startLoop = () => {
      if (rafId || document.hidden || !inView) return;
      last = performance.now();
      rafId = requestAnimationFrame(tick);
    };
    wakeRef.current = startLoop;

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (document.hidden || !inView) return;

      const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
      last = now;

      const sim = simRef.current;
      const live = liveRef.current;
      const stage = stageRef.current;
      const elements = elementsRef.current;
      if (stage) syncConnectedElements(stage, elements);

      if (
        !idleSleepFired &&
        live.playMode === "interact" &&
        live.displayMood !== "sleepy" &&
        !sim.drag.active &&
        now - sim.lastInteractionAt > 45000
      ) {
        idleSleepFired = true;
        onIdleSleep();
      } else if (now - sim.lastInteractionAt < 1000) {
        idleSleepFired = false;
      }

      sim.time += dt;
      sim.ptrVx *= Math.exp(-dt * 12);
      sim.ptrVy *= Math.exp(-dt * 12);
      sim.beatEnergy = Math.max(0, sim.beatEnergy - dt * 3.2);
      sim.laserPounceCd = Math.max(0, sim.laserPounceCd - dt);
      sim.charPortalCd = Math.max(0, sim.charPortalCd - dt);
      sim.pet.decay = Math.max(0, sim.pet.decay - dt);
      if (sim.pet.decay <= 0) sim.pet.strokes = 0;
      sim.pet.fxCd = Math.max(0, sim.pet.fxCd - dt);
      sim.tickle.decay = Math.max(0, sim.tickle.decay - dt);
      if (sim.tickle.decay <= 0) sim.tickle.strokes = 0;
      sim.tickle.cd = Math.max(0, sim.tickle.cd - dt);

      // Squish-Charge Jump (> 0.35s press & hold without dragging)
      if (sim.drag.active && !sim.drag.moved) {
        const heldSec = (now - sim.drag.downAt) / 1000;
        if (heldSec > 0.35) {
          sim.squishCharge = clamp((heldSec - 0.35) / 1.0, 0, 1);
          sim.squishTickCd -= dt;
          if (sim.squishTickCd <= 0) {
            sim.squishTickCd = 0.11;
            playComedySound("squish", live.soundOn, sim.squishCharge);
          }
        }
      } else {
        sim.squishCharge = Math.max(0, sim.squishCharge - dt * 8);
      }

      const chaseSnack = stepSnacks(sim, live, dt, callbacks);
      stepCharacterKinematics(sim, live, chaseSnack, dt, callbacks);
      stepCatchBall(sim, live, dt, modeCallbacks);
      stepBugsAndLasers(sim, live, dt, modeCallbacks);
      stepMiniClonesAndRings(sim, live, dt, spawnParticles);
      stepCloneDuel(sim, live, elements, dt);
      const { drawX, drawY } = stepRigAndCommitDom(sim, live, chaseSnack, elements, dt);

      if (cachedCtx && canvas) {
        const activeFx = hasActiveStageFx(sim, live);
        if (activeFx && !canvasSizedRef.current && sim.w > 0 && sim.h > 0) {
          const dpr = Math.min(window.devicePixelRatio || 1, viewMode === "home" ? 1.5 : 2);
          canvas.width = Math.max(1, Math.floor(sim.w * dpr));
          canvas.height = Math.max(1, Math.floor(sim.h * dpr));
          cachedCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          canvasSizedRef.current = true;
        }
        if (canvasSizedRef.current) {
          renderCompanionStageCanvas(cachedCtx, sim, live, drawX, drawY, dt);
        }
      }

      if (!canIdleSleep(sim, live, now)) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    let io: IntersectionObserver | null = null;
    if (viewMode !== "home" && stageRef.current && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? true;
          if (inView) startLoop();
          else stopLoop();
        },
        { threshold: 0.02 }
      );
      io.observe(stageRef.current);
    }

    startLoop();
    return () => {
      stopLoop();
      wakeRef.current = null;
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (io) io.disconnect();
    };
  }, [
    consumeSnack,
    elementsRef,
    fxCanvasRef,
    liveRef,
    onIdleSleep,
    say,
    setBugsLeft,
    setDizzyActive,
    setRallyCount,
    simRef,
    spawnParticles,
    stageRef,
    timersRef,
    viewMode,
  ]);

  // Global Pointer Tracking, Feather Tickle Detection, Paint Strokes, Drag & Squish Launch
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const stage = stageRef.current;
      if (!stage) return;
      const r = stageRectRef.current;
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      const sim = simRef.current;
      const live = liveRef.current;

      sim.ptrVx = (px - sim.ptrLastX) * 28;
      sim.ptrVy = (py - sim.ptrLastY) * 28;
      sim.ptrLastX = px;
      sim.ptrLastY = py;
      sim.ptrX = px;
      sim.ptrY = py;
      sim.ptrActive = true;
      sim.lastInteractionAt = performance.now();
      wakeRef.current?.();

      // Global Tickle Feather Detection (responsive anywhere near Mochi)
      if (live.featherTool && Math.hypot(px - sim.x, py - sim.y) < 125) {
        const dx = px - sim.tickle.lastX;
        const dy = py - sim.tickle.lastY;
        sim.tickle.lastX = px;
        sim.tickle.lastY = py;
        const movedDist = Math.hypot(dx, dy);

        if (movedDist > 1.8) {
          sim.tickle.strokes += 1;
          sim.tickle.decay = 0.95;
          if (timersRef.current.tickle) clearTimeout(timersRef.current.tickle);
          setTickledActive(true);
          playComedySound("giggle", live.soundOn, 1.32);
          if (sim.tickle.cd <= 0) {
            sim.tickle.cd = 0.36;
            sim.sx = 1.14;
            sim.sy = 0.88;
            spawnParticles("confetti", sim.x, sim.y - 30, 6);
            if (sim.tickle.strokes === 1 || sim.tickle.strokes % 8 === 0) {
              say(TICKLE_QUIPS[Math.floor(Math.random() * TICKLE_QUIPS.length)], 2400, true);
            }
          }
          timersRef.current.tickle = setTimeout(() => setTickledActive(false), 1150);
        }
      }

      if (sim.activeStroke) {
        const pts = sim.activeStroke.pts;
        const lastPt = pts[pts.length - 1];
        if (!lastPt || Math.hypot(px - lastPt.x, py - lastPt.y) > 8) {
          pts.push({ x: px, y: py });
        }
        return;
      }

      if (sim.drag.active) {
        const dx = e.clientX - sim.drag.lastX;
        const dy = e.clientY - sim.drag.lastY;
        if (!sim.drag.moved && Math.hypot(e.clientX - sim.drag.startX, e.clientY - sim.drag.startY) > 7) {
          sim.drag.moved = true;
          sim.squishCharge = 0;
          setIsHeld(true);
          playComedySound("pop", live.soundOn, 1.3);
        }
        sim.drag.lastX = e.clientX;
        sim.drag.lastY = e.clientY;
        sim.drag.vx = sim.drag.vx * 0.45 + dx * 28 * 0.55;
        sim.drag.vy = sim.drag.vy * 0.45 + dy * 28 * 0.55;
      }
    };

    const onUp = () => {
      const sim = simRef.current;

      if (sim.activeStroke) {
        if (sim.activeStroke.pts.length >= 2) {
          sim.strokes.push(sim.activeStroke);
          if (sim.strokes.length > 16) sim.strokes.shift();
        }
        sim.activeStroke = null;
      }

      if (!sim.drag.active) return;
      const wasMoved = sim.drag.moved;
      const charge = sim.squishCharge;
      const tapZone = sim.drag.tapZone;
      const tapStageX = sim.drag.tapStageX;
      const tapStageY = sim.drag.tapStageY;
      sim.drag.active = false;
      sim.drag.moved = false;
      sim.squishCharge = 0;
      setIsHeld(false);

      if (wasMoved) {
        simRef.current.lastInteractionAt = performance.now();
        wakeRef.current?.();
        const flingSpeed = Math.hypot(sim.drag.vx, sim.drag.vy);
        sim.vx = clamp(sim.drag.vx * 1.18, -980, 980);
        sim.vy = clamp(sim.drag.vy * 1.18, -920, 920);
        sim.ballistic = true;
        sim.ballisticTimer = flingSpeed > 260 ? 1.65 : 0.72;
        if (liveRef.current.playMode === "interact" && flingSpeed < 240 && sim.x <= 82) {
          sim.edgePeek = "left";
          sim.ballistic = false;
          say("Edge-peek engaged! Drag me out anytime!", 2000, true);
        } else if (liveRef.current.playMode === "interact" && flingSpeed < 240 && sim.x >= sim.w - 82) {
          sim.edgePeek = "right";
          sim.ballistic = false;
          say("Edge-peek engaged! Drag me out anytime!", 2000, true);
        } else {
          sim.edgePeek = null;
        }
        if (flingSpeed > 420) {
          playComedySound("slideUp", liveRef.current.soundOn, 1.15);
          say(FLING_QUIPS[Math.floor(Math.random() * FLING_QUIPS.length)], 2200, true);
        }
      } else if (charge > 0.16) {
        sim.flipping = true;
        sim.flipDeg = 0;
        sim.vy = -(490 + charge * 420);
        sim.vx = (Math.random() - 0.5) * 180;
        sim.sx = 0.72;
        sim.sy = 1.36;
        sim.ballistic = true;
        sim.ballisticTimer = 1.2;
        playComedySound("chime", liveRef.current.soundOn);
        spawnParticles("star", sim.x, sim.y + 32, 9);
        say("BOING!! Squish-charge launch!!", 2200, true);
      } else if (liveRef.current.cursorSnatched) {
        setCursorSnatched(false);
        sim.vy = -240;
        playComedySound("chime", liveRef.current.soundOn, 1.1);
        say("Okay okay, you win! Returning your mouse!", 2500, true);
      } else if (liveRef.current.viewMode === "portfolio") {
        setWidgetOpen((v) => !v);
        playComedySound("pop", liveRef.current.soundOn, 1.1);
      } else {
        handleBodyPoke(tapZone, tapStageX, tapStageY);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [
    handleBodyPoke,
    liveRef,
    say,
    setCursorSnatched,
    setIsHeld,
    setTickledActive,
    setWidgetOpen,
    simRef,
    spawnParticles,
    stageRef,
    timersRef,
  ]);

  return wakeLoop;
}
