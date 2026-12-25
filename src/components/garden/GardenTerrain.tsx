import { useLayoutEffect, useMemo, useRef } from "react";
import { CatmullRomCurve3, Color, DoubleSide, InstancedMesh, Object3D, Vector3 } from "three";
import { seededRandom } from "../../lib/random";

type GardenTerrainProps = {
  selected: boolean;
};

const bedPatches = [
  { position: [-5.8, -2.8] as const, scale: [4.8, 3.2] as const, color: "#102b22" },
  { position: [1.1, -4.6] as const, scale: [5.1, 2.8] as const, color: "#173327" },
  { position: [6.5, -0.4] as const, scale: [4.9, 3.6] as const, color: "#122f2a" },
  { position: [-4.8, 3.2] as const, scale: [4.7, 3.1] as const, color: "#162e24" },
  { position: [2.1, 3.9] as const, scale: [5.4, 3.2] as const, color: "#12302a" },
];

export function GardenTerrain({ selected }: GardenTerrainProps) {
  const grassRef = useRef<InstancedMesh>(null);
  const stoneRef = useRef<InstancedMesh>(null);
  const grasses = useMemo(() => {
    const rand = seededRandom("garden-understory");
    return Array.from({ length: 300 }, (_, index) => {
      const angle = rand() * Math.PI * 2;
      const radius = 1.4 + Math.sqrt(rand()) * 15.2;
      return {
        position: new Vector3(Math.cos(angle) * radius * 1.08 + 1.1, 0, Math.sin(angle) * radius * 0.74 - 0.8),
        rotation: rand() * Math.PI * 2,
        scale: 0.52 + rand() * 1.35,
        color: new Color(index % 5 === 0 ? "#5d9470" : index % 3 === 0 ? "#315f49" : "#234c3b"),
      };
    });
  }, []);

  useLayoutEffect(() => {
    if (!grassRef.current) return;
    const helper = new Object3D();
    grasses.forEach((grass, index) => {
      helper.position.copy(grass.position).setY(0.13 * grass.scale);
      helper.rotation.set((index % 7) * 0.015, grass.rotation, (index % 5 - 2) * 0.035);
      helper.scale.set(0.7 + (index % 3) * 0.14, grass.scale, 0.7 + (index % 4) * 0.08);
      helper.updateMatrix();
      grassRef.current?.setMatrixAt(index, helper.matrix);
      grassRef.current?.setColorAt(index, grass.color);
    });
    grassRef.current.instanceMatrix.needsUpdate = true;
    if (grassRef.current.instanceColor) grassRef.current.instanceColor.needsUpdate = true;
  }, [grasses]);

  const path = useMemo(
    () =>
      new CatmullRomCurve3([
        new Vector3(14.5, 0, 8),
        new Vector3(10.4, 0, 5.1),
        new Vector3(8.8, 0, 1.2),
        new Vector3(10.5, 0, -2.8),
        new Vector3(8.3, 0, -7.4),
      ]),
    [],
  );
  const stones = useMemo(
    () =>
      Array.from({ length: 21 }, (_, index) => {
        const point = path.getPoint(index / 20);
        const tangent = path.getTangent(index / 20);
        return {
          position: point,
          rotation: Math.atan2(tangent.x, tangent.z),
          scale: 0.68 + (index % 4) * 0.08,
          color: new Color(index % 3 === 0 ? "#758c7a" : "#526d5c"),
        };
      }),
    [path],
  );

  useLayoutEffect(() => {
    if (!stoneRef.current) return;
    const helper = new Object3D();
    stones.forEach((stone, index) => {
      helper.position.set(stone.position.x, 0.006 + (index % 2) * 0.004, stone.position.z);
      helper.rotation.set(-Math.PI / 2, 0, stone.rotation);
      helper.scale.set(stone.scale, stone.scale * 0.62, 1);
      helper.updateMatrix();
      stoneRef.current?.setMatrixAt(index, helper.matrix);
      stoneRef.current?.setColorAt(index, stone.color);
    });
    stoneRef.current.instanceMatrix.needsUpdate = true;
    if (stoneRef.current.instanceColor) stoneRef.current.instanceColor.needsUpdate = true;
  }, [stones]);

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[1.1, -0.08, -0.8]} scale={[1.08, 0.76, 1]}>
        <circleGeometry args={[18, 128]} />
        <meshStandardMaterial color="#091711" roughness={0.98} metalness={0.01} side={DoubleSide} />
      </mesh>

      {bedPatches.map((patch) => (
        <mesh
          key={`${patch.position[0]}-${patch.position[1]}`}
          position={[patch.position[0], -0.045, patch.position[1]]}
          rotation-x={-Math.PI / 2}
          scale={[patch.scale[0], patch.scale[1], 1]}
        >
          <circleGeometry args={[1, 72]} />
          <meshStandardMaterial
            color={patch.color}
            roughness={0.94}
            transparent
            opacity={selected ? 0.72 : 0.9}
            side={DoubleSide}
          />
        </mesh>
      ))}

      <instancedMesh ref={grassRef} args={[undefined, undefined, grasses.length]} frustumCulled={false}>
        <coneGeometry args={[0.018, 0.28, 5]} />
        <meshStandardMaterial roughness={0.88} vertexColors={false} />
      </instancedMesh>

      <instancedMesh ref={stoneRef} args={[undefined, undefined, stones.length]} frustumCulled={false}>
        <circleGeometry args={[0.46, 9]} />
        <meshStandardMaterial color="#77858d" roughness={0.86} metalness={0.02} vertexColors={false} />
      </instancedMesh>

      <group position={[8.4, 6.3, -24]}>
        <mesh>
          <sphereGeometry args={[1.34, 48, 32]} />
          <meshBasicMaterial color="#fff0c4" toneMapped={false} fog={false} />
        </mesh>
        <mesh position={[-0.38, 0.28, 1.29]}>
          <circleGeometry args={[0.2, 24]} />
          <meshBasicMaterial color="#c9b782" transparent opacity={0.3} toneMapped={false} fog={false} />
        </mesh>
        <mesh position={[0.34, -0.2, 1.29]}>
          <circleGeometry args={[0.27, 24]} />
          <meshBasicMaterial color="#d4c38d" transparent opacity={0.26} toneMapped={false} fog={false} />
        </mesh>
        <mesh position={[0.25, 0.42, 1.31]}>
          <circleGeometry args={[0.11, 20]} />
          <meshBasicMaterial color="#bba876" transparent opacity={0.24} toneMapped={false} fog={false} />
        </mesh>
      </group>
      <mesh position={[-9, -4.5, -25]} scale={[14, 6.2, 7]}>
        <sphereGeometry args={[1, 48, 24]} />
        <meshStandardMaterial color="#0b1d18" roughness={1} />
      </mesh>
      <mesh position={[8, -4, -27]} scale={[17, 6.8, 7]}>
        <sphereGeometry args={[1, 48, 24]} />
        <meshStandardMaterial color="#0d211b" roughness={1} />
      </mesh>
    </group>
  );
}
