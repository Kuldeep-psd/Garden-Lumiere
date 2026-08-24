import { Stars } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import gsap from "gsap";
import { useEffect, useMemo } from "react";
import { Vector3 } from "three";
import type { Film } from "../types/film";
import { placementForFilm, visualForFilm } from "../lib/mappings";
import { renderSettings } from "../lib/performance";
import { GardenTerrain } from "../components/garden/GardenTerrain";
import { Atmosphere } from "../components/garden/Atmosphere";
import { FilmPlant } from "../components/plants/FilmPlant";
import { CinematicRig } from "../components/garden/CinematicRig";

type GardenSceneProps = {
  films: Film[];
  entered: boolean;
  selectedFilm: Film | null;
  onSelectFilm: (film: Film | null) => void;
};

export function GardenScene({ films, entered, selectedFilm, onSelectFilm }: GardenSceneProps) {
  const { camera } = useThree();
  const settings = renderSettings;
  const plantedFilms = useMemo(
    () =>
      films.map((film, index) => ({
        film,
        placement: placementForFilm(film, index, films.length),
        visuals: visualForFilm(film),
      })),
    [films],
  );
  const selectedPlant = plantedFilms.find((plant) => plant.film.id === selectedFilm?.id);
  const focusTarget = selectedPlant
    ? selectedPlant.placement.position.clone().setY(selectedPlant.visuals.height * selectedPlant.visuals.scale * 0.68)
    : null;
  useEffect(() => {
    if (!entered) {
      camera.position.set(4.2, 2.65, 8);
      camera.lookAt(1.4, 1.05, -1);
      return;
    }

    if (!selectedPlant) {
      gsap.to(camera.position, { x: 2.4, y: 7.2, z: 18.6, duration: 3.1, ease: "power3.inOut" });
      return;
    }

    const target = selectedPlant.placement.position;
    const outward = target.clone().sub(new Vector3(1.2, 0, -0.8)).setY(0);
    if (outward.lengthSq() < 0.01) outward.set(0, 0, 1);
    outward.normalize();
    const tangent = new Vector3(-outward.z, 0, outward.x);
    const focus = new Vector3(
      target.x + outward.x * 4.25 + tangent.x * 0.9,
      2.7 + selectedPlant.visuals.height * 0.5,
      target.z + outward.z * 4.25 + tangent.z * 0.9,
    );
    gsap.to(camera.position, { x: focus.x, y: focus.y, z: focus.z, duration: 1.55, ease: "power3.inOut" });
  }, [camera, entered, selectedPlant]);

  useEffect(() => {
    const closeFocus = (event: KeyboardEvent) => {
      if (event.key === "Escape") onSelectFilm(null);
    };
    window.addEventListener("keydown", closeFocus);
    return () => window.removeEventListener("keydown", closeFocus);
  }, [onSelectFilm]);

  return (
    <>
      <hemisphereLight args={["#8fe4d5", "#17251a", 1.05]} />
      <ambientLight intensity={0.27} />
      <directionalLight
        position={[-8, 12, 7]}
        intensity={1.45}
        color="#bceee5"
      />
      <pointLight position={[8.4, 6.3, -20]} intensity={22} color="#ffd77c" distance={32} decay={2} />
      <pointLight position={[-7, 3.5, 1]} intensity={8} color="#54e5c4" distance={18} decay={2} />
      <pointLight position={[7, 2.8, 5]} intensity={7.5} color="#ff6684" distance={16} decay={2} />
      {selectedPlant && (
        <pointLight
          position={[selectedPlant.placement.position.x, selectedPlant.visuals.height + 1.6, selectedPlant.placement.position.z]}
          intensity={8}
          color={selectedPlant.visuals.accent}
          distance={5.5}
          decay={2}
        />
      )}

      <CinematicRig enabled={entered} selectedTarget={focusTarget} />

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
              detail={settings.detail}
              onSelect={onSelectFilm}
            />
          );
        })}
      </group>
    </>
  );
}
