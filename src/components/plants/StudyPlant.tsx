import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, Group, LineSegments, LineBasicMaterial, Vector3 } from "three";
import { Line } from "@react-three/drei";
import { seededRandom } from "../../lib/random";
import type { Film } from "../../types/film";
import type { FlowerTraits } from "../../lib/flowerMapping";
import { naturalVeinOpacity } from "../../lib/flowerForms";
import { buildFlowerGeometry } from "./flowerGeometry";
import { createFlowerMaterial } from "./flowerMaterial";

const flowerMaterial = createFlowerMaterial();

function StudyRoots({ film, traits }: { film: Film; traits: FlowerTraits }) {
  const roots = useMemo(() => Array.from({ length: traits.rootBranches }, (_, index) => {
    const rand = seededRandom(`${film.id}:study-v1:root:${index}`);
    const angle = index * 2.399963 + rand() * 0.14;
    const radius = traits.rootRadius * (0.76 + rand() * 0.24);
    const turn = (rand() - 0.5) * 0.5;
    return Array.from({ length: 18 }, (_, i) => { const t = i / 17, a = angle + Math.sin(t * Math.PI) * turn; return new Vector3(Math.cos(a) * radius * t, 0.012, Math.sin(a) * radius * t); });
  }), [film.id, traits.rootBranches, traits.rootRadius]);
  return <group>{roots.map((points, i) => <Line key={i} points={points} color={traits.palette.colors[0]} lineWidth={1.3} transparent opacity={traits.rootOpacity} />)}{roots.map((points, i) => <mesh key={`tip-${i}`} position={points[points.length - 1]}><sphereGeometry args={[0.014, 6, 4]} /><meshBasicMaterial color={traits.palette.colors[2]} transparent opacity={traits.rootOpacity * 1.1} /></mesh>)}</group>;
}

/** Golden pinpoints and soft halos: a crown cloud plus a wider stem/root afterimage. */
function ImpactParticles({ film, traits, canopyTop, reducedMotion }: { film: Film; traits: FlowerTraits; canopyTop: number; reducedMotion: boolean }) {
  const seeds = useMemo(() => Array.from({ length: traits.particleCount }, (_, i) => {
    const rand = seededRandom(`${film.id}:impact-particle:${i}`);
    const upper = i % 3 === 0;
    return { angle: rand() * Math.PI * 2, radius: Math.sqrt(rand()), height: rand(), phase: rand() * Math.PI * 2, upper, size: (upper ? 1.4 : 1.15) * (.8 + rand() * .4) };
  }), [film.id, traits.particleCount]);
  const geometry = useMemo(() => new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(new Float32Array(seeds.length * 3), 3))
    .setAttribute("twinkle", new Float32BufferAttribute(new Float32Array(seeds.length).fill(1), 1))
    .setAttribute("sparkleSize", new Float32BufferAttribute(seeds.map(seed => seed.size), 1)), [seeds]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(({ clock }) => {
    const time = reducedMotion ? 0 : clock.elapsedTime;
    const motionTime = time * 3;
    const positions = geometry.getAttribute("position");
    const twinkle = geometry.getAttribute("twinkle");
    seeds.forEach(({ angle, radius, height, phase, upper }, i) => {
      const drift = Math.sin(motionTime * .96 + phase) * .08;
      const reach = upper ? (.18 + radius * .72) * Math.max(.75, traits.headScale) : (.22 + radius * .86) * Math.max(1.05, traits.rootRadius * .92);
      const y = upper ? canopyTop + .1 + height * .54 : .12 + height * (traits.stemHeight + .35);
      positions.setXYZ(i, Math.cos(angle + drift) * reach, y + Math.sin(motionTime * 1.2 + phase) * .05, Math.sin(angle + drift) * reach);
      // Always present; independent phases gently brighten rather than blinking off.
      twinkle.setX(i, (.72 + .28 * (.5 + .5 * Math.sin(time * .55 + phase))) * (upper ? 1.15 : .85));
    });
    positions.needsUpdate = true;
    twinkle.needsUpdate = true;
  });
  return <points geometry={geometry} frustumCulled={false} raycast={() => null}>
    <pointsMaterial color="#f5d772" size={1} sizeAttenuation transparent opacity={traits.particleOpacity} depthWrite={false} blending={AdditiveBlending} toneMapped={false} fog={false} onBeforeCompile={shader => {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nattribute float twinkle;\nattribute float sparkleSize;\nvarying float vTwinkle;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvTwinkle = twinkle;")
        // Match the original Sparkles pixel sizing, independent of canvas height.
        .replace("gl_PointSize *= ( scale / - mvPosition.z );", "gl_PointSize *= ( 25.0 * sparkleSize / - mvPosition.z );");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vTwinkle;")
        // Original inverse-radius falloff: bright tiny core, gently disappearing halo.
        .replace("#include <color_fragment>", "#include <color_fragment>\nfloat sparkleRadius = max(length(gl_PointCoord - vec2(0.5)), 0.008);\nfloat sparkleGlow = max(0.0, 0.05 / sparkleRadius - 0.1);\ndiffuseColor.a = min(1.0, diffuseColor.a * vTwinkle * sparkleGlow);");
    }} />
  </points>;
}

export function StudyPlant({ film, traits, roots, emphasize, selected = false, animate = false }: { film: Film; traits: FlowerTraits; roots: boolean; emphasize: boolean; selected?: boolean; animate?: boolean }) {
  const canopy = useRef<Group>(null);
  const veins = useRef<LineSegments>(null);
  const headPosition = useMemo(() => new Vector3(), []);
  const veinMaterial = useMemo(() => new LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false }), []);
  useEffect(() => () => veinMaterial.dispose(), [veinMaterial]);
  const geometry = useMemo(() => {
    const result = buildFlowerGeometry(traits, emphasize);
    result.surface.computeBoundingBox();
    return result;
  }, [traits, emphasize]);
  const reducedMotion = useMemo(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  useEffect(() => () => { geometry.surface.dispose(); geometry.veins.dispose(); }, [geometry]);
  useFrame(({ clock, camera }, delta) => {
    if (!canopy.current) return;
    headPosition.set(0, traits.stemHeight + .1, 0);
    canopy.current.localToWorld(headPosition);
    const opacity = emphasize ? .8 : naturalVeinOpacity(camera.position.distanceTo(headPosition), selected);
    veinMaterial.opacity += (opacity - veinMaterial.opacity) * (reducedMotion ? 1 : 1 - Math.exp(-delta * 9));
    if (veins.current) veins.current.visible = veinMaterial.opacity > .001;
    if (!animate || reducedMotion) return;
    const time = clock.elapsedTime * .22 + traits.signature[0] * Math.PI;
    canopy.current.rotation.x = Math.cos(time * .82) * .008;
    canopy.current.rotation.z = Math.sin(time) * .014;
  });
  return <group>
    {roots && <StudyRoots film={film} traits={traits} />}
    <group ref={canopy}>
      <mesh geometry={geometry.surface} material={flowerMaterial} dispose={null} />
      <lineSegments ref={veins} geometry={geometry.veins} material={veinMaterial} dispose={null} raycast={() => null} />
      {(selected || roots) && <ImpactParticles film={film} traits={traits} canopyTop={geometry.surface.boundingBox!.max.y} reducedMotion={reducedMotion} />}
    </group>
  </group>;
}
