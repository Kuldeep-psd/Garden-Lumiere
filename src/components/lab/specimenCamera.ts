import { Vector3 } from "three";
import type { OrbitControls } from "three-stdlib";
import type { FlowerTraits } from "../../lib/flowerMapping";

export type SpecimenView = "flower" | "detail" | "roots";
export type CameraCommand = "left" | "right" | "up" | "down" | "in" | "out" | "reset";

export function specimenHeadExtent(traits: FlowerTraits) {
  return Math.max(.72, 1.28 * (.16 + Math.max(...traits.form.rings.map(ring => ring.length), traits.family === "orchid" ? .74 * traits.form.lipScale : 0)) + (traits.family === "wild" ? traits.form.spread : 0));
}

/** Keep the existing views; a zero-size ResizeObserver report must not poison the camera. */
export function specimenCameraPose(height: number, headExtent: number, view: SpecimenView, width: number, viewportHeight: number) {
  if (![height, headExtent, width, viewportHeight].every(Number.isFinite) || width <= 0 || viewportHeight <= 0) return null;
  const target = new Vector3(0, view === "roots" ? .35 : view === "detail" ? height + .1 : height * .58, 0);
  const radius = view === "roots" ? Math.max(2.6, height + 1.25) : view === "detail" ? headExtent : Math.max(headExtent, height * .65 + .4);
  const halfAngle = Math.atan(Math.tan(Math.PI / 10) * Math.min(1, width / viewportHeight));
  const distance = radius / Math.sin(halfAngle) * 1.05;
  const direction = new Vector3(.42, view === "roots" ? .8 : view === "detail" ? .58 : .52, .8).normalize();
  return { target, position: target.clone().addScaledVector(direction, distance), maxDistance: Math.max(30, distance * 1.25) };
}

export const cameraKeyCommands: Readonly<Record<string, CameraCommand>> = {
  ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down",
  "+": "in", "=": "in", "-": "out", "_": "out", Home: "reset",
};

/** Immediate bounded steps also provide a motion-free alternative to dragging. */
export function moveSpecimenCamera(controls: OrbitControls, command: CameraCommand) {
  const damping = controls.enableDamping;
  controls.enableDamping = false;
  controls.update(); // Consume any pointer inertia before applying the keyboard step.
  if (command === "left" || command === "right") controls.setAzimuthalAngle(controls.getAzimuthalAngle() + (command === "left" ? -.15 : .15));
  else if (command === "up" || command === "down") controls.setPolarAngle(Math.max(.05, Math.min(controls.maxPolarAngle, controls.getPolarAngle() + (command === "up" ? -.12 : .12))));
  else if (command === "reset") controls.reset();
  else {
    const distance = Math.max(controls.minDistance, Math.min(controls.maxDistance, controls.getDistance() * (command === "in" ? .85 : 1 / .85)));
    controls.object.position.sub(controls.target).setLength(distance).add(controls.target);
  }
  controls.update();
  controls.enableDamping = damping;
}
