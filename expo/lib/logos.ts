import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";

import { listLogos } from "./api.gen";
import { BackendUnavailableError } from "./lovable-api";
import type { Logo } from "./quiz";

// The category this app teaches. Cars or flags: change this one word and the rows in the backend.
export const CATEGORY = "airline";

const CACHE_KEY = `logos:${CATEGORY}`;

type State = {
  logos: Logo[];
  /** `loading` until the first answer; `offline` when the saved list is shown because the fetch failed. */
  status: "loading" | "ready" | "offline" | "error" | "unavailable";
};

let state: State = { logos: [], status: "loading" };
let started = false;
const listeners = new Set<(s: State) => void>();

function set(next: State) {
  state = next;
  listeners.forEach((l) => l(state));
}

async function load() {
  if (state.status === "loading" && !state.logos.length) {
    try {
      const saved = await AsyncStorage.getItem(CACHE_KEY);
      const logos = saved ? (JSON.parse(saved) as Logo[]) : [];
      if (logos.length && !state.logos.length) set({ logos, status: "loading" });
    } catch {
      // A missing or broken saved list only means the first open waits for the network.
    }
  }
  try {
    const { logos } = await listLogos({ category: CATEGORY });
    set({ logos, status: "ready" });
    AsyncStorage.setItem(CACHE_KEY, JSON.stringify(logos)).catch(() => {});
  } catch (error) {
    if (state.logos.length) set({ logos: state.logos, status: "offline" });
    else set({ logos: [], status: error instanceof BackendUnavailableError ? "unavailable" : "error" });
  }
}

/** The active logos, shared by every screen: the saved list first, then the fresh one. */
export function useLogos() {
  const [snapshot, setSnapshot] = useState(state);
  useEffect(() => {
    listeners.add(setSnapshot);
    setSnapshot(state);
    if (!started) {
      started = true;
      void load();
    }
    return () => {
      listeners.delete(setSnapshot);
    };
  }, []);
  const retry = useCallback(() => {
    set({ logos: state.logos, status: "loading" });
    void load();
  }, []);
  return { ...snapshot, retry };
}

/** The image address, changing whenever the logo is replaced so a stale copy is never shown. */
export function logoUri(logo: Pick<Logo, "imageUrl" | "updatedAt">, attempt = 0): string {
  const join = logo.imageUrl.includes("?") ? "&" : "?";
  return `${logo.imageUrl}${join}v=${encodeURIComponent(logo.updatedAt)}${attempt ? `&retry=${attempt}` : ""}`;
}
