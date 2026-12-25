import { PointMaterial, Points } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, Group, Points as ThreePoints, PointsMaterial, Vector3 } from "three";
import { renderSettings } from "../../lib/performance";
import { seededRandom } from "../../lib/random";

type AtmosphereProps = {
  selectedTarget: Vector3 | null;
};

function makeCloud(seed: string, count: number, minHeight: number, maxHeight: number, innerRadius: number, outerRadius: number) {
  const rand = seededRandom(seed);
  const positions = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) {
    const radius = innerRadius + Math.sqrt(rand()) * (outerRadius - innerRadius);
    const angle = rand() * Math.PI * 2;
    positions[index * 3] = Math.cos(angle) * radius * 1.08 + 1.1;
    positions[index * 3 + 1] = minHeight + rand() * (maxHeight - minHeight);
    positions[index * 3 + 2] = Math.sin(angle) * radius * 0.74 - 0.8;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  return geometry;
}

export function Atmosphere({ selectedTarget }: AtmosphereProps) {
  const groupRef = useRef<Group>(null);
  const pollenRef = useRef<ThreePoints>(null);
  const fireflyRef = useRef<ThreePoints>(null);
  const pollenMaterialRef = useRef<PointsMaterial>(null);
  const fireflyMaterialRef = useRef<PointsMaterial>(null);
  const pollen = useMemo(
    () => makeCloud("garden-pollen", renderSettings.particles * 2, 0.4, 5.8, 1.5, 16),
    [],
  );
  const fireflies = useMemo(
    () => makeCloud("garden-fireflies", renderSettings.particles, 0.3, 2.8, 1, 14),
    [],
  );

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    const motionTime = time * 3;
    if (pollenRef.current) {
      pollenRef.current.rotation.y = motionTime * 0.009;
      pollenRef.current.position.y = Math.sin(motionTime * 0.17) * 0.09;
    }
    if (fireflyRef.current) {
      fireflyRef.current.rotation.y = -motionTime * 0.014;
      fireflyRef.current.position.y = Math.sin(motionTime * 0.31) * 0.12;
    }
    if (pollenMaterialRef.current) pollenMaterialRef.current.opacity = 0.28 + Math.sin(time * 0.33) * 0.09;
    if (fireflyMaterialRef.current) fireflyMaterialRef.current.opacity = 0.7 + Math.sin(time * 0.8) * 0.2;
    if (!groupRef.current) return;
    const targetX = selectedTarget ? selectedTarget.x * 0.018 : 0;
    const targetZ = selectedTarget ? selectedTarget.z * 0.018 : 0;
    groupRef.current.position.x += (targetX - groupRef.current.position.x) * 0.018;
    groupRef.current.position.z += (targetZ - groupRef.current.position.z) * 0.018;
  });

  return (
    <group ref={groupRef}>
      <Points ref={pollenRef} geometry={pollen}>
        <PointMaterial ref={pollenMaterialRef} color="#8dffe0" size={0.046} sizeAttenuation transparent opacity={0.34} depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
      </Points>
      <Points ref={fireflyRef} geometry={fireflies}>
        <PointMaterial ref={fireflyMaterialRef} color="#ffd64f" size={0.105} sizeAttenuation transparent opacity={0.78} depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
      </Points>
    </group>
  );
}
