'use client';

import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';

export type RadianceTheme = 'light' | 'dark';
export type RadianceSceneId = 'pillars' | 'gate' | 'grid';
export type RadianceMoodId = 'warm' | 'daylight' | 'cobalt';

interface SpringStepResult {
  readonly x: number;
  readonly v: number;
  readonly settled: boolean;
}

interface SecondaryLight {
  x: number;
  y: number;
  active: boolean;
}

interface RadianceSimState {
  width: number;
  height: number;
  lx: number;
  ly: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  light2: SecondaryLight;
  frameMs: number;
}

interface ScenePoint {
  readonly x: number;
  readonly y: number;
}

export interface Radiance2DProps {
  theme?: RadianceTheme;
  sceneId?: RadianceSceneId;
  moodId?: RadianceMoodId;
  reduceMotion?: boolean;
  telemetryRef?: RefObject<HTMLElement | null> | null;
  className?: string;
}

const QUAD_VERTEX_SHADER = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const RADIANCE_2D_FS = `
precision highp float;

varying vec2 vUv;

uniform vec2 uRes;
uniform vec2 uLight1;
uniform vec2 uLight2;
uniform float uHasLight2;
uniform float uScene;
uniform float uMood;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 d = abs(p) - b + vec2(r);
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r;
}

float mapObstacles(vec2 p) {
  float d = 100.0;

  if (uScene < 0.5) {
    d = min(d, length(p - vec2(-0.56,  0.22)) - 0.092);
    d = min(d, length(p - vec2(-0.18, -0.24)) - 0.082);
    d = min(d, length(p - vec2( 0.24,  0.26)) - 0.088);
    d = min(d, length(p - vec2( 0.58, -0.18)) - 0.078);

    d = min(d, sdRoundBox(p - vec2(-0.34, -0.02), vec2(0.026, 0.22), 0.008));
    d = min(d, sdRoundBox(p - vec2( 0.14, -0.06), vec2(0.20, 0.024), 0.008));
    d = min(d, sdRoundBox(p - vec2( 0.44,  0.08), vec2(0.026, 0.20), 0.008));
  } else if (uScene < 1.5) {
    d = min(d, sdRoundBox(p - vec2(-0.12,  0.34), vec2(0.045, 0.26), 0.008));
    d = min(d, sdRoundBox(p - vec2(-0.12, -0.34), vec2(0.045, 0.26), 0.008));

    d = min(d, sdRoundBox(p - vec2( 0.30,  0.17), vec2(0.055, 0.15), 0.008));
    d = min(d, sdRoundBox(p - vec2( 0.30, -0.22), vec2(0.055, 0.13), 0.008));
    d = min(d, sdRoundBox(p - vec2(-0.56,  0.00), vec2(0.042, 0.22), 0.008));
    d = min(d, length(p - vec2( 0.60,  0.02)) - 0.085);
  } else {
    d = min(d, sdRoundBox(p - vec2(-0.52,  0.22), vec2(0.13, 0.095), 0.014));
    d = min(d, sdRoundBox(p - vec2(-0.14,  0.22), vec2(0.13, 0.095), 0.014));
    d = min(d, sdRoundBox(p - vec2( 0.24,  0.22), vec2(0.13, 0.095), 0.014));
    d = min(d, sdRoundBox(p - vec2( 0.58,  0.22), vec2(0.08, 0.095), 0.014));

    d = min(d, sdRoundBox(p - vec2(-0.52, -0.22), vec2(0.13, 0.095), 0.014));
    d = min(d, sdRoundBox(p - vec2(-0.14, -0.22), vec2(0.13, 0.095), 0.014));
    d = min(d, sdRoundBox(p - vec2( 0.24, -0.22), vec2(0.13, 0.095), 0.014));
    d = min(d, sdRoundBox(p - vec2( 0.58, -0.22), vec2(0.08, 0.095), 0.014));
  }

  return d;
}

vec2 obstacleNormal(vec2 p) {
  vec2 e = vec2(0.002, 0.0);
  return normalize(vec2(
    mapObstacles(p + e.xy) - mapObstacles(p - e.xy),
    mapObstacles(p + e.yx) - mapObstacles(p - e.yx)
  ));
}

float softVisibility(vec2 p, vec2 lPos, float softness) {
  vec2 toL = lPos - p;
  float maxDist = length(toL);
  if (maxDist < 0.002) return 1.0;
  vec2 rd = toL / maxDist;

  float vis = 1.0;
  float t = 0.008;
  for (int i = 0; i < 28; i++) {
    if (t >= maxDist - 0.008) break;
    float h = mapObstacles(p + rd * t);
    if (h < 0.001) return 0.0;
    vis = min(vis, softness * h / max(t, 0.001));
    t += clamp(h, 0.010, 0.14);
  }
  return clamp(vis, 0.0, 1.0);
}

float ignNoise(vec2 px) {
  return fract(52.9829189 * fract(dot(px, vec2(0.06711056, 0.00583715))));
}

void main() {
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);

  vec3 l1Col;
  vec3 l2Col;
  vec3 ambCol;
  vec3 floorTint;
  vec3 wallColor;

  if (uMood < 0.5) {
    l1Col = vec3(1.00, 0.87, 0.70);
    l2Col = vec3(0.55, 0.73, 0.96);
    ambCol = vec3(0.08, 0.095, 0.125);
    floorTint = vec3(0.95, 0.93, 0.89);
    wallColor = vec3(0.11, 0.105, 0.10);
  } else if (uMood < 1.5) {
    l1Col = vec3(0.98, 0.99, 1.00);
    l2Col = vec3(0.96, 0.84, 0.68);
    ambCol = vec3(0.11, 0.115, 0.125);
    floorTint = vec3(0.94, 0.95, 0.96);
    wallColor = vec3(0.12, 0.125, 0.13);
  } else {
    l1Col = vec3(0.42, 0.66, 1.00);
    l2Col = vec3(0.98, 0.66, 0.44);
    ambCol = vec3(0.055, 0.075, 0.135);
    floorTint = vec3(0.88, 0.91, 0.96);
    wallColor = vec3(0.085, 0.095, 0.12);
  }

  float dObs = mapObstacles(p);

  if (dObs < 0.0) {
    vec2 n = obstacleNormal(p);
    vec2 dir1 = normalize(uLight1 - p);
    float dist1 = length(uLight1 - p);
    float rimCatch = pow(max(dot(n, dir1), 0.0), 1.6) / (1.0 + dist1 * dist1 * 2.8);
    float edgeBand = smoothstep(-0.022, 0.0, dObs);

    vec3 cap = wallColor;
    cap += l1Col * rimCatch * edgeBand * 0.72;
    if (uHasLight2 > 0.5) {
      vec2 dir2 = normalize(uLight2 - p);
      float dist2 = length(uLight2 - p);
      float rim2 = pow(max(dot(n, dir2), 0.0), 1.6) / (1.0 + dist2 * dist2 * 3.4);
      cap += l2Col * rim2 * edgeBand * 0.55;
    }

    float outline = smoothstep(-0.005, 0.0, dObs);
    cap += vec3(0.16) * outline;

    gl_FragColor = vec4(clamp(cap, 0.0, 1.0), 1.0);
    return;
  }

  float dist1 = length(uLight1 - p);
  float atten1 = 1.0 / (0.14 + dist1 * dist1 * 3.2);
  float vis1 = softVisibility(p, uLight1, 9.5);
  vec3 direct = l1Col * atten1 * vis1 * 0.68;

  if (uHasLight2 > 0.5) {
    float dist2 = length(uLight2 - p);
    float atten2 = 1.0 / (0.18 + dist2 * dist2 * 4.2);
    float vis2 = softVisibility(p, uLight2, 8.5);
    direct += l2Col * atten2 * vis2 * 0.48;
  }

  float noiseAngle = ignNoise(gl_FragCoord.xy) * 6.2831853;
  vec3 indirect = vec3(0.0);
  float skyOpen = 0.0;

  for (int i = 0; i < 24; i++) {
    float ang = noiseAngle + (float(i) / 24.0) * 6.2831853;
    vec2 rd = vec2(cos(ang), sin(ang));

    float t = 0.015;
    float hitWall = 0.0;
    vec2 hitPos = p;
    for (int s = 0; s < 14; s++) {
      hitPos = p + rd * t;
      float h = mapObstacles(hitPos);
      if (h < 0.004) {
        hitWall = 1.0;
        break;
      }
      t += max(h, 0.018);
      if (t > 0.62) break;
    }

    if (hitWall > 0.5) {
      float wDist1 = length(uLight1 - hitPos);
      float wLit1 = 1.0 / (0.28 + wDist1 * wDist1 * 3.6);
      float bounceFalloff = 1.0 / (1.0 + t * t * 5.0);
      indirect += l1Col * wLit1 * bounceFalloff * 0.24;

      if (uHasLight2 > 0.5) {
        float wDist2 = length(uLight2 - hitPos);
        float wLit2 = 1.0 / (0.34 + wDist2 * wDist2 * 4.4);
        indirect += l2Col * wLit2 * bounceFalloff * 0.16;
      }

      if (uScene > 1.5 && abs(hitPos.y) < 0.14) {
        indirect += l2Col * bounceFalloff * 0.08;
      }
    } else {
      skyOpen += 1.0;
    }
  }

  indirect /= 24.0;
  skyOpen /= 24.0;

  vec2 fGrid = abs(fract(p * 8.0 + 0.5) - 0.5) / 8.0;
  float gridLine = 1.0 - smoothstep(0.001, 0.003, min(fGrid.x, fGrid.y));

  float channelGlow = 0.0;
  if (uScene > 1.5) {
    float cH = smoothstep(0.014, 0.002, abs(p.y));
    float cV = smoothstep(0.014, 0.002, abs(p.x - 0.05));
    channelGlow = max(cH, cV) * 0.14;
  }

  vec3 totalLight = direct + indirect + ambCol * (0.45 + 0.55 * skyOpen);
  vec3 col = totalLight * floorTint;
  col += l2Col * channelGlow;
  col = mix(col, col * 1.18 + vec3(0.02), gridLine * 0.35);

  float bulb1 = smoothstep(0.020, 0.004, dist1);
  float ring1 = smoothstep(0.003, 0.0, abs(dist1 - 0.032));
  col += l1Col * (bulb1 * 0.95 + ring1 * 0.45);

  if (uHasLight2 > 0.5) {
    float d2 = length(uLight2 - p);
    float bulb2 = smoothstep(0.016, 0.004, d2);
    float ring2 = smoothstep(0.0025, 0.0, abs(d2 - 0.026));
    col += l2Col * (bulb2 * 0.85 + ring2 * 0.42);
  }

  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.1));

  gl_FragColor = vec4(col, 1.0);
}
`;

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

function compileWebGLShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Failed to create shader object.');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const msg = gl.getShaderInfoLog(shader) || 'Shader compilation failed.';
    gl.deleteShader(shader);
    throw new Error(msg);
  }
  return shader;
}

function createWebGLProgram(
  gl: WebGLRenderingContext,
  vsSource: string,
  fsSource: string
): WebGLProgram {
  const vs = compileWebGLShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compileWebGLShader(gl, gl.FRAGMENT_SHADER, fsSource);
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    throw new Error('Failed to create WebGL program.');
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const msg = gl.getProgramInfoLog(program) || 'Program linking failed.';
    gl.deleteProgram(program);
    throw new Error(msg);
  }
  return program;
}

export default function Radiance2D({
  theme = 'light',
  sceneId = 'pillars',
  moodId = 'warm',
  reduceMotion = false,
  telemetryRef = null,
  className = '',
}: Radiance2DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [glError, setGlError] = useState<string | null>(null);

  const isDark = theme === 'dark';

  const propsRef = useRef({ sceneId, moodId, reduceMotion });

  useEffect(() => {
    propsRef.current = { sceneId, moodId, reduceMotion };
  }, [sceneId, moodId, reduceMotion]);

  const simRef = useRef<RadianceSimState>({
    width: 0,
    height: 0,
    lx: -0.32,
    ly: 0.08,
    vx: 0,
    vy: 0,
    tx: -0.32,
    ty: 0.08,
    light2: { x: 0.36, y: -0.06, active: true },
    frameMs: 16.6,
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let gl: WebGLRenderingContext | null = null;
    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;
    let rafId = 0;
    let ro: ResizeObserver | null = null;
    let contextLost = false;

    const handleContextLost = (e: Event): void => {
      e.preventDefault();
      contextLost = true;
      setGlError('WebGL context lost.');
    };

    const handleContextRestored = (): void => {
      contextLost = false;
      setGlError(null);
    };

    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    try {
      gl = canvas.getContext('webgl', {
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
      if (!gl) throw new Error('WebGL1 is unavailable in this browser.');

      program = createWebGLProgram(gl, QUAD_VERTEX_SHADER, RADIANCE_2D_FS);
      gl.useProgram(program);

      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW
      );

      const aPos = gl.getAttribLocation(program, 'aPos');
      if (aPos !== -1) {
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      }

      const uRes = gl.getUniformLocation(program, 'uRes');
      const uLight1 = gl.getUniformLocation(program, 'uLight1');
      const uLight2 = gl.getUniformLocation(program, 'uLight2');
      const uHasLight2 = gl.getUniformLocation(program, 'uHasLight2');
      const uScene = gl.getUniformLocation(program, 'uScene');
      const uMood = gl.getUniformLocation(program, 'uMood');

      const glCtx = gl;

      const resize = (w: number, h: number): void => {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        simRef.current.width = w;
        simRef.current.height = h;
        canvas.width = Math.max(1, Math.floor(w * dpr));
        canvas.height = Math.max(1, Math.floor(h * dpr));
        glCtx.viewport(0, 0, canvas.width, canvas.height);
      };

      ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          if (width > 0 && height > 0) resize(width, height);
        }
      });
      ro.observe(container);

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
        const rawDt = Math.max(0.001, (now - lastTime) / 1000);
        const dt = Math.min(0.032, rawDt);
        lastTime = now;

        const st = simRef.current;
        const { sceneId: curScene, moodId: curMood, reduceMotion: reduced } = propsRef.current;

        if (!contextLost && st.width > 0 && st.height > 0) {
          if (reduced) {
            st.lx = st.tx;
            st.ly = st.ty;
            st.vx = 0;
            st.vy = 0;
          } else {
            const sx = stepSpringRK4(st.lx, st.vx, st.tx, 160, 24, dt);
            const sy = stepSpringRK4(st.ly, st.vy, st.ty, 160, 24, dt);
            st.lx = sx.x;
            st.ly = sy.x;
            st.vx = sx.v;
            st.vy = sy.v;
          }

          const sVal = curScene === 'gate' ? 1.0 : curScene === 'grid' ? 2.0 : 0.0;
          const mVal = curMood === 'daylight' ? 1.0 : curMood === 'cobalt' ? 2.0 : 0.0;

          glCtx.uniform2f(uRes, canvas.width, canvas.height);
          glCtx.uniform2f(uLight1, st.lx, st.ly);
          glCtx.uniform2f(uLight2, st.light2.x, st.light2.y);
          glCtx.uniform1f(uHasLight2, st.light2.active ? 1.0 : 0.0);
          glCtx.uniform1f(uScene, sVal);
          glCtx.uniform1f(uMood, mVal);

          glCtx.drawArrays(glCtx.TRIANGLE_STRIP, 0, 4);

          st.frameMs += (rawDt * 1000 - st.frameMs) * 0.08;
          if (telemetryRef?.current) {
            telemetryRef.current.textContent = `${st.frameMs.toFixed(1)}ms · 24 GI RAYS/PX · ${
              st.light2.active ? '2 LIGHTS' : '1 LIGHT'
            }`;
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
        canvas.removeEventListener('webglcontextlost', handleContextLost);
        canvas.removeEventListener('webglcontextrestored', handleContextRestored);
        if (ro) ro.disconnect();
        if (gl) {
          if (buffer) gl.deleteBuffer(buffer);
          if (program) gl.deleteProgram(program);
        }
      };
    } catch (err) {
      setGlError(err instanceof Error ? err.message : 'Unable to initialize WebGL1.');
    }

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      if (ro) ro.disconnect();
      if (gl) {
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
      }
    };
  }, [telemetryRef]);

  const toSceneCoords = (clientX: number, clientY: number): ScenePoint | null => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return null;
    const aspect = rect.width / rect.height;
    const u = (clientX - rect.left) / rect.width;
    const v = 1.0 - (clientY - rect.top) / rect.height;
    return {
      x: (u - 0.5) * aspect,
      y: v - 0.5,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>): void => {
    const pt = toSceneCoords(e.clientX, e.clientY);
    if (!pt) return;
    simRef.current.tx = pt.x;
    simRef.current.ty = pt.y;
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>): void => {
    const pt = toSceneCoords(e.clientX, e.clientY);
    if (!pt) return;
    const l2 = simRef.current.light2;
    if (l2.active && Math.hypot(pt.x - l2.x, pt.y - l2.y) < 0.06) {
      l2.active = false;
    } else {
      l2.x = pt.x;
      l2.y = pt.y;
      l2.active = true;
    }
  };

  if (glError) {
    return (
      <div
        className={`w-full h-full flex items-center justify-center p-6 text-center font-mono text-xs ${className}`}
        style={{ color: isDark ? '#8E8E93' : '#6E6D68' }}
      >
        {glError}
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full flex items-center justify-center p-3 sm:p-5 select-none ${className}`}
      style={{ backgroundColor: isDark ? '#0B0B0D' : '#EAE8E1' }}
    >
      <div
        ref={containerRef}
        className="relative w-full h-full rounded-xl overflow-hidden"
        style={{
          backgroundColor: '#111113',
          border: isDark
            ? '1px solid rgba(255,255,255,0.10)'
            : '1px solid rgba(17,17,16,0.18)',
          boxShadow: isDark ? 'none' : '0 10px 30px -14px rgba(17,17,16,0.28)',
        }}
      >
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
          className="w-full h-full block touch-none cursor-crosshair"
          aria-label="Interactive Real-Time 2D Radiance Global Illumination Chamber"
        />
        <div
          className="pointer-events-none absolute bottom-3 left-3.5 rounded-md px-2.5 py-1 font-mono text-[10.5px]"
          style={{
            backgroundColor: 'rgba(12, 12, 14, 0.72)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            color: 'rgba(244, 244, 242, 0.72)',
          }}
        >
          Move pointer to glide primary light · Click to place accent light
        </div>
      </div>
    </div>
  );
}