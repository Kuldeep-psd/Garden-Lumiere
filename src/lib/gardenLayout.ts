import type { FlowerTraits } from "./flowerMapping";
import type { PlantPlacement } from "./mappings";
import { seededRandom } from "./random";
import { petalTilt } from "./flowerForms";

// Decorative planting follows the existing soil beds; positions encode no film score.
const beds = [[-5.8, -2.8], [1.1, -4.6], [6.5, -.4], [-4.8, 3.2], [2.1, 3.9]];
export const gardenClearings = [{ x: -1, z: -.1, radius: 1.25 }, { x: 5.6, z: 2.4, radius: .95 }];

/** Horizontal reach accounts for petal opening: upright cups need less room. */
export function flowerFootprint(traits: FlowerTraits) {
  const { form } = traits;
  const petalReach = Math.max(...form.rings.map(ring => {
    const tilt = petalTilt(ring, traits.opening, traits.family === "wild");
    const curve = ring.curve ?? (traits.family === "wild" ? .07 : .095);
    let reach = 0;
    for (let step = 0; step <= 16; step++) {
      const u = step / 16, length = u * ring.length * 1.025;
      const arch = Math.sin(Math.PI * u) * curve + u * u * curve * .36 - (ring.tipDrop ?? 0) * u ** 3;
      const radial = .075 + length * Math.cos(tilt) - arch * Math.sin(tilt);
      const width = ring.width * Math.sin(Math.PI * u) ** .64;
      const height = (ring.lift ?? 0) + length * Math.sin(tilt) + arch * Math.cos(tilt);
      reach = Math.max(reach, Math.hypot(radial, width) + Math.abs(height) * Math.sin(form.headTilt));
    }
    return reach + .03; // Small contour, signature and sampling allowance.
  }));
  const lipReach = traits.family === "orchid" ? .075 + .74 * form.lipScale * 1.025 : 0;
  const headReach = traits.headScale * Math.max(petalReach, lipReach);
  return Math.max(form.leafLength, headReach + (traits.family === "wild" ? form.spread : 0));
}

/** Loose drifts around soil beds, protected gaps, and room for every actual bloom. */
export function spaceGardenPlants<T extends { placement: PlantPlacement; visuals: FlowerTraits }>(plants: T[]): T[] {
  const spaced = plants.map(plant => {
    const position = plant.placement.position.clone(), { x, z } = position;
    const bed = beds.reduce((nearest, next) => Math.hypot(next[0] - x, next[1] - z) < Math.hypot(nearest[0] - x, nearest[1] - z) ? next : nearest);
    const attraction = .2 * Math.exp(-((bed[0] - x) ** 2 + (bed[1] - z) ** 2) / 12.5);
    const random = seededRandom(`planting-drift:${x}:${z}`);
    let dx = (bed[0] - x) * attraction + .58 * Math.sin(.45 * z + .3);
    let dz = (bed[1] - z) * attraction + .43 * Math.cos(.43 * x - .8);
    const cap = Math.min(1, 1.7 / Math.max(.001, Math.hypot(dx, dz)));
    dx *= cap; dz *= cap;
    position.x += dx + (random() - .5) * .3;
    position.z += dz + (random() - .5) * .3;
    return { ...plant, placement: { ...plant.placement, position } };
  });
  const anchors = spaced.map(plant => plant.placement.position.clone());
  const radii = spaced.map(plant => flowerFootprint(plant.visuals));
  for (let pass = 0; pass < 400; pass++) {
    let largestOverlap = 0;
    for (let i = 0; i < spaced.length; i++) for (const clearing of gardenClearings) {
      const p = spaced[i].placement.position;
      const dx = p.x - clearing.x, dz = p.z - clearing.z, distance = Math.hypot(dx, dz);
      const overlap = clearing.radius + radii[i] + .04 - distance;
      if (overlap <= .001) continue;
      largestOverlap = Math.max(largestOverlap, overlap);
      p.x += (distance > 1e-8 ? dx / distance : 1) * overlap;
      p.z += (distance > 1e-8 ? dz / distance : 0) * overlap;
    }
    for (let i = 0; i < spaced.length; i++) for (let j = i + 1; j < spaced.length; j++) {
      const a = spaced[i].placement.position, b = spaced[j].placement.position;
      const dx = b.x - a.x, dz = b.z - a.z, distance = Math.hypot(dx, dz);
      const clearance = .06 + .06 * (.5 + .5 * Math.sin(i * 7.13 + j * 3.71));
      const overlap = radii[i] + radii[j] + clearance - distance;
      if (overlap <= .001) continue;
      largestOverlap = Math.max(largestOverlap, overlap);
      const ux = distance > 1e-8 ? dx / distance : Math.cos((i + j) * 2.399963);
      const uz = distance > 1e-8 ? dz / distance : Math.sin((i + j) * 2.399963);
      // Share crowded-cluster corrections instead of repeatedly displacing one flower.
      const mobilityA = 1 / (1 + 12 * a.distanceToSquared(anchors[i]));
      const mobilityB = 1 / (1 + 12 * b.distanceToSquared(anchors[j]));
      const shareA = mobilityA / (mobilityA + mobilityB);
      a.x -= ux * overlap * shareA; a.z -= uz * overlap * shareA;
      b.x += ux * overlap * (1 - shareA); b.z += uz * overlap * (1 - shareA);
    }
    if (largestOverlap <= .001) break;
  }
  return spaced;
}
