import { Canvas } from "@react-three/fiber";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Loader } from "@react-three/drei";
import { films } from "./data/films";
import { renderSettings } from "./lib/performance";
import { hasWebGL } from "./lib/webgl";
import type { Film } from "./types/film";
import { GardenScene } from "./scenes/GardenScene";
import { EntrySequence } from "./components/ui/EntrySequence";
import { FilmPanel } from "./components/ui/FilmPanel";
import { ControlsPanel } from "./components/ui/ControlsPanel";
import { InfoOverlay } from "./components/ui/InfoOverlay";
import { PageBoundary } from "./components/ui/PageBoundary";
import { FallbackArchive } from "./components/ui/FallbackArchive";
import { useAmbientSound } from "./hooks/useAmbientSound";
import { ACESFilmicToneMapping } from "three";
import { ArrowLeft, ArrowUpRight, FlaskConical, Flower2 } from "lucide-react";

const FlowerLab = lazy(() => import("./components/lab/FlowerLab").then(module => ({ default: module.FlowerLab })));
const FlowerStudies = lazy(() => import("./components/lab/FlowerStudies").then(module => ({ default: module.FlowerStudies })));
const currentPage = () => window.location.hash.startsWith("#/lab/studies") ? "studies" : window.location.hash.startsWith("#/lab") ? "lab" : "garden";

export function App() {
  const [entered, setEntered] = useState(() => currentPage() !== "garden");
  const [entering, setEntering] = useState(false);
  const [selectedFilm, setSelectedFilm] = useState<Film | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const [page, setPage] = useState(currentPage);
  const webglAvailable = useMemo(() => hasWebGL(), []);
  const settings = renderSettings;
  const ambientSound = useAmbientSound();
  const previousView = useRef({ page, entered });

  useEffect(() => {
    const navigate = () => {
      const nextPage = currentPage();
      if (nextPage !== "garden") { setEntered(true); setEntering(false); }
      setPage(nextPage);
      setInfoOpen(false);
      document.body.style.cursor = "default";
    };
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);

  useEffect(() => { document.title = page === "studies" ? "Design comparison · Garden Lumière" : page === "lab" ? "Flower lab · Garden Lumière" : "Garden Lumière"; }, [page]);

  useEffect(() => {
    const changed = previousView.current.page !== page || (!previousView.current.entered && entered);
    previousView.current = { page, entered };
    if (!changed || (page === "garden" && !entered)) return;
    // Lazy pages may not have rendered yet. Move focus once their heading exists.
    const selector = page === "garden" && webglAvailable
      ? selectedFilm ? ".film-panel h2" : "[data-garden-index-toggle]"
      : "main h1";
    const focusDestination = () => {
      const destination = document.querySelector<HTMLElement>(selector);
      if (!destination) return false;
      if (!destination.matches("button, a")) destination.tabIndex = -1;
      destination.focus({ preventScroll: true });
      return true;
    };
    if (focusDestination()) return;
    const observer = new MutationObserver(() => { if (focusDestination()) observer.disconnect(); });
    observer.observe(document.getElementById("root") ?? document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [page, entered, webglAvailable, selectedFilm]);

  const navigation = <header className={`site-navigation ${page !== "garden" ? "on-lab" : "on-garden"}`}>
    {page !== "garden" && <div className="site-wordmark">Garden Lumière<span>A cinematic herbarium</span></div>}
    <nav className="page-navigation" aria-label="Main navigation">
      {page === "garden" ? (
        <a href={selectedFilm ? `#/lab?film=${encodeURIComponent(selectedFilm.id)}` : "#/lab"}>
          <FlaskConical size={18} aria-hidden="true" /><span>How it works · Flower lab</span><ArrowUpRight size={18} aria-hidden="true" />
        </a>
      ) : (
        <a href="#/garden"><ArrowLeft size={18} aria-hidden="true" /><span>Back to garden</span><Flower2 size={18} aria-hidden="true" /></a>
      )}
    </nav>
  </header>;

  const audioError = ambientSound.error ? <div className="audio-error" role="status">{ambientSound.error}</div> : null;

  if (page === "studies") return <main className="lab-shell">{navigation}<PageBoundary key="studies"><Suspense fallback={<p className="lab-loading" role="status">Opening the design comparison…</p>}><FlowerStudies webglAvailable={webglAvailable} /></Suspense></PageBoundary>{audioError}</main>;

  if (page === "lab") return <main className="lab-shell">{navigation}<PageBoundary key="lab"><Suspense fallback={<p className="lab-loading" role="status">Opening the flower lab…</p>}><FlowerLab initialFilm={selectedFilm} webglAvailable={webglAvailable} onViewGarden={film => { setSelectedFilm(film); setEntered(true); window.location.hash = "/garden"; }} /></Suspense></PageBoundary>{audioError}</main>;

  if (!webglAvailable) {
    return <>{navigation}<FallbackArchive films={films} />{audioError}</>;
  }

  return (
    <main className={`app-shell ${entered ? "has-entered" : ""}`}>
      {entered && navigation}
      <Canvas
        className="garden-canvas"
        camera={{ position: [2.4, 7.2, 18.6], fov: 42, near: 0.1, far: 90 }}
        dpr={settings.dpr}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        shadows={settings.shadows}
        onCreated={({ gl }) => {
          gl.toneMapping = ACESFilmicToneMapping;
          gl.toneMappingExposure = 1;
        }}
      >
        <color attach="background" args={["#030807"]} />
        <fog attach="fog" args={["#07120f", 12, 38]} />
        <Suspense fallback={null}>
          <GardenScene
            films={films}
            entered={entered || entering}
            selectedFilm={selectedFilm}
            onSelectFilm={setSelectedFilm}
          />
        </Suspense>
      </Canvas>

      {!entered && (
        <EntrySequence
          onBegin={() => {
            void ambientSound.start();
            setEntering(true);
          }}
          onComplete={() => {
            setEntered(true);
            setEntering(false);
          }}
        />
      )}

      {entered && (
        <ControlsPanel
          films={films}
          selectedFilm={selectedFilm}
          onSelectFilm={setSelectedFilm}
          onClearFilm={() => setSelectedFilm(null)}
          soundEnabled={ambientSound.enabled}
          onToggleSound={() => void ambientSound.toggle()}
          onOpenInfo={() => setInfoOpen(true)}
        />
      )}

      {entered && <InfoOverlay open={infoOpen} onClose={() => setInfoOpen(false)} />}

      {entered && <FilmPanel film={selectedFilm} onClose={() => setSelectedFilm(null)} />}
      {audioError}
      <div className="film-grain" aria-hidden="true" />
      <Loader />
    </main>
  );
}
