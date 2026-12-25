import { BufferGeometry, Color, CylinderGeometry, ConeGeometry, SphereGeometry, Euler, Float32BufferAttribute, Matrix4, Quaternion, Vector3 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { PetalEdge, StudyTraits, VeinPattern } from "../../lib/flowerStudies";

import { petalTilt, type RingSpec } from "../../lib/flowerForms";
import { setFlowerSurface } from "./flowerMaterial";

type PetalShape = { length: number; width: number; curve: number; tipDrop?: number; edge: PetalEdge; signature: number };

function petalPoint(u: number, v: number, shape: PetalShape) {
  const { length, width, curve, edge, signature } = shape;
  const exponent = edge === "tapered" ? 0.85 : edge === "angular" ? 0.78 : 0.64;
  const outline = Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, 0.94))), exponent);
  const scallop = edge === "scalloped" ? 1 + Math.sin(u * Math.PI * 7) * 0.045 : 1;
  const edgeLift = edge === "curled" ? Math.pow(Math.abs(v), 3) * Math.sin(u * Math.PI) * 0.065 : 0;
  const crease = edge === "angular" ? Math.abs(v) * 0.025 * Math.sin(u * Math.PI) : 0;
  return new Vector3(
    u * length,
    Math.sin(Math.PI * u) * curve + u * u * curve * 0.36 - Math.pow(Math.abs(v), 1.7) * curve * 0.2 + edgeLift + crease + signature * v * 0.018 * Math.sin(Math.PI * u) - (shape.tipDrop ?? 0) * Math.pow(u, 3),
    v * width * outline * scallop,
  );
}

function createPetal(shape: PetalShape, color: string, highlight: string, innerColor?: string) {
  const geometry = new BufferGeometry();
  const vertices: number[] = [], colors: number[] = [], uvs: number[] = [], indices: number[] = [];
  const base = new Color(color), tip = new Color(highlight), inner = innerColor ? new Color(innerColor) : base;
  const rows = 24, columns = 10;
  for (let row = 0; row <= rows; row++) {
    const u = row / rows;
    for (let column = 0; column <= columns; column++) {
      const v = column / columns * 2 - 1;
      vertices.push(...petalPoint(u, v, shape).toArray());
      const tint = base.clone().lerp(inner, Math.pow(1 - u, 2) * .85).lerp(tip, .008 + Math.pow(Math.abs(v), 2) * .02 + (1 - u) * .012);
      colors.push(tint.r, tint.g, tint.b);
      uvs.push(u, (v + 1) / 2);
      if (row < rows && column < columns) {
        const a = row * (columns + 1) + column, b = a + columns + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createVeins(shape: PetalShape, pattern: VeinPattern) {
  const points: number[] = [];
  const path = (coordinates: [number, number][]) => {
    for (let i = 0; i < coordinates.length - 1; i++) {
      const [u1, v1] = coordinates[i], [u2, v2] = coordinates[i + 1];
      for (let step = 0; step < 8; step++) {
        for (const t of [step / 8, (step + 1) / 8]) {
          const point = petalPoint(u1 + (u2 - u1) * t, v1 + (v2 - v1) * t, shape);
          point.y += 0.004;
          points.push(...point.toArray());
        }
      }
    }
  };
  if (pattern === "branching") {
    path([[0.08, 0], [0.92, 0]]);
    [0.24, 0.43, 0.62].forEach(u => [-1, 1].forEach(side => path([[u, 0], [u + 0.17, side * 0.7]])));
  } else if (pattern === "parallel") {
    [-0.56, -0.2, 0.2, 0.56].forEach(v => path([[0.12, v * 0.4], [0.4, v], [0.78, v], [0.94, v * 0.2]]));
  } else if (pattern === "panels") {
    path([[0.12, 0], [0.32, -0.24], [0.52, 0.24], [0.74, -0.24], [0.91, 0]]);
    [0.32, 0.58].forEach(u => path([[u, -0.65], [u - 0.06, 0], [u + 0.07, 0.65], [u + 0.26, 0.54]]));
  } else if (pattern === "arcs") {
    [0.25, 0.47, 0.7].forEach(u => path(Array.from({ length: 13 }, (_, i) => { const v = i / 6 - 1; return [u + 0.1 * (1 - v * v), v * 0.74]; })));
  } else if (pattern === "echo") {
    [-0.26, 0.26].forEach(v => path([[0.12, v], [0.3, v - 0.12], [0.56, v + 0.12], [0.82, v - 0.08], [0.92, 0]]));
  } else if (pattern === "braided") {
    [-1, 1].forEach(side => path(Array.from({ length: 20 }, (_, i) => { const u = 0.1 + i / 19 * 0.8; return [u, side * Math.sin(u * Math.PI * 4) * 0.24]; })));
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(points, 3));
  return geometry;
}

const transform = (position: number[], rotation = [0, 0, 0], scale = [1, 1, 1]) => new Matrix4().compose(new Vector3(...position), new Quaternion().setFromEuler(new Euler(...rotation)), new Vector3(...scale));
function paint(geometry: BufferGeometry, hex: string) {
  const color = new Color(hex), count = geometry.getAttribute("position").count;
  const values = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) color.toArray(values, i * 3);
  geometry.setAttribute("color", new Float32BufferAttribute(values, 3));
  return geometry;
}

/** Same approved surfaces, merged into one mesh and one vein draw per flower. */
export function buildFlowerGeometry(traits: StudyTraits, emphasize = false) {
  const parts: BufferGeometry[] = [], veinParts: BufferGeometry[] = [];
  const [main, secondary, highlight] = traits.palette.colors;
  // Aesthetic identity: muted fern, olive, woodland and sage foliage.
  const foliage = [
    ["#254D3D", "#3D7657", "#85A17B"],
    ["#3E5639", "#607B47", "#8E9F6A"],
    ["#28513E", "#367653", "#82A984"],
    ["#355A4B", "#4B7B68", "#94ACA0"],
  ][Math.min(3, Math.floor((traits.signature[18] + 1) * 2))];
  let petalCount = 0;
  const add = (geometry: BufferGeometry, color: string, matrix: Matrix4, surface: "stem" | "petal" | "pollen" = "stem") => parts.push(setFlowerSurface(paint(geometry, color), surface).applyMatrix4(matrix));
  const petal = (shape: PetalShape, color: string, tip: string, pattern: VeinPattern, matrix: Matrix4, foliage = false) => {
    parts.push(setFlowerSurface(createPetal(shape, color, tip, traits.family === "wild" && !foliage ? secondary : undefined), foliage ? "leaf" : "petal").applyMatrix4(matrix));
    if (pattern !== "plain") veinParts.push(paint(createVeins(shape, pattern), emphasize && !foliage ? "#fff3d4" : new Color(color).lerp(new Color(tip), .12).getStyle()).applyMatrix4(matrix));
    if (!foliage) petalCount++;
  };
  const ring = (spec: RingSpec, parent: Matrix4, compact = false) => {
    for (let i = 0; i < spec.count; i++) {
      const signature = traits.signature[(i + (spec.secondary ? 9 : 0)) % traits.signature.length];
      const angle = i / spec.count * Math.PI * 2 + (spec.offset ?? 0) + signature * .025;
      const tilt = petalTilt(spec, traits.opening, compact, signature);
      const matrix = parent.clone().multiply(transform([Math.cos(angle) * .075, spec.lift ?? 0, Math.sin(angle) * .075], [0, -angle, tilt]));
      petal({ length: spec.length * (1 + signature * .025), width: spec.width, curve: spec.curve ?? (compact ? .07 : .095), tipDrop: spec.tipDrop, edge: traits.edge, signature }, spec.secondary ? secondary : main, highlight, traits.pattern, matrix);
    }
  };
  const core = (parent: Matrix4, small: boolean) => {
    const radius = small ? .085 : .12;
    const coreHeight = Math.max(small ? .13 : .16, ...traits.form.rings.map(spec => (spec.lift ?? 0) + .07));
    // Join every crown to its flower, including single-ring orchids and wildflowers.
    add(new CylinderGeometry(radius * .7, .028, coreHeight + .02, 12), secondary, parent.clone().multiply(transform([0, (coreHeight - .02) / 2, 0])), "petal");
    add(new SphereGeometry(radius, 16, 10), highlight, parent.clone().multiply(transform([0, coreHeight, 0], [0, 0, 0], [1, .55, 1])), "pollen");
    const stamens = small ? 5 : 8;
    for (let i = 0; i < stamens; i++) {
      const angle = i / stamens * Math.PI * 2, r = small ? .055 : .085;
      const filament = (small ? .11 : .15) + i % 2 * .018;
      const x = Math.cos(angle) * r, z = Math.sin(angle) * r, base = coreHeight + .025;
      add(new CylinderGeometry(.005, .007, filament, 5), highlight, parent.clone().multiply(transform([x, base + filament / 2, z])), "pollen");
      add(new SphereGeometry(small ? .02 : .024, 7, 5), highlight, parent.clone().multiply(transform([x, base + filament, z])), "pollen");
    }
  };
  const sepals = (parent: Matrix4, compact = false) => {
    const length = compact ? .115 : Math.max(...traits.form.rings.map(spec => spec.length)) * .38;
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * 2 / 5 + .35;
      petal({ length, width: length * .24, curve: .02, edge: "tapered", signature: traits.signature[i] }, foliage[0], foliage[1], "plain", parent.clone().multiply(transform([0, -.035, 0], [0, angle, -.28])), true);
    }
  };
  const stemTop = traits.stemHeight;
  const stemWidth = .85 + (traits.signature[4] + 1) * .15;
  const stemTopRadius = .014 * stemWidth, stemBaseRadius = .025 * stemWidth;
  add(new CylinderGeometry(stemTopRadius, stemBaseRadius, stemTop, 9), foliage[0], transform([0, stemTop / 2, 0]));
  for (let i = 0; i < traits.form.leafCount; i++) {
    const length = traits.form.leafLength * (.82 + i % 3 * .09);
    petal({ length, width: length * .3, curve: .045, edge: "soft", signature: traits.signature[i] * .3 }, foliage[1], foliage[2], "branching", transform([0, traits.stemHeight * (.17 + i / (traits.form.leafCount - 1) * .56), 0], [0, i * 2.4, i % 2 ? .5 : .16]), true);
  }
  const thornCount = 4 + Math.floor((traits.signature[5] + 1) * 1.99);
  if (traits.family === "thorn") for (let i = 0; i < thornCount; i++) {
    const angle = i * 2.4;
    const height = stemTop * (.24 + i / (thornCount - 1) * .54);
    const stemRadius = stemBaseRadius + (stemTopRadius - stemBaseRadius) * height / stemTop;
    const length = .14 + (traits.signature[i] + 1) * .025;
    const base = new Vector3(Math.cos(angle) * stemRadius * .12, height, Math.sin(angle) * stemRadius * .12);
    const direction = new Vector3(Math.cos(angle), .28, Math.sin(angle)).normalize();
    // Anchor the broad base inside the tapered stem; +Y points toward the tip.
    const thorn = new ConeGeometry(Math.min(.016, stemRadius * .72), length, 7).translate(0, length / 2, 0);
    const matrix = new Matrix4().compose(base, new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction), new Vector3(1, 1, 1));
    add(thorn, "#8c7f77", matrix);
  }
  if (traits.family === "wild") {
    for (let i = 0; i < traits.form.heads; i++) {
      const angle = i * 2.4, radius = i === 0 ? 0 : traits.form.spread, end = new Vector3(Math.cos(angle) * radius, traits.stemHeight - (i === 0 ? 0 : .10 + i % 3 * .1), Math.sin(angle) * radius), start = new Vector3(0, traits.stemHeight * .58, 0);
      const direction = end.clone().sub(start);
      const matrix = new Matrix4().compose(start.clone().add(end).multiplyScalar(.5), new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.clone().normalize()), new Vector3(1, 1, 1));
      if (i > 0) add(new CylinderGeometry(.009, .015, direction.length(), 6), foliage[0], matrix);
      const head = transform(end.toArray(), [0, 0, (i === 0 ? 0 : .14)], Array(3).fill(traits.headScale));
      sepals(head, true); ring(traits.form.rings[0], head, true); core(head, true);
    }
  } else {
    const head = transform([0, traits.stemHeight, 0], [traits.form.headTilt, 0, 0], Array(3).fill(traits.headScale));
    sepals(head);
    traits.form.rings.forEach(spec => ring(spec, head));
    if (traits.family === "orchid") petal({ length: .74 * traits.form.lipScale, width: .32, curve: .12, edge: traits.edge, signature: traits.signature[0] }, secondary, highlight, traits.pattern, head.clone().multiply(transform([0, .08, 0], [0, -Math.PI * .5, -.15 + (1 - traits.opening) * .35])));
    core(head, ["bell", "orchid", "iris"].includes(traits.family));
  }
  const surface = mergeGeometries(parts)!;
  const veins = mergeGeometries(veinParts)!;
  parts.forEach(part => part.dispose()); veinParts.forEach(part => part.dispose());
  surface.computeBoundingSphere(); veins.computeBoundingSphere();
  return { surface, veins, petalCount, leafCount: traits.form.leafCount };
}
