import { forwardRef, useEffect, useImperativeHandle, useRef, type ComponentRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { FlowerTraits } from "../../lib/flowerMapping";
import { moveSpecimenCamera, specimenCameraPose, type CameraCommand, type SpecimenView } from "./specimenCamera";

export type SpecimenCameraHandle = { move: (command: CameraCommand) => void };

export const SpecimenCamera = forwardRef<SpecimenCameraHandle, { filmId: string; version: number; height: number; headExtent: number; view: SpecimenView; reducedMotion: boolean }>(function SpecimenCamera({ filmId, version, height, headExtent, view, reducedMotion }, ref) {
  const { camera, size, invalidate } = useThree();
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  useImperativeHandle(ref, () => ({ move(command) { if (controls.current) { moveSpecimenCamera(controls.current, command); invalidate(); } } }), [invalidate]);
  useEffect(() => {
    const pose = specimenCameraPose(height, headExtent, view, size.width, size.height);
    const orbit = controls.current;
    if (!pose || !orbit) return;
    const damping = orbit.enableDamping;
    orbit.enableDamping = false;
    orbit.update();
    orbit.maxDistance = pose.maxDistance;
    camera.position.copy(pose.position);
    orbit.target.copy(pose.target);
    orbit.update();
    orbit.saveState();
    orbit.enableDamping = damping;
    invalidate();
  }, [camera, invalidate, filmId, version, height, headExtent, view, size.width, size.height]);
  return <OrbitControls ref={controls} makeDefault minDistance={1.1} minPolarAngle={.05} maxPolarAngle={Math.PI * .49} enablePan={false} enableDamping={!reducedMotion} />;
});

/** Demand rendering still needs a short settling window for the shared vein fade. */
export function SpecimenActivity({ traits, emphasize, view, active, reducedMotion, onContextLost }: { traits: FlowerTraits; emphasize: boolean; view: SpecimenView; active: boolean; reducedMotion: boolean; onContextLost: (lost: boolean) => void }) {
  const { gl, invalidate, controls } = useThree();
  const remaining = useRef(0);
  useEffect(() => {
    remaining.current = reducedMotion ? 0 : .9;
    if (active) invalidate();
  }, [traits, emphasize, view, active, reducedMotion, invalidate]);
  useEffect(() => {
    const settle = () => { remaining.current = reducedMotion ? 0 : .9; invalidate(); };
    const orbit = controls as ComponentRef<typeof OrbitControls> | undefined;
    orbit?.addEventListener("change", settle);
    return () => { orbit?.removeEventListener("change", settle); };
  }, [controls, invalidate, reducedMotion]);
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event: Event) => { event.preventDefault(); onContextLost(true); };
    const restored = () => { onContextLost(false); invalidate(); };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    return () => {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
    };
  }, [gl, invalidate, onContextLost]);
  useFrame((_, delta) => {
    if (!active || remaining.current <= 0) return;
    remaining.current -= Math.min(delta, .1);
    invalidate();
  });
  return null;
}
