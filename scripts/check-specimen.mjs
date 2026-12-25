import assert from 'node:assert/strict';
import { Color, PerspectiveCamera, Vector3 } from 'three';
import { OrbitControls } from 'three-stdlib';
import { createServer } from 'vite';

const positionKey = point => point.toArray().map(value => Math.round(value * 1e6)).join(',');

// Recover separate meshes after merging. Coincident seam/cap vertices must join
// as well as triangle indices, because ConeGeometry splits their normals/UVs.
function coloredComponents(surface, target) {
  const positions = surface.getAttribute('position'), colors = surface.getAttribute('color');
  const parent = new Map(), coincident = new Map();
  const find = id => { let root = id; while (parent.get(root) !== root) root = parent.get(root); while (id !== root) { const next = parent.get(id); parent.set(id, root); id = next; } return root; };
  const join = (a, b) => parent.set(find(a), find(b));
  for (let i = 0; i < positions.count; i++) {
    if (Math.abs(colors.getX(i) - target[0]) > 1e-6 || Math.abs(colors.getY(i) - target[1]) > 1e-6 || Math.abs(colors.getZ(i) - target[2]) > 1e-6) continue;
    parent.set(i, i);
    const key = positionKey(new Vector3().fromBufferAttribute(positions, i));
    if (coincident.has(key)) join(i, coincident.get(key)); else coincident.set(key, i);
  }
  const indices = surface.getIndex();
  for (let i = 0; i < indices.count; i += 3) {
    const a = indices.getX(i), b = indices.getX(i + 1), c = indices.getX(i + 2);
    if (parent.has(a) && parent.has(b) && parent.has(c)) { join(a, b); join(a, c); }
  }
  const groups = new Map();
  for (const i of parent.keys()) { const root = find(i); if (!groups.has(root)) groups.set(root, []); groups.get(root).push(i); }
  return [...groups.values()];
}

function uniqueVertices(surface, indices) {
  const positions = surface.getAttribute('position'), normals = surface.getAttribute('normal'), groups = new Map();
  for (const i of indices) {
    const point = new Vector3().fromBufferAttribute(positions, i), normal = new Vector3().fromBufferAttribute(normals, i);
    assert.ok([...point.toArray(), ...normal.toArray()].every(Number.isFinite), 'Thorn/stem vertices and normals must be finite');
    const key = positionKey(point);
    if (!groups.has(key)) groups.set(key, { point, normals: [] });
    groups.get(key).normals.push(normal);
  }
  return [...groups.values()];
}

function checkThorns(surface, label) {
  const brown = new Color('#8c7f77').toArray();
  const thorns = coloredComponents(surface, brown);
  assert.ok(thorns.length >= 4 && thorns.length <= 7, `${label}: expected separate thorn cones`);
  const colors = surface.getAttribute('color');
  const stem = coloredComponents(surface, [colors.getX(0), colors.getY(0), colors.getZ(0)]).find(indices => indices.includes(0));
  const stemPoints = uniqueVertices(surface, stem).map(vertex => vertex.point);
  const bottomY = Math.min(...stemPoints.map(point => point.y)), topY = Math.max(...stemPoints.map(point => point.y));
  const ring = y => stemPoints.filter(point => Math.abs(point.y - y) < 1e-6 && Math.hypot(point.x, point.z) > 1e-6).sort((a, b) => Math.atan2(a.z, a.x) - Math.atan2(b.z, b.x));
  const bottom = ring(bottomY), top = ring(topY);
  assert.ok(bottom.length >= 3 && bottom.length === top.length, `${label}: recover tapered stem facets`);
  // Signed distance to the actual polygon edges, interpolated at each vertex's
  // height. A circular-radius check alone would miss gaps at the stem's facets.
  const stemClearance = point => {
    const t = (point.y - bottomY) / (topY - bottomY);
    if (t < 0 || t > 1) return -Infinity;
    const crossSection = bottom.map((vertex, index) => vertex.clone().lerp(top[index], t));
    return Math.min(...crossSection.map((a, index) => {
      const b = crossSection[(index + 1) % crossSection.length];
      return ((b.x - a.x) * (point.z - a.z) - (b.z - a.z) * (point.x - a.x)) / Math.hypot(b.x - a.x, b.z - a.z);
    }));
  };
  for (const [index, indices] of thorns.entries()) {
    const vertices = uniqueVertices(surface, indices);
    // The closed cap has repeated center vertices with a common normal; the
    // repeated apex instead has a different normal for each side of the cone.
    const centers = vertices.filter(vertex => vertex.normals.length >= 3 && vertex.normals.every(normal => normal.distanceTo(vertex.normals[0]) < 1e-6));
    assert.equal(centers.length, 1, `${label} thorn ${index}: recover one broad base center`);
    const base = centers[0].point;
    const tip = vertices.reduce((farthest, vertex) => vertex.point.distanceToSquared(base) > farthest.distanceToSquared(base) ? vertex.point : farthest, base);
    const direction = tip.clone().sub(base).normalize(), radial = new Vector3(base.x, 0, base.z).normalize();
    const horizontal = new Vector3(direction.x, 0, direction.z).normalize();
    assert.ok(horizontal.dot(radial) > .99, `${label} thorn ${index}: tip must point radially outward`);
    assert.ok(direction.y > 0 && direction.y < .75, `${label} thorn ${index}: tip must rise gently from the stem`);
    for (const vertex of vertices) {
      if (vertex.point === tip) continue;
      assert.ok(stemClearance(vertex.point) > 1e-6, `${label} thorn ${index}: entire broad base must embed inside the tapered stem`);
      assert.ok(Math.abs(vertex.point.clone().sub(base).dot(direction)) < 2e-6, `${label} thorn ${index}: base cap must be perpendicular to its cone axis`);
    }
    assert.ok(stemClearance(tip) < -1e-3, `${label} thorn ${index}: tip must protrude beyond the stem`);
  }
  return thorns.length;
}

const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
try {
  const { films } = await server.ssrLoadModule('/src/data/films.ts');
  const { flowerForFilm } = await server.ssrLoadModule('/src/lib/flowerMapping.ts');
  const { genreFamilies } = await server.ssrLoadModule('/src/lib/mappings.ts');
  const { buildFlowerGeometry } = await server.ssrLoadModule('/src/components/plants/flowerGeometry.ts');
  const { specimenCameraPose, specimenHeadExtent, moveSpecimenCamera, cameraKeyCommands } = await server.ssrLoadModule('/src/components/lab/specimenCamera.ts');
  assert.equal(specimenCameraPose(1, 1, 'flower', 0, 400), null);
  assert.equal(specimenCameraPose(1, 1, 'flower', 400, 0), null);
  assert.equal(specimenCameraPose(1, 1, 'flower', NaN, 400), null);

  const examples = [...films];
  const seen = new Set();
  for (const [genre, family] of Object.entries(genreFamilies)) {
    if (seen.has(family)) continue;
    seen.add(family);
    for (const runtimeMinutes of [40, 480]) for (const personalRating of [1, 10]) examples.push({ ...films[0], primaryGenre: genre, runtimeMinutes, personalRating, imdbVotes: 2_000_000, personalImpact: 10 });
  }
  const point = new Vector3();
  let fits = 0, thornFilms = 0, thorns = 0;
  for (const film of examples) {
    const traits = flowerForFilm(film), geometry = buildFlowerGeometry(traits);
    try {
      if (traits.family === 'thorn') { thorns += checkThorns(geometry.surface, film.id); thornFilms++; }
      geometry.surface.computeBoundingBox();
      const whole = geometry.surface.boundingBox;
      const positions = geometry.surface.getAttribute('position'), response = geometry.surface.getAttribute('surfaceResponse');
      for (const view of ['flower', 'detail', 'roots']) for (const aspect of [.35, .65, 1, 1.6]) {
        const pose = specimenCameraPose(traits.stemHeight, specimenHeadExtent(traits), view, aspect * 500, 500);
        const camera = new PerspectiveCamera(36, aspect, .1, 1000);
        camera.position.copy(pose.position); camera.lookAt(pose.target); camera.updateMatrixWorld();
        assert.ok(pose.maxDistance > pose.position.distanceTo(pose.target), 'OrbitControls must not clamp away the fitted distance');
        const check = (x, y, z) => {
          point.set(x, y, z).project(camera);
          assert.ok(Math.abs(point.x) < 1 && Math.abs(point.y) < 1 && point.z < 1 && point.z > -1, `${film.id} / ${view} / ${aspect}: point cropped ${point.toArray()}`);
        };
        for (let i = 0; i < positions.count; i++) {
          if (view === 'detail' && response.getY(i) <= .1) continue;
          check(positions.getX(i), positions.getY(i), positions.getZ(i));
        }
        if (view === 'roots') {
          // Test the entire moving emitter envelope, not just one deterministic frame.
          for (let i = 0; i < 64; i++) {
            const a = i / 64 * Math.PI * 2;
            const upper = .9 * Math.max(.75, traits.headScale);
            const lower = 1.08 * Math.max(1.05, traits.rootRadius * .92);
            for (const y of [whole.max.y + .05, whole.max.y + .69]) check(Math.cos(a) * upper, y, Math.sin(a) * upper);
            for (const y of [.07, traits.stemHeight + .52]) check(Math.cos(a) * lower, y, Math.sin(a) * lower);
            check(Math.cos(a) * traits.rootRadius, .012, Math.sin(a) * traits.rootRadius);
          }
        }
        fits++;
      }
    } finally { geometry.surface.dispose(); geometry.veins.dispose(); }
  }

  const camera = new PerspectiveCamera(36, 1, .1, 100);
  const pose = specimenCameraPose(1.5, 1, 'flower', 500, 500);
  camera.position.copy(pose.position);
  const controls = new OrbitControls(camera);
  controls.target.copy(pose.target); controls.minDistance = 1.1; controls.maxDistance = pose.maxDistance;
  controls.minPolarAngle = .05; controls.maxPolarAngle = Math.PI * .49; controls.update(); controls.saveState();
  const initialAngle = controls.getAzimuthalAngle(), initialDistance = controls.getDistance();
  moveSpecimenCamera(controls, cameraKeyCommands.ArrowLeft);
  assert.ok(controls.getAzimuthalAngle() < initialAngle);
  moveSpecimenCamera(controls, cameraKeyCommands['+']); assert.ok(controls.getDistance() < initialDistance);
  for (let i = 0; i < 80; i++) moveSpecimenCamera(controls, 'in');
  assert.ok(Math.abs(controls.getDistance() - controls.minDistance) < 1e-8);
  for (let i = 0; i < 80; i++) { moveSpecimenCamera(controls, 'out'); moveSpecimenCamera(controls, 'up'); }
  assert.ok(controls.getDistance() <= controls.maxDistance + 1e-8);
  assert.ok(controls.getPolarAngle() >= .05 - 1e-8);
  moveSpecimenCamera(controls, cameraKeyCommands.Home);
  assert.ok(camera.position.distanceTo(pose.position) < 1e-8, 'Home restores the fitted camera');
  controls.dispose();
  console.log(`PASS: ${examples.length} specimens / ${fits} camera fits, all three views, moving root/cloud envelopes, narrow viewports, zero-size guards and bounded keyboard orbit/zoom/reset.`);
  assert.ok(thornFilms > 0 && thorns > 0, 'Archive must exercise thorn attachment');
  console.log(`PASS: ${thorns} actual merged thorn cones across ${thornFilms} archive/extreme specimens: finite vertices, fully embedded bases inside tapered stem facets, outward/upward axes and protruding tips.`);
} finally { await server.close(); }
