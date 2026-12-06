"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import {
  ACCESSORIES,
  CHARACTER_STYLES,
  MOODS,
  PLAY_MODES,
  SNACKS,
  type AccessoryId,
  type ArtRatingMeta,
  type CharacterStyleId,
  type CharacterStyleMeta,
  type MoodId,
  type PlayModeId,
  type SnackId,
  type SynthPadMeta,
} from "@/lib/data/companion";
import type { CompanionThemeTokens } from "../types";
import { playComedySound } from "../utils/audio";
import { IconSound } from "./CompanionIcons";
import { CompanionModeSubbar } from "./CompanionModeSubbar";

type HomeDrawerTab = "styles" | "modes" | "moods" | "toys" | "pranks" | null;

export interface CompanionHomeDockProps {
  ui: CompanionThemeTokens;
  charStyle: CharacterStyleId;
  styleMeta: CharacterStyleMeta;
  onSelectStyle: (id: CharacterStyleId) => void;
  accessory: AccessoryId;
  onSelectAccessory: (id: AccessoryId) => void;
  playMode: PlayModeId;
  onSelectPlayMode: (mode: PlayModeId) => void;
  rallyCount: number;
  bugsLeft: number;
  artVerdict: ArtRatingMeta | null;
  autoJam: boolean;
  onToggleAutoJam: () => void;
  activePad: string | null;
  onCritiqueArt: () => void;
  onClearPaint: () => void;
  onReleaseBugs: () => void;
  onHitPad: (pad: SynthPadMeta) => void;
  onMiniClones: () => void;
  onSneeze: () => void;
  focusActive: boolean;
  onToggleFocus: () => void;
  mood: MoodId;
  onSelectMood: (id: MoodId) => void;
  onThrowSnack: (kind: SnackId) => void;
  portalTool: boolean;
  setPortalTool: Dispatch<SetStateAction<boolean>>;
  trampolineOn: boolean;
  setTrampolineOn: Dispatch<SetStateAction<boolean>>;
  featherTool: boolean;
  setFeatherTool: Dispatch<SetStateAction<boolean>>;
  gravityFlipped: boolean;
  cloneDuelActive: boolean;
  onShakeStage: () => void;
  onPhotoBooth: () => void;
  onChaosPrank: () => void;
  onFridayDeploy: () => void;
  onFakeCrash: () => void;
  onDiscoRave: () => void;
  onDevJoke: () => void;
  onStickyPrank: () => void;
  onGravityFlip: () => void;
  onCloneDuel: () => void;
  onBackflip: () => void;
  soundOn: boolean;
  setSoundOn: Dispatch<SetStateAction<boolean>>;
  onResetStage: () => void;
  say: (text: string, holdMs?: number, silent?: boolean) => void;
}

export function CompanionHomeDock({
  ui,
  charStyle,
  styleMeta,
  onSelectStyle,
  accessory,
  onSelectAccessory,
  playMode,
  onSelectPlayMode,
  rallyCount,
  bugsLeft,
  artVerdict,
  autoJam,
  onToggleAutoJam,
  activePad,
  onCritiqueArt,
  onClearPaint,
  onReleaseBugs,
  onHitPad,
  onMiniClones,
  onSneeze,
  focusActive,
  onToggleFocus,
  mood,
  onSelectMood,
  onThrowSnack,
  portalTool,
  setPortalTool,
  trampolineOn,
  setTrampolineOn,
  featherTool,
  setFeatherTool,
  gravityFlipped,
  cloneDuelActive,
  onShakeStage,
  onPhotoBooth,
  onChaosPrank,
  onFridayDeploy,
  onFakeCrash,
  onDiscoRave,
  onDevJoke,
  onStickyPrank,
  onGravityFlip,
  onCloneDuel,
  onBackflip,
  soundOn,
  setSoundOn,
  onResetStage,
  say,
}: CompanionHomeDockProps) {
  const [openDrawer, setOpenDrawer] = useState<HomeDrawerTab>(null);
  const [dockCollapsed, setDockCollapsed] = useState(true);

  const toggleDrawer = (tab: Exclude<HomeDrawerTab, null>) => {
    setDockCollapsed(false);
    setOpenDrawer((prev) => (prev === tab ? null : tab));
  };

  if (dockCollapsed) {
    return (
      <div data-dock-launcher className="pointer-events-auto fixed bottom-4 right-4 z-40">
        <button
          type="button"
          onClick={() => setDockCollapsed(false)}
          aria-label="Open MOCHI controls"
          title="Play with MOCHI"
          className="mochi-pop group inline-flex items-center justify-center w-10 h-10 rounded-full shadow-lg cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
          style={{
            backgroundColor: ui.surface,
            color: ui.ink,
            border: `1px solid ${ui.borderStrong}`,
            boxShadow: ui.shadow,
          }}
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:scale-110"
          >
            <path
              d="M5 14.5C4.7 8.4 7.5 4.5 12 4.5C16.5 4.5 19.3 8.4 19 14.5C18.8 18.2 16 19.5 12 19.5C8 19.5 5.2 18.2 5 14.5Z"
              fill="currentColor"
              fillOpacity="0.14"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <circle cx="9.6" cy="11.6" r="1.15" fill={styleMeta.accent} />
            <circle cx="14.4" cy="11.6" r="1.15" fill={styleMeta.accent} />
            <path
              d="M10.4 14.5C11 15.2 13 15.2 13.6 14.5"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <div
      data-dock
      className="pointer-events-auto fixed bottom-3 left-1/2 -translate-x-1/2 z-40 w-fit max-w-[96vw] flex flex-col items-center gap-1.5"
    >
      <CompanionModeSubbar
        playMode={playMode}
        rallyCount={rallyCount}
        bugsLeft={bugsLeft}
        artVerdict={artVerdict}
        autoJam={autoJam}
        activePad={activePad}
        onCritiqueArt={onCritiqueArt}
        onClearPaint={onClearPaint}
        onReleaseBugs={onReleaseBugs}
        onHitPad={onHitPad}
        onToggleAutoJam={onToggleAutoJam}
      />

      {openDrawer && (
        <div
          className="mochi-pop w-fit max-w-[94vw] rounded-2xl px-3 py-2 shadow-2xl md:backdrop-blur-md"
          style={{
            backgroundColor: ui.glass,
            border: "1px solid rgba(255, 255, 255, 0.08)",
            boxShadow: "0 16px 40px -12px rgba(0,0,0,0.5)",
          }}
        >
          {openDrawer === "styles" && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar sm:flex-wrap sm:justify-center">
                {CHARACTER_STYLES.map((st) => {
                  const active = charStyle === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => onSelectStyle(st.id)}
                      className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] cursor-pointer transition-all active:scale-95 border-0"
                      style={{
                        backgroundColor: active ? `${st.accent}24` : "rgba(255, 255, 255, 0.04)",
                        color: active ? st.accent : ui.ink,
                        fontWeight: active ? 600 : 400,
                      }}
                    >
                      {st.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar sm:flex-wrap sm:justify-center">
                {ACCESSORIES.map((acc) => {
                  const active = accessory === acc.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => onSelectAccessory(acc.id)}
                      className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[10.5px] cursor-pointer transition-all active:scale-95 border-0"
                      style={{
                        backgroundColor: active ? styleMeta.accent : "rgba(255, 255, 255, 0.04)",
                        color: active ? "#FFFFFF" : ui.ink,
                        fontWeight: active ? 600 : 400,
                      }}
                    >
                      {acc.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {openDrawer === "modes" && (
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar sm:flex-wrap sm:justify-center">
              {PLAY_MODES.map((pm) => {
                const active = playMode === pm.id;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    title={pm.hint}
                    onClick={() => onSelectPlayMode(pm.id)}
                    className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] cursor-pointer transition-all active:scale-95 border-0"
                    style={{
                      backgroundColor: active ? styleMeta.accent : "rgba(255, 255, 255, 0.04)",
                      color: active ? "#FFFFFF" : ui.ink,
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    {pm.label}
                  </button>
                );
              })}
            </div>
          )}

          {openDrawer === "moods" && (
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar sm:flex-wrap sm:justify-center">
              {MOODS.map((m) => {
                const active = mood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectMood(m.id)}
                    className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[10.5px] cursor-pointer transition-all active:scale-95 border-0"
                    style={{
                      backgroundColor: active ? styleMeta.accent : "rgba(255, 255, 255, 0.04)",
                      color: active ? "#FFFFFF" : ui.ink,
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    {m.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  const others = MOODS.filter((m) => m.id !== mood);
                  const rnd = others[Math.floor(Math.random() * others.length)];
                  onSelectMood(rnd.id);
                }}
                className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[10.5px] font-semibold cursor-pointer border-0"
                style={{ backgroundColor: `${styleMeta.accent}24`, color: styleMeta.accent }}
              >
                Random 🎲
              </button>
            </div>
          )}

          {openDrawer === "toys" && (
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar sm:flex-wrap sm:justify-center">
              {SNACKS.map((sn) => (
                <button
                  key={sn.id}
                  type="button"
                  onClick={() => onThrowSnack(sn.id)}
                  className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[10.5px] cursor-pointer transition-all active:scale-95 border-0 hover:bg-white/10"
                  style={{
                    backgroundColor: "rgba(255, 255, 255, 0.04)",
                    color: ui.ink,
                  }}
                >
                  {sn.emoji} {sn.label}
                </button>
              ))}

              <span className="h-4 w-px shrink-0 mx-0.5 bg-white/10" />

              <button
                type="button"
                onClick={() => {
                  setPortalTool((v) => {
                    const next = !v;
                    if (next) {
                      setFeatherTool(false);
                      say("Portal Gun armed! Click two spots on screen!", 2400);
                    }
                    return next;
                  });
                }}
                className={`m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[10.5px] font-medium cursor-pointer transition-all border-0 ${
                  portalTool ? "bg-cyan-500 text-white font-semibold" : "bg-white/[0.04] text-slate-200 hover:bg-white/10"
                }`}
              >
                🌀 Portal Gun
              </button>

              <button
                type="button"
                onClick={() => {
                  setTrampolineOn((v) => {
                    const next = !v;
                    if (next) say("Trampoline deployed! Drop me on the pad!", 2600);
                    return next;
                  });
                }}
                className={`m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[10.5px] font-medium cursor-pointer transition-all border-0 ${
                  trampolineOn ? "bg-amber-500 text-black font-semibold" : "bg-white/[0.04] text-slate-200 hover:bg-white/10"
                }`}
              >
                🏀 Trampoline
              </button>

              <button
                type="button"
                onClick={() => {
                  setFeatherTool((v) => {
                    const next = !v;
                    if (next) {
                      setPortalTool(false);
                      say("Oh no, not the tickle feather!!", 2200);
                    }
                    return next;
                  });
                }}
                className={`m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[10.5px] font-medium cursor-pointer transition-all border-0 ${
                  featherTool ? "bg-pink-500 text-white font-semibold" : "bg-white/[0.04] text-slate-200 hover:bg-white/10"
                }`}
              >
                🪶 Feather
              </button>

              <button
                type="button"
                onClick={onMiniClones}
                className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[10.5px] cursor-pointer transition-all border-0 bg-white/[0.04] text-slate-200 hover:bg-white/10"
              >
                👯 3x Clones
              </button>

              <button
                type="button"
                onClick={onSneeze}
                className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[10.5px] cursor-pointer transition-all border-0 bg-white/[0.04] text-slate-200 hover:bg-white/10"
              >
                🤧 Sneeze
              </button>

              <button
                type="button"
                onClick={onToggleFocus}
                className={`m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[10.5px] font-medium cursor-pointer transition-all border-0 ${
                  focusActive ? "bg-emerald-500 text-white font-semibold" : "bg-white/[0.04] text-slate-200 hover:bg-white/10"
                }`}
              >
                🍅 Focus 25m
              </button>

              <button
                type="button"
                onClick={onShakeStage}
                className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[10.5px] cursor-pointer transition-all border-0 bg-white/[0.04] text-slate-200 hover:bg-white/10"
              >
                🌋 Shake
              </button>

              <button
                type="button"
                onClick={onPhotoBooth}
                className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[10.5px] font-semibold cursor-pointer border-0 bg-white/10 text-white hover:bg-white/20"
              >
                📸 Photo
              </button>
            </div>
          )}

          {openDrawer === "pranks" && (
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar sm:flex-wrap sm:justify-center">
              <button
                type="button"
                onClick={onChaosPrank}
                className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[10.5px] font-semibold cursor-pointer transition-all border-0 bg-red-500/15 text-red-300 hover:bg-red-500/25"
              >
                🎲 Random Chaos
              </button>
              <button
                type="button"
                onClick={onFridayDeploy}
                className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[10.5px] font-semibold cursor-pointer transition-all border-0 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25"
              >
                🚨 Friday Deploy
              </button>
              <button
                type="button"
                onClick={onFakeCrash}
                className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[10.5px] cursor-pointer transition-all border-0 bg-white/[0.04] text-slate-200 hover:bg-white/10"
              >
                💀 BSOD Crash
              </button>
              <button
                type="button"
                onClick={onDevJoke}
                className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[10.5px] cursor-pointer transition-all border-0 bg-white/[0.04] text-slate-200 hover:bg-white/10"
              >
                🤣 Dev Joke
              </button>
              <button
                type="button"
                onClick={onStickyPrank}
                className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[10.5px] cursor-pointer transition-all border-0 bg-white/[0.04] text-slate-200 hover:bg-white/10"
              >
                📌 Sticky Note
              </button>
              <button
                type="button"
                onClick={onDiscoRave}
                className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[10.5px] cursor-pointer transition-all border-0 bg-white/[0.04] text-slate-200 hover:bg-white/10"
              >
                🪩 Disco Rave
              </button>
              <button
                type="button"
                onClick={onGravityFlip}
                className={`m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[10.5px] cursor-pointer transition-all border-0 ${
                  gravityFlipped
                    ? "bg-amber-500 text-black font-semibold shadow-xs"
                    : "bg-white/[0.04] text-slate-200 hover:bg-white/10"
                }`}
              >
                🙃 Gravity Flip
              </button>
              <button
                type="button"
                onClick={onCloneDuel}
                className={`m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[10.5px] cursor-pointer transition-all border-0 ${
                  cloneDuelActive
                    ? "bg-sky-500 text-white font-semibold shadow-xs"
                    : "bg-white/[0.04] text-slate-200 hover:bg-white/10"
                }`}
              >
                🤺 Clone Duel
              </button>
              <button
                type="button"
                onClick={onBackflip}
                className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[10.5px] cursor-pointer transition-all border-0 bg-white/[0.04] text-slate-200 hover:bg-white/10"
              >
                🌀 Backflip
              </button>
            </div>
          )}
        </div>
      )}

      {/* Single-Row Bottom-Center Interactive Dock */}
      <div
        className="flex flex-nowrap items-center gap-1 rounded-full px-2 py-1 max-w-full bg-theme-surface md:bg-theme-surface/95 shadow-2xl md:backdrop-blur-md"
        style={{
          border: "1px solid rgba(255, 255, 255, 0.1)",
          boxShadow: "0 12px 32px -8px rgba(0,0,0,0.45)",
        }}
      >
        <div className="flex flex-nowrap items-center gap-1 min-w-0 overflow-x-auto no-scrollbar">
          <span className="hidden xl:inline-flex items-center gap-1.5 pl-2 pr-1 font-mono text-[10px] font-semibold tracking-[0.06em] shrink-0">
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: styleMeta.accent }} />
            <span className="text-slate-300">{styleMeta.label.toUpperCase()}</span>
          </span>

          {(
            [
              { id: "styles", label: "Styles & Gear" },
              { id: "modes", label: `Modes (${PLAY_MODES.length})` },
              { id: "moods", label: `Moods (${MOODS.length})` },
              { id: "toys", label: "Snacks & Toys" },
              { id: "pranks", label: "Pranks" },
            ] as const
          ).map((tab) => {
            const active = openDrawer === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => toggleDrawer(tab.id)}
                className={`m4-focus whitespace-nowrap rounded-full px-3 py-1 font-mono text-[11px] cursor-pointer transition-all shrink-0 border-0 ${
                  active
                    ? "text-white font-semibold shadow-xs"
                    : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.06] font-medium"
                }`}
                style={{
                  backgroundColor: active ? styleMeta.accent : "transparent",
                }}
              >
                {tab.label}
              </button>
            );
          })}

          <span className="h-3.5 w-px shrink-0 hidden md:inline-block mx-0.5 bg-white/10" />

          <div className="hidden md:flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              title="Throw Cold Pizza"
              onClick={() => onThrowSnack("pizza")}
              className="m4-focus rounded-full w-7 h-7 flex items-center justify-center text-xs cursor-pointer transition-all hover:bg-white/10 active:scale-90 border-0 bg-transparent text-slate-300"
            >
              🍕
            </button>
            <button
              type="button"
              title="Backflip"
              onClick={onBackflip}
              className="m4-focus rounded-full w-7 h-7 flex items-center justify-center text-xs cursor-pointer transition-all hover:bg-white/10 active:scale-90 border-0 bg-transparent text-slate-300"
            >
              🌀
            </button>
            <button
              type="button"
              title="Friday Deploy Panic"
              onClick={onFridayDeploy}
              className="m4-focus rounded-full w-7 h-7 flex items-center justify-center text-xs cursor-pointer transition-all hover:bg-amber-500/20 active:scale-90 border-0 bg-amber-500/10 text-amber-300"
            >
              🚨
            </button>
            <button
              type="button"
              title="Photo Booth"
              onClick={onPhotoBooth}
              className="m4-focus rounded-full w-7 h-7 flex items-center justify-center text-xs cursor-pointer transition-all hover:bg-white/10 active:scale-90 border-0 bg-transparent text-slate-300"
            >
              📸
            </button>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={soundOn}
            title={soundOn ? "Mute sound effects" : "Enable sound effects"}
            onClick={() => {
              const next = !soundOn;
              setSoundOn(next);
              if (next) playComedySound("chime", true, 1.1);
            }}
            className={`m4-focus inline-flex items-center justify-center rounded-full w-7 h-7 cursor-pointer shrink-0 transition-colors border-0 ${
              soundOn ? "bg-sky-500/15 text-sky-400" : "bg-transparent text-slate-500 hover:text-slate-300 hover:bg-white/5"
            }`}
          >
            <IconSound on={soundOn} />
          </button>

          <button
            type="button"
            onClick={onResetStage}
            className="m4-focus whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-[10.5px] cursor-pointer shrink-0 transition-colors border-0 bg-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5"
          >
            Reset
          </button>

          <Link
            href="/playground?tab=companion"
            className="hidden md:inline-block whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-[10.5px] font-medium shrink-0 transition-colors border-0 bg-transparent hover:bg-white/5"
            style={{
              color: styleMeta.accent,
            }}
          >
            Studio ↗
          </Link>
        </div>

        <span className="h-3.5 w-px shrink-0 bg-white/10" />

        <button
          type="button"
          aria-label="Hide MOCHI controls"
          title="Hide MOCHI controls"
          onClick={() => {
            setOpenDrawer(null);
            setDockCollapsed(true);
          }}
          className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer shrink-0 transition-colors border-0 bg-transparent text-slate-400 hover:text-white hover:bg-white/10"
        >
          <X size={13} />
        </button>
      </div>
    </div>
  );
}
