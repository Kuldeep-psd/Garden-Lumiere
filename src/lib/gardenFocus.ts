import { Vector3 } from "three";
import type { PlantPlacement } from "./mappings";
import type { FlowerTraits } from "./flowerMapping";
import { flowerFootprint } from "./gardenLayout";

type Plant = { placement: PlantPlacement; visuals: FlowerTraits };
type Head = { plant: Plant; center: Vector3; radius: number; vertical: number };
const up = new Vector3(0, 1, 0);
const angles = [0, -30, 30, -60, 60, -90, 90, -120, 120, -150, 150, 180];

// Approximate canopy bounds; no mesh construction or renderer traversal.
function headBound(plant: Plant): Head {
  const { stemHeight, headScale, family } = plant.visuals;
  return { plant, center: plant.placement.position.clone().setY(stemHeight + (family === "wild" ? -.1 : .16 * headScale)), radius: flowerFootprint(plant.visuals), vertical: .3 + .2 * headScale };
}

function crossesHead(camera: Vector3, point: Vector3, head: Head) {
  const d = point.clone().sub(camera), o = camera.clone().sub(head.center);
  const r2 = head.radius ** 2, v2 = head.vertical ** 2;
  const a = (d.x ** 2 + d.z ** 2) / r2 + d.y ** 2 / v2;
  const b = 2 * ((o.x * d.x + o.z * d.z) / r2 + o.y * d.y / v2);
  const c = (o.x ** 2 + o.z ** 2) / r2 + o.y ** 2 / v2 - 1;
  const discriminant = b * b - 4 * a * c;
  if (discriminant < 0) return false;
  const root = Math.sqrt(discriminant);
  return (-b - root) / (2 * a) < .985 && (-b + root) / (2 * a) > .015;
}

/** Pass the selected member of plants. Equal-cost views prefer the outward side. */
export function focusForPlant(selected: Plant, plants: Plant[], aspect = 16 / 9, fov = 42) {
  const own = headBound(selected), neighbors = plants.filter(p => p !== selected).map(headBound);
  const ground = selected.placement.position, h = selected.visuals.stemHeight;
  // Leave room above the petals for the selected flower's faint sparkle cloud.
  const target = ground.clone().setY(.78 * h + .2);
  const outward = ground.clone().sub(new Vector3(1.2, 0, -.8)).setY(0);
  if (outward.lengthSq() < .01) outward.set(0, 0, 1);
  outward.normalize();
  const tan = Math.tan(fov * Math.PI / 360);
  let best: { position: Vector3; target: Vector3; angle: number; score: number } | undefined;
  for (const angle of angles) {
    const direction = outward.clone().applyAxisAngle(up, angle * Math.PI / 180);
    const tangent = new Vector3(-direction.z, 0, direction.x);
    const position = ground.clone().addScaledVector(direction, 2.8).addScaledVector(tangent, .55).setY(h + 2.2);
    const forward = target.clone().sub(position).normalize();
    const right = forward.clone().cross(up).normalize(), viewUp = right.clone().cross(forward).normalize();
    const depth = own.center.clone().sub(position).dot(forward);
    const samples = [
      { point: own.center, weight: 10 },
      { point: own.center.clone().addScaledVector(right, own.radius * .4), weight: 3 },
      { point: own.center.clone().addScaledVector(right, -own.radius * .4), weight: 3 },
      { point: own.center.clone().setY(h + .4 * selected.visuals.headScale), weight: 3 },
      { point: ground.clone().setY(.78 * h), weight: 4 },
      { point: ground.clone().setY(.45 * h), weight: 3 },
      { point: ground.clone().setY(.08), weight: 1 },
    ];
    let blocked = 0, foreground = 0, collision = 0;
    for (const sample of samples) {
      if (neighbors.some(head => crossesHead(position, sample.point, head))) blocked += sample.weight;
    }
    for (const head of neighbors) {
      if (position.distanceTo(head.center) < head.radius + .25) collision += 100;
      const delta = head.center.clone().sub(position), z = delta.dot(forward);
      if (z <= .15 || z >= depth) continue;
      const x = delta.dot(right) / (z * tan * aspect), y = delta.dot(viewUp) / (z * tan);
      const rx = head.radius / (z * tan * aspect);
      const ry = (head.vertical * Math.abs(viewUp.y) + head.radius * Math.hypot(viewUp.x, viewUp.z)) / (z * tan);
      // Protect the central flower and lower stem, not just the bloom's center ray.
      const width = Math.max(0, Math.min(.45, x + rx) - Math.max(-.45, x - rx));
      const height = Math.max(0, Math.min(.7, y + ry) - Math.max(-.85, y - ry));
      foreground += width * height / (.9 * 1.55);
    }
    const score = blocked + 18 * foreground + collision + Math.abs(angle) / 180;
    const candidate = { position, target, angle, score };
    if (!best || score < best.score) best = candidate;
    if (blocked === 0 && collision === 0 && foreground < .04) return candidate;
  }
  return best!;
}
