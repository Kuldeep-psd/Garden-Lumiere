import { useEffect, useState, type RefObject } from "react";

export function useSpecimenActivity(viewport: RefObject<HTMLElement>) {
  const [reducedMotion, setReducedMotion] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [intersecting, setIntersecting] = useState(true);
  const [visible, setVisible] = useState(() => typeof document === "undefined" || !document.hidden);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReducedMotion(preference.matches);
    change();
    preference.addEventListener("change", change);
    return () => preference.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    const change = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", change);
    if (!viewport.current || typeof IntersectionObserver === "undefined") return () => document.removeEventListener("visibilitychange", change);
    const observer = new IntersectionObserver(entries => setIntersecting(entries[0]?.isIntersecting ?? true), { rootMargin: "80px" });
    observer.observe(viewport.current);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", change); };
  }, [viewport]);
  return { active: intersecting && visible, reducedMotion };
}
