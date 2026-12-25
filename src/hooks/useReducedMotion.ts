import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";
const snapshot = () => typeof window !== "undefined" && window.matchMedia(query).matches;
const subscribe = (change: () => void) => {
  const preference = window.matchMedia(query);
  preference.addEventListener("change", change);
  return () => preference.removeEventListener("change", change);
};

export function useReducedMotion() {
  return useSyncExternalStore(subscribe, snapshot, () => false);
}
