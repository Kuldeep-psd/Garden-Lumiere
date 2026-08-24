import { Canvas } from "@react-three/fiber";
import { Suspense, useMemo, useState } from "react";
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
import { FallbackArchive } from "./components/ui/FallbackArchive";
import { useAmbientSound } from "./hooks/useAmbientSound";
import { ACESFilmicToneMapping } from "three";

export function App() {
  const [entered, setEntered] = useState(false);
  const [entering, setEntering] = useState(false);
  const [selectedFilm, setSelectedFilm] = useState<Film | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const webglAvailable = useMemo(() => hasWebGL(), []);
  const settings = renderSettings;
  const ambientSound = useAmbientSound();

  if (!webglAvailable) {
    return <FallbackArchive films={films} />;
  }

  return (
    <main className={`app-shell ${entered ? "has-entered" : ""}`}>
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
          soundEnabled={ambientSound.enabled}
          onToggleSound={ambientSound.toggle}
          onOpenInfo={() => setInfoOpen(true)}
        />
      )}

      {entered && <InfoOverlay open={infoOpen} onClose={() => setInfoOpen(false)} />}

      {entered && <FilmPanel film={selectedFilm} onClose={() => setSelectedFilm(null)} />}
      <div className="film-grain" aria-hidden="true" />
      <Loader />
    </main>
  );
}
