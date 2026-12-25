import { Stars } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import gsap from "gsap";
import { useEffect, useMemo } from "react";
import type { Film } from "../types/film";
import { placementForFilm } from "../lib/mappings";
import { flowerForFilm } from "../lib/flowerMapping";
import { spaceGardenPlants } from "../lib/gardenLayout";
import { focusForPlant } from "../lib/gardenFocus";
import { GardenTerrain } from "../components/garden/GardenTerrain";
import { Atmosphere } from "../components/garden/Atmosphere";
import { FilmPlant } from "../components/plants/FilmPlant";
import { CinematicRig } from "../components/garden/CinematicRig";
import { useReducedMotion } from "../hooks/useReducedMotion";

type GardenSceneProps = {
  films: Film[];
  entered: boolean;
  selectedFilm: Film | null;
  onSelectFilm: (film: Film | null) => void;
};

export function GardenScene({ films, entered, selectedFilm, onSelectFilm }: GardenSceneProps) {
  const { camera, size } = useThree();
  const reducedMotion = useReducedMotion();
  const plantedFilms = useMemo(
    () =>
      spaceGardenPlants(films.map((film, index) => ({
        film,
        placement: placementForFilm(film, index, films.length),
        visuals: flowerForFilm(film),
      }))),
    [films],
  );
  const selectedPlant = plantedFilms.find((plant) => plant.film.id === selectedFilm?.id);
  const selectedFocus = useMemo(() => selectedPlant
    ? focusForPlant(selectedPlant, plantedFilms, size.width / size.height)
    : null, [selectedPlant, plantedFilms, size.width, size.height]);
  const focusTarget = selectedFocus?.target ?? null;
  useEffect(() => {
    if (!entered) {
      camera.position.set(4.2, 2.65, 8);
      camera.lookAt(1.4, 1.05, -1);
      return;
    }

    const focus = selectedFocus?.position ?? { x: 2.4, y: 7.2, z: 18.6 };
    if (reducedMotion) {
      camera.position.set(focus.x, focus.y, focus.z);
      return;
    }
    const transition = gsap.to(camera.position, { x: focus.x, y: focus.y, z: focus.z, duration: selectedFocus ? 1.55 : 3.1, ease: "power3.inOut", overwrite: "auto" });
    return () => { transition.kill(); };
  }, [camera, entered, selectedFocus, reducedMotion]);

  useEffect(() => {
    const closeFocus = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || !selectedFilm) return;
      if (document.querySelector('[aria-modal="true"]')) return;
      const target = event.target as HTMLElement | null;
      if (target?.isContentEditable || target?.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="combobox"], [role="listbox"], [role="menu"]')) return;
      onSelectFilm(null);
    };
    window.addEventListener("keydown", closeFocus);
    return () => window.removeEventListener("keydown", closeFocus);
  }, [onSelectFilm, selectedFilm]);

  return (
    <>
      {/* Cool sky and moon-side highlights; the flowers supply their own quiet glow. */}
      <hemisphereLight args={["#abd8db", "#132218", .95]} />
      <ambientLight intensity={.22} />
      <directionalLight
        position={[-8, 12, 7]}
        intensity={1.25}
        color="#c8e7f0"
      />
      <directionalLight position={[8.4, 10, -20]} intensity={.65} color="#cfddff" />
      <pointLight position={[8.4, 6.3, -20]} intensity={22} color="#ffd77c" distance={32} decay={2} />
      <pointLight position={[-7, 3.5, 1]} intensity={6} color="#86c9d3" distance={18} decay={2} />
      <pointLight position={[7, 2.8, 5]} intensity={4} color="#e8b3c8" distance={16} decay={2} />
      {selectedPlant && (
        <pointLight
          position={[selectedPlant.placement.position.x, selectedPlant.visuals.stemHeight + 1.6, selectedPlant.placement.position.z]}
          intensity={1.8}
          color="#d6eaff"
          distance={5.5}
          decay={2}
        />
      )}

      <CinematicRig enabled={entered} selectedTarget={focusTarget} reducedMotion={reducedMotion} />

      <group>
        <GardenTerrain selected={Boolean(selectedFilm)} />
        <Atmosphere selectedTarget={selectedPlant?.placement.position ?? null} />
        <Stars radius={44} depth={22} count={560} factor={2.25} saturation={0.3} fade speed={0.12} />

        {plantedFilms.map(({ film, placement, visuals }) => {
          const selected = film.id === selectedFilm?.id;
          return (
            <FilmPlant
              key={film.id}
              film={film}
              placement={placement}
              visuals={visuals}
              selected={selected}
              onSelect={onSelectFilm}
            />
          );
        })}
      </group>
    </>
  );
}
