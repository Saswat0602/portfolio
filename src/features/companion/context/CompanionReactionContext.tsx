"use client";

import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { PortfolioHoverTarget } from "../types";

export interface CompanionCueEvent {
  id: number;
  hoverTarget?: PortfolioHoverTarget;
  quip?: string;
  action?: "backflip" | "hearts";
}

export interface CompanionReactionState {
  hoverTarget: PortfolioHoverTarget;
  lastCue: CompanionCueEvent | null;
}

export interface CompanionReactionDispatch {
  notifyHover: (target: PortfolioHoverTarget, quip?: string) => void;
  notifyAction: (action: "backflip" | "hearts", quip?: string) => void;
}

export interface CompanionReactionContextValue
  extends CompanionReactionState,
    CompanionReactionDispatch {}

interface CompanionReactionStore {
  getSnapshot: () => CompanionReactionState;
  subscribe: (listener: () => void) => () => void;
  dispatch: CompanionReactionDispatch;
}

const SERVER_SNAPSHOT: CompanionReactionState = {
  hoverTarget: null,
  lastCue: null,
};

const NOOP_DISPATCH: CompanionReactionDispatch = {
  notifyHover: () => {},
  notifyAction: () => {},
};

const noopSubscribe = () => () => {};
const getFallbackSnapshot = () => SERVER_SNAPSHOT;

function createCompanionReactionStore(): CompanionReactionStore {
  let snapshot: CompanionReactionState = SERVER_SNAPSHOT;
  let seq = 0;
  const listeners = new Set<() => void>();

  const emit = () => {
    listeners.forEach((listener) => listener());
  };

  const dispatch: CompanionReactionDispatch = {
    notifyHover: (target, quip) => {
      const hasQuip = Boolean(target && quip);
      if (target === snapshot.hoverTarget && !hasQuip) {
        return;
      }
      snapshot = {
        hoverTarget: target,
        lastCue: hasQuip
          ? { id: ++seq, hoverTarget: target, quip }
          : snapshot.lastCue,
      };
      emit();
    },
    notifyAction: (action, quip) => {
      snapshot = {
        hoverTarget: snapshot.hoverTarget,
        lastCue: { id: ++seq, action, quip },
      };
      emit();
    },
  };

  return {
    getSnapshot: () => snapshot,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispatch,
  };
}

const CompanionReactionContext = createContext<CompanionReactionStore | null>(null);

export function CompanionReactionProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createCompanionReactionStore);

  return (
    <CompanionReactionContext.Provider value={store}>
      {children}
    </CompanionReactionContext.Provider>
  );
}

/**
 * Dispatch-only hook for portfolio UI elements so hover triggers never
 * subscribe callers to MOCHI state updates or re-render the page tree.
 */
export function useCompanionReactionDispatch(): CompanionReactionDispatch {
  const store = useContext(CompanionReactionContext);
  return store ? store.dispatch : NOOP_DISPATCH;
}

export function useCompanionReaction(): CompanionReactionContextValue {
  const store = useContext(CompanionReactionContext);
  const state = useSyncExternalStore(
    store ? store.subscribe : noopSubscribe,
    store ? store.getSnapshot : getFallbackSnapshot,
    getFallbackSnapshot
  );

  return {
    hoverTarget: state.hoverTarget,
    lastCue: state.lastCue,
    ...(store ? store.dispatch : NOOP_DISPATCH),
  };
}
