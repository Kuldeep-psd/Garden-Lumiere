import { Instance, Instances, Line, Sparkles } from "@react-three/drei";
import { type ThreeEvent, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  SphereGeometry,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { PlantPlacement, PlantVisuals } from "../../lib/mappings";
import { seededRandom } from "../../lib/random";
import type { Film } from "../../types/film";

type FilmPlantProps = {
  film: Film;
  placement: PlantPlacement;
  visuals: PlantVisuals;
  selected: boolean;
  detail: number;
  animate?: boolean;
  onSelect: (film: Film) => void;
};

type PetalRingProps = {
  count: number;
  radius: number;
  length: number;
  width: number;
  lift: number;
  tilt: number;
  curve: number;
  color: Color;
  glow: Color;
  roughness?: number;
  offset?: number;
  irregularity?: number;
};

function makePetalGeometry(length: number, width: number, curve: number, twist = 0) {
  const geometry = new BufferGeometry();
  const lengthSegments = 11;
  const widthSegments = 5;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let row = 0; row <= lengthSegments; row += 1) {
    const u = row / lengthSegments;
    const silhouette = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.92)), 0.66);
    const taper = width * silhouette;
    for (let column = 0; column <= widthSegments; column += 1) {
      const v = (column / widthSegments) * 2 - 1;
      const edgeCurl = Math.pow(Math.abs(v), 1.7) * curve * 0.2;
      positions.push(
        u * length,
        Math.sin(Math.PI * u) * curve + u * u * curve * 0.36 - edgeCurl + v * twist * Math.sin(Math.PI * u),
        v * taper,
      );
    }
  }

  for (let row = 0; row < lengthSegments; row += 1) {
    for (let column = 0; column < widthSegments; column += 1) {
      const a = row * (widthSegments + 1) + column;
      const b = a + widthSegments + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }

  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function makeFlowerCoreGeometry(compact: boolean) {
  const count = compact ? 5 : 8;
  const radius = compact ? 0.055 : 0.1;
  const coreRadius = compact ? 0.085 : 0.125;
  const filamentHeight = compact ? 0.11 : 0.16;
  const pieces: BufferGeometry[] = [];

  const center = new SphereGeometry(coreRadius, 16, 10);
  center.scale(1, 0.48, 1);
  pieces.push(center);

  for (let index = 0; index < count; index += 1) {
    const angle = (index / count) * Math.PI * 2;
    const stagger = (index % 2) * 0.018;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const filament = new CylinderGeometry(0.005, 0.007, filamentHeight, 5);
    filament.translate(x, filamentHeight * 0.5 + stagger, z);
    pieces.push(filament);

    const tip = new SphereGeometry(compact ? 0.018 : 0.024, 7, 5);
    tip.translate(x, filamentHeight + stagger, z);
    pieces.push(tip);
  }

  const geometry = mergeGeometries(pieces, false);
  pieces.forEach((piece) => piece.dispose());
  if (!geometry) throw new Error("Unable to create flower core geometry");
  return geometry;
}

const flowerCoreGeometry = makeFlowerCoreGeometry(false);
const compactFlowerCoreGeometry = makeFlowerCoreGeometry(true);

export function LegacyFilmPlant({ film, placement, visuals, selected, detail, onSelect, animate = true }: FilmPlantProps) {
  const ref = useRef<Group>(null);
  const petalCount = Math.max(5, Math.round(visuals.petalCount * (0.78 + detail * 0.3)));
  const branchCount = Math.max(1, Math.round(visuals.branchCount * (0.72 + detail * 0.32)));
  const leafCount = Math.max(4, Math.round(visuals.leafDensity * 10 * (0.72 + detail * 0.3)));
  const bloomY = visuals.height;
  const stemColor = useMemo(() => new Color("#15281f").lerp(visuals.foliage, 0.82), [visuals.foliage]);

  const rootLines = useMemo(() => {
    const lines: Vector3[][] = [];
    const rootRand = seededRandom(`${film.id}-roots`);
    for (let index = 0; index < visuals.rootBranches; index += 1) {
      const angle = (index / visuals.rootBranches) * Math.PI * 2 + rootRand() * 0.48;
      const length = visuals.rootLength * (0.5 + rootRand() * 0.55);
      lines.push([
        new Vector3(0, 0.018, 0),
        new Vector3(Math.cos(angle) * length * 0.36, 0.012, Math.sin(angle) * length * 0.28),
        new Vector3(Math.cos(angle) * length, 0.008, Math.sin(angle) * length * 0.72),
      ]);
    }
    return lines;
  }, [film.id, visuals.rootBranches, visuals.rootLength]);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    if (!animate) return;
    const time = clock.elapsedTime * visuals.motion + placement.rotation;
    ref.current.rotation.x = Math.cos(time * 0.82) * 0.008;
    ref.current.rotation.y = placement.rotation + Math.sin(time * 0.54) * 0.018;
    ref.current.rotation.z = Math.sin(time) * 0.014;
  });

  const handleSelect = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    onSelect(film);
  };

  return (
    <group
      position={placement.position}
      scale={visuals.scale}
      onPointerDown={handleSelect}
      onPointerEnter={(event) => {
        event.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerLeave={() => {
        document.body.style.cursor = "default";
      }}
    >
      <group ref={ref}>
        <mesh position={[0, bloomY / 2, 0]}>
          <cylinderGeometry args={[0.012 + visuals.polish * 0.006, 0.028, bloomY, 7, 5]} />
          <meshStandardMaterial color={stemColor} roughness={0.76} metalness={0} />
        </mesh>

        <StemLeaves count={leafCount} height={bloomY} color={visuals.foliage} accent={visuals.accent} />
        <FlowerFamily visuals={visuals} height={bloomY} petalCount={petalCount} branchCount={branchCount} detail={detail} />

        {selected && (
          <>
            <mesh position={[0, 0.026, 0]} rotation-x={-Math.PI / 2}>
              <ringGeometry args={[0.48, 0.54, 72]} />
              <meshBasicMaterial color={visuals.accent} transparent opacity={0.62} blending={AdditiveBlending} depthWrite={false} />
            </mesh>
            {rootLines.map((points, index) => (
              <Line key={index} points={points} color={visuals.accent} lineWidth={1.2} transparent opacity={0.22 + visuals.residue * 0.42} />
            ))}
            <Sparkles
              count={Math.round(26 + visuals.residue * 48)}
              scale={[visuals.rootSpread * 1.3, 1.4, visuals.rootSpread]}
              position={[0, 0.46, 0]}
              size={1.15}
              speed={0.08 + visuals.residue * 0.18}
              color={visuals.accent}
              opacity={0.48}
            />
            <Sparkles
              count={Math.round(20 + visuals.residue * 18)}
              scale={[1.2, 1.1, 1.2]}
              position={[0, bloomY + 0.08, 0]}
              size={1.4}
              speed={0.12}
              color={visuals.center}
              opacity={0.74}
            />
          </>
        )}
      </group>
    </group>
  );
}

function StemLeaves({ count, height, color, accent }: { count: number; height: number; color: Color; accent: Color }) {
  const geometry = useMemo(() => makePetalGeometry(0.34, 0.105, 0.055, 0.015), []);
  return (
    <Instances geometry={geometry} limit={count} range={count} frames={1}>
      <meshStandardMaterial color={color} emissive={accent} emissiveIntensity={0.035} roughness={0.68} side={DoubleSide} />
      {Array.from({ length: count }).map((_, index) => {
        const angle = index * 2.399;
        const y = height * (0.14 + (index / Math.max(1, count - 1)) * 0.58);
        const side = index % 2 === 0 ? 1 : -1;
        return (
          <Instance
            key={index}
            position={[0, y, 0]}
            rotation={[0, angle, 0.34 + side * 0.18]}
            scale={[0.82 + (index % 3) * 0.1, 1, 1]}
          />
        );
      })}
    </Instances>
  );
}

function FlowerFamily({
  visuals,
  height,
  petalCount,
  branchCount,
  detail,
}: {
  visuals: PlantVisuals;
  height: number;
  petalCount: number;
  branchCount: number;
  detail: number;
}) {
  if (visuals.family === "orchid") return <OrchidFlower visuals={visuals} height={height} />;
  if (visuals.family === "bell") return <BellFlower visuals={visuals} height={height} petalCount={petalCount} />;
  if (visuals.family === "lotus") return <LotusFlower visuals={visuals} height={height} petalCount={petalCount} />;
  if (visuals.family === "star") return <StarFlower visuals={visuals} height={height} petalCount={petalCount} />;
  if (visuals.family === "iris") return <IrisFlower visuals={visuals} height={height} />;
  if (visuals.family === "thorn") return <ThornFlower visuals={visuals} height={height} petalCount={petalCount} branchCount={branchCount} />;
  if (visuals.family === "wild") return <WildFlower visuals={visuals} height={height} branchCount={branchCount} detail={detail} />;
  return <BloomFlower visuals={visuals} height={height} petalCount={petalCount} />;
}

function PetalRing({
  count,
  radius,
  length,
  width,
  lift,
  tilt,
  curve,
  color,
  glow,
  roughness = 0.36,
  offset = 0,
  irregularity = 0.025,
}: PetalRingProps) {
  const geometry = useMemo(() => makePetalGeometry(length, width, curve, width * 0.08), [curve, length, width]);
  return (
    <Instances geometry={geometry} limit={count} range={count} frames={1}>
      <meshStandardMaterial
        color={color}
        emissive={glow}
        emissiveIntensity={0.2}
        roughness={roughness}
        metalness={0}
        side={DoubleSide}
      />
      {Array.from({ length: count }).map((_, index) => {
        const angle = (index / count) * Math.PI * 2 + offset;
        const variation = Math.sin(index * 6.17) * irregularity;
        return (
          <Instance
            key={index}
            position={[Math.cos(angle) * radius, lift + Math.sin(index * 1.7) * irregularity * 0.28, Math.sin(angle) * radius]}
            rotation={[0, -angle, tilt + variation]}
            scale={[1 + variation, 1, 1 - variation * 0.6]}
          />
        );
      })}
    </Instances>
  );
}

function BloomFlower({ visuals, height, petalCount }: { visuals: PlantVisuals; height: number; petalCount: number }) {
  return (
    <group position={[0, height, 0]}>
      <Sepals visuals={visuals} />
      <PetalRing count={petalCount} radius={0.1} length={visuals.petalLength} width={visuals.petalWidth} lift={0} tilt={0.12 + visuals.openness * 0.12} curve={0.08} color={visuals.accent} glow={visuals.accent} roughness={visuals.roughness * 0.35 + 0.24} />
      <PetalRing count={Math.max(5, Math.round(petalCount * 0.72))} radius={0.07} length={visuals.petalLength * 0.74} width={visuals.petalWidth * 0.9} lift={0.075} tilt={0.34} curve={0.11} color={visuals.secondary} glow={visuals.accent} offset={Math.PI / petalCount} />
      <FlowerCore visuals={visuals} />
    </group>
  );
}

function OrchidFlower({ visuals, height }: { visuals: PlantVisuals; height: number }) {
  const lip = useMemo(() => makePetalGeometry(visuals.petalLength * 1.38, visuals.petalWidth * 1.52, 0.16, 0.055), [visuals]);
  return (
    <group position={[0, height, 0]}>
      <Sepals visuals={visuals} />
      <PetalRing count={5} radius={0.08} length={visuals.petalLength * 1.1} width={visuals.petalWidth * 1.28} lift={0} tilt={0.24} curve={0.12} color={visuals.accent} glow={visuals.accent} irregularity={0.04} />
      <group rotation-y={Math.PI * 0.52} position={[0, 0.05, 0]}>
        <mesh geometry={lip} rotation-z={-0.18}>
          <meshStandardMaterial color={visuals.secondary} emissive={visuals.accent} emissiveIntensity={0.18} roughness={0.38} side={DoubleSide} />
        </mesh>
      </group>
      <FlowerCore visuals={visuals} compact />
    </group>
  );
}

function BellFlower({ visuals, height, petalCount }: { visuals: PlantVisuals; height: number; petalCount: number }) {
  return (
    <group position={[0, height, 0]}>
      <Sepals visuals={visuals} />
      <PetalRing count={Math.max(6, Math.round(petalCount * 0.72))} radius={0.045} length={visuals.petalLength * 0.88} width={visuals.petalWidth * 1.15} lift={0} tilt={0.58} curve={0.18} color={visuals.secondary} glow={visuals.accent} />
      <PetalRing count={5} radius={0.035} length={visuals.petalLength * 0.56} width={visuals.petalWidth * 0.72} lift={0.13} tilt={0.84} curve={0.12} color={visuals.accent} glow={visuals.center} offset={0.28} />
      <FlowerCore visuals={visuals} compact />
    </group>
  );
}

function LotusFlower({ visuals, height, petalCount }: { visuals: PlantVisuals; height: number; petalCount: number }) {
  return (
    <group position={[0, height, 0]}>
      <Sepals visuals={visuals} />
      <PetalRing count={petalCount} radius={0.13} length={visuals.petalLength * 1.02} width={visuals.petalWidth * 1.22} lift={-0.03} tilt={0.28} curve={0.11} color={visuals.secondary} glow={visuals.accent} />
      <PetalRing count={Math.max(7, Math.round(petalCount * 0.72))} radius={0.075} length={visuals.petalLength * 0.78} width={visuals.petalWidth} lift={0.09} tilt={0.58} curve={0.14} color={visuals.accent} glow={visuals.center} offset={0.24} />
      <FlowerCore visuals={visuals} compact />
    </group>
  );
}

function StarFlower({ visuals, height, petalCount }: { visuals: PlantVisuals; height: number; petalCount: number }) {
  return (
    <group position={[0, height, 0]}>
      <Sepals visuals={visuals} />
      <PetalRing count={Math.max(7, petalCount)} radius={0.08} length={visuals.petalLength * 1.2} width={visuals.petalWidth * 0.58} lift={0} tilt={0.08} curve={0.055} color={visuals.accent} glow={visuals.accent} />
      <PetalRing count={Math.max(6, Math.round(petalCount * 0.64))} radius={0.045} length={visuals.petalLength * 0.66} width={visuals.petalWidth * 0.5} lift={0.06} tilt={0.32} curve={0.08} color={visuals.secondary} glow={visuals.center} offset={0.22} />
      <FlowerCore visuals={visuals} />
    </group>
  );
}

function IrisFlower({ visuals, height }: { visuals: PlantVisuals; height: number }) {
  return (
    <group position={[0, height, 0]}>
      <Sepals visuals={visuals} />
      <PetalRing count={3} radius={0.08} length={visuals.petalLength * 1.24} width={visuals.petalWidth * 1.36} lift={0} tilt={-0.04} curve={0.13} color={visuals.secondary} glow={visuals.accent} irregularity={0.045} />
      <PetalRing count={3} radius={0.035} length={visuals.petalLength * 0.88} width={visuals.petalWidth * 0.92} lift={0.13} tilt={0.82} curve={0.16} color={visuals.accent} glow={visuals.center} offset={Math.PI / 3} />
      <FlowerCore visuals={visuals} compact />
    </group>
  );
}

function ThornFlower({ visuals, height, petalCount, branchCount }: { visuals: PlantVisuals; height: number; petalCount: number; branchCount: number }) {
  return (
    <group>
      <Instances limit={branchCount + 2} range={branchCount + 2} frames={1}>
        <coneGeometry args={[0.014 + visuals.thorniness * 0.014, 0.12 + visuals.thorniness * 0.2, 5]} />
        <meshStandardMaterial color={visuals.secondary} emissive={visuals.accent} emissiveIntensity={0.04} roughness={0.76} />
        {Array.from({ length: branchCount + 2 }).map((_, index) => {
          const angle = (index / (branchCount + 2)) * Math.PI * 2;
          const y = height * (0.18 + ((index + 1) / (branchCount + 3)) * 0.62);
          return (
            <Instance
              key={index}
              position={[Math.cos(angle) * 0.035, y, Math.sin(angle) * 0.035]}
              rotation={[Math.PI / 2.5, angle, -0.72]}
            />
          );
        })}
      </Instances>
      <group position={[0, height, 0]}>
        <Sepals visuals={visuals} />
        <PetalRing count={Math.max(7, petalCount)} radius={0.09} length={visuals.petalLength * 0.84} width={visuals.petalWidth * 0.92} lift={0} tilt={0.18} curve={0.12} color={visuals.secondary} glow={visuals.accent} />
        <PetalRing count={Math.max(6, Math.round(petalCount * 0.74))} radius={0.055} length={visuals.petalLength * 0.62} width={visuals.petalWidth * 0.78} lift={0.08} tilt={0.46} curve={0.15} color={visuals.accent} glow={visuals.center} offset={0.2} />
        <FlowerCore visuals={visuals} compact />
      </group>
    </group>
  );
}

function WildFlower({ visuals, height, branchCount, detail }: { visuals: PlantVisuals; height: number; branchCount: number; detail: number }) {
  const blooms = Math.max(3, Math.round(branchCount * (0.72 + detail * 0.28) + 1));
  const bloomPositions = useMemo(
    () =>
      Array.from({ length: blooms }, (_, index) => {
        const angle = index * 2.08;
        const y = height * (0.54 + (index % 4) * 0.075);
        const radius = 0.2 + (index % 4) * 0.1;
        return new Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      }),
    [blooms, height],
  );
  const branchGeometry = useMemo(() => {
    const positions: number[] = [];
    const startY = height * 0.28;
    bloomPositions.forEach((end) => positions.push(0, startY, 0, end.x, end.y, end.z));
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    return geometry;
  }, [bloomPositions, height]);
  return (
    <group>
      <lineSegments geometry={branchGeometry}>
        <lineBasicMaterial color={visuals.foliage} transparent opacity={0.9} />
      </lineSegments>
      {bloomPositions.map((end, index) => {
        return (
          <group key={index} position={end}>
            <PetalRing count={5 + (index % 2)} radius={0.035} length={visuals.petalLength * 0.52} width={visuals.petalWidth * 0.66} lift={0} tilt={0.2} curve={0.07} color={index % 2 ? visuals.accent : visuals.secondary} glow={visuals.accent} />
            <FlowerCore visuals={visuals} compact />
          </group>
        );
      })}
    </group>
  );
}

function Sepals({ visuals }: { visuals: PlantVisuals }) {
  return (
    <group position={[0, -0.035, 0]} rotation-x={Math.PI}>
      <PetalRing count={5} radius={0.025} length={visuals.petalLength * 0.48} width={visuals.petalWidth * 0.48} lift={0} tilt={0.36} curve={0.05} color={visuals.foliage} glow={visuals.foliage} offset={0.24} irregularity={0.018} />
    </group>
  );
}

function FlowerCore({ visuals, compact = false }: { visuals: PlantVisuals; compact?: boolean }) {
  const coreColor = visuals.awardHalo ? "#ffd45c" : visuals.center;
  const radiusScale = compact ? 1 : (0.09 + visuals.openness * 0.018) / 0.1;
  return (
    <group position={[0, compact ? 0.12 : 0.16, 0]}>
      <mesh
        geometry={compact ? compactFlowerCoreGeometry : flowerCoreGeometry}
        scale={[radiusScale, 1, radiusScale]}
        dispose={null}
      >
        <meshStandardMaterial
          color={coreColor}
          emissive={coreColor}
          emissiveIntensity={0.28 + visuals.glow * 0.1}
          roughness={0.38}
        />
      </mesh>
    </group>
  );
}
