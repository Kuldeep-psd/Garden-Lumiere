import type { Film } from "../../types/film";
import type { PlantPlacement } from "../../lib/mappings";
import type { FlowerTraits } from "../../lib/flowerMapping";
import { StudyPlant } from "./StudyPlant";

/** Garden interaction and placement around the same flower used in the lab. */
export function FilmPlant({ film, placement, visuals, selected, onSelect }: { film: Film; placement: PlantPlacement; visuals: FlowerTraits; selected: boolean; onSelect: (film: Film) => void }) {
  return <group position={placement.position} rotation-y={placement.rotation}
    onClick={event => { event.stopPropagation(); onSelect(film); }}
    onPointerOver={event => { event.stopPropagation(); document.body.style.cursor = "pointer"; }}
    onPointerOut={() => { document.body.style.cursor = "default"; }}>
    <StudyPlant film={film} traits={visuals} roots={selected} selected={selected} emphasize={false} animate />
  </group>;
}
