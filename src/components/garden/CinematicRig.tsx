import { OrbitControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Vector3 } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

type CinematicRigProps = {
  enabled: boolean;
  selectedTarget: Vector3 | null;
  reducedMotion: boolean;
};

export function CinematicRig({ enabled, selectedTarget, reducedMotion }: CinematicRigProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const overviewTarget = useMemo(() => new Vector3(1.2, 0.85, -0.8), []);
  const desiredTarget = useMemo(() => new Vector3(1.2, 0.85, -0.8), []);

  useFrame(({ clock }) => {
    if (!controlsRef.current || !enabled) return;
    if (selectedTarget) {
      desiredTarget.copy(selectedTarget);
    } else {
      desiredTarget.copy(overviewTarget);
      if (!reducedMotion) {
        desiredTarget.x += Math.sin(clock.elapsedTime * 0.055) * 0.26;
        desiredTarget.z += Math.cos(clock.elapsedTime * 0.043) * 0.18;
      }
    }
    if (reducedMotion) controlsRef.current.target.copy(desiredTarget);
    else controlsRef.current.target.lerp(desiredTarget, selectedTarget ? 0.065 : 0.024);
    controlsRef.current.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={enabled}
      enablePan={false}
      enableZoom
      minDistance={3.4}
      maxDistance={27}
      minPolarAngle={0.52}
      maxPolarAngle={1.28}
      rotateSpeed={0.34}
      zoomSpeed={0.42}
      dampingFactor={0.055}
      enableDamping={!reducedMotion}
    />
  );
}
