"use client";

import type { Dispatch, SetStateAction } from "react";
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
import type { CompanionThemeTokens, DockTab } from "../types";
import { CompanionModeSubbar } from "./CompanionModeSubbar";

export interface CompanionPlayDockProps {
  ui: CompanionThemeTokens;
  styleMeta: CharacterStyleMeta;
  charStyle: CharacterStyleId;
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
  dockTab: DockTab;
  setDockTab: Dispatch<SetStateAction<DockTab>>;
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
  say: (text: string, holdMs?: number, silent?: boolean) => void;
}

export function CompanionPlayDock({
  ui,
  styleMeta,
  charStyle,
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
  dockTab,
  setDockTab,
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
  say,
}: CompanionPlayDockProps) {
  return (
    <div
      data-dock
      className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-30 w-[min(96%,920px)] flex flex-col items-center gap-2"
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

      <div
        role="tablist"
        aria-label="Play dock tabs"
        className="inline-flex flex-wrap items-center justify-center rounded-full p-1 gap-1"
        style={{
          backgroundColor: ui.glass,
          border: "1px solid rgba(255, 255, 255, 0.08)",
          boxShadow: "0 16px 40px -12px rgba(0,0,0,0.5)",
          backdropFilter: "blur(20px)",
        }}
      >
        {(
          [
            { id: "modes", label: `Modes (${PLAY_MODES.length})` },
            { id: "styles", label: "Styles & Gear" },
            { id: "moods", label: `Moods (${MOODS.length})` },
            { id: "toys", label: "Snacks & Toys" },
            { id: "pranks", label: "Pranks" },
          ] as const
        ).map((tb) => {
          const active = dockTab === tb.id;
          return (
            <button
              key={tb.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setDockTab(tb.id)}
              className="m4-focus rounded-full px-3 py-1 font-mono text-[11px] font-medium cursor-pointer transition-all border-0"
              style={{
                backgroundColor: active ? styleMeta.accent : "transparent",
                color: active ? "#FFFFFF" : ui.muted,
              }}
            >
              {tb.label}
            </button>
          );
        })}
      </div>

      <div
        className="w-full rounded-2xl px-3 py-2"
        style={{
          backgroundColor: ui.glass,
          border: "1px solid rgba(255, 255, 255, 0.08)",
          boxShadow: "0 16px 40px -12px rgba(0,0,0,0.5)",
          backdropFilter: "blur(20px)",
        }}
      >
        {dockTab === "modes" && (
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
                    backgroundColor: active ? `${styleMeta.accent}24` : "rgba(255, 255, 255, 0.04)",
                    color: active ? styleMeta.accent : ui.ink,
                    fontWeight: active ? 600 : 400,
                  }}
                >
                  {pm.label}
                </button>
              );
            })}
          </div>
        )}

        {dockTab === "styles" && (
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

        {dockTab === "moods" && (
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar sm:flex-wrap sm:justify-center">
            {MOODS.map((m) => {
              const active = mood === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectMood(m.id)}
                  className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] cursor-pointer transition-all active:scale-95 border-0"
                  style={{
                    backgroundColor: active ? `${styleMeta.accent}24` : "rgba(255, 255, 255, 0.04)",
                    color: active ? styleMeta.accent : ui.ink,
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
              className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] font-semibold cursor-pointer transition-all active:scale-95 border-0 bg-white/10 hover:bg-white/15 text-white"
            >
              Random Mood 🎲
            </button>
          </div>
        )}

        {dockTab === "toys" && (
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar sm:flex-wrap sm:justify-center">
            {SNACKS.map((sn) => (
              <button
                key={sn.id}
                type="button"
                onClick={() => onThrowSnack(sn.id)}
                className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] cursor-pointer transition-all active:scale-95 border-0 bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 hover:text-white"
              >
                {sn.emoji} {sn.label}
              </button>
            ))}

            <span className="h-4 w-px shrink-0 bg-white/10" />

            <button
              type="button"
              onClick={() => {
                setPortalTool((v) => {
                  const next = !v;
                  if (next) {
                    setFeatherTool(false);
                    say("Portal Gun armed! Click two spots on stage!", 2400);
                  }
                  return next;
                });
              }}
              className={`m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] font-medium cursor-pointer transition-all border-0 ${
                portalTool
                  ? "bg-cyan-500/25 text-cyan-300"
                  : "bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 hover:text-white"
              }`}
            >
              🌀 Portal Gun
            </button>

            <button
              type="button"
              onClick={() => {
                setTrampolineOn((v) => {
                  const next = !v;
                  if (next) say("Trampoline deployed! Drag & drop me onto the pad!", 2600);
                  return next;
                });
              }}
              className={`m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] font-medium cursor-pointer transition-all border-0 ${
                trampolineOn
                  ? "bg-rose-500/25 text-rose-300"
                  : "bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 hover:text-white"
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
              className={`m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] font-medium cursor-pointer transition-all border-0 ${
                featherTool
                  ? "bg-pink-500/25 text-pink-300"
                  : "bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 hover:text-white"
              }`}
            >
              🪶 Tickle Feather
            </button>

            <button
              type="button"
              onClick={onMiniClones}
              className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] cursor-pointer transition-all border-0 bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 hover:text-white"
            >
              👯 3x Clones
            </button>

            <button
              type="button"
              onClick={onSneeze}
              className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] cursor-pointer transition-all border-0 bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 hover:text-white"
            >
              🤧 Sneeze
            </button>

            <button
              type="button"
              onClick={onToggleFocus}
              className={`m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] font-medium cursor-pointer transition-all border-0 ${
                focusActive
                  ? "bg-emerald-500/25 text-emerald-300"
                  : "bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 hover:text-white"
              }`}
            >
              🍅 Focus 25m
            </button>

            <button
              type="button"
              onClick={onShakeStage}
              className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] cursor-pointer transition-all border-0 bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 hover:text-white"
            >
              🌋 Shake Stage
            </button>

            <button
              type="button"
              onClick={onPhotoBooth}
              className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] font-semibold cursor-pointer transition-all border-0 bg-white/10 hover:bg-white/15 text-white"
            >
              📸 Photo Booth
            </button>
          </div>
        )}

        {dockTab === "pranks" && (
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar sm:flex-wrap sm:justify-center">
            <button
              type="button"
              onClick={onChaosPrank}
              className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] font-semibold cursor-pointer transition-all active:scale-95 border-0 bg-rose-500/20 text-rose-300 hover:bg-rose-500/30"
            >
              🎲 Random Chaos
            </button>
            <button
              type="button"
              onClick={onFridayDeploy}
              className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] font-semibold cursor-pointer transition-all active:scale-95 border-0 bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"
            >
              🚨 Friday Deploy
            </button>
            <button
              type="button"
              onClick={onFakeCrash}
              className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] font-semibold cursor-pointer transition-all active:scale-95 border-0 bg-blue-500/20 text-blue-300 hover:bg-blue-500/30"
            >
              💙 Fake BSOD
            </button>
            <button
              type="button"
              onClick={onDevJoke}
              className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] cursor-pointer transition-all active:scale-95 border-0 bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 hover:text-white"
            >
              🤣 Dev Joke
            </button>
            <button
              type="button"
              onClick={onStickyPrank}
              className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] cursor-pointer transition-all active:scale-95 border-0 bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 hover:text-white"
            >
              📌 Sticky Note
            </button>
            <button
              type="button"
              onClick={onDiscoRave}
              className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] cursor-pointer transition-all active:scale-95 border-0 bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 hover:text-white"
            >
              🪩 Disco Rave
            </button>
            <button
              type="button"
              onClick={onGravityFlip}
              className={`m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] cursor-pointer transition-all active:scale-95 border-0 ${
                gravityFlipped
                  ? "bg-amber-500/25 text-amber-300"
                  : "bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 hover:text-white"
              }`}
            >
              🙃 Gravity Flip
            </button>
            <button
              type="button"
              onClick={onCloneDuel}
              className={`m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] cursor-pointer transition-all active:scale-95 border-0 ${
                cloneDuelActive
                  ? "bg-emerald-500/25 text-emerald-300"
                  : "bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 hover:text-white"
              }`}
            >
              🤺 Clone Duel
            </button>
            <button
              type="button"
              onClick={onBackflip}
              className="m4-focus whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[11px] cursor-pointer transition-all active:scale-95 border-0 bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 hover:text-white"
            >
              🌀 Backflip
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
