import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  const { films } = await server.ssrLoadModule('/src/data/films.ts');
  const { flowerForFilm, flowerPalettes, sourcePatterns, edgeForGenres, headScaleForVotes } = await server.ssrLoadModule('/src/lib/flowerMapping.ts');
  const { genreFamilies } = await server.ssrLoadModule('/src/lib/mappings.ts');
  const { filmFields, outputNotes, specimenMeasures, formDetails } = await server.ssrLoadModule('/src/lib/mappingGuide.ts');
  const { buildFlowerGeometry } = await server.ssrLoadModule('/src/components/plants/flowerGeometry.ts');
  const { naturalVeinOpacity } = await server.ssrLoadModule('/src/lib/flowerForms.ts');
  const original = JSON.stringify(films);
  const familyCounts = {}, signatures = new Set(), paletteTriples = new Set();
  const checksum = array => createHash('sha256').update(Buffer.from(array.buffer, array.byteOffset, array.byteLength)).digest('hex');
  const changedKeys = (a, b) => Object.keys(a).filter(key => JSON.stringify(a[key]) !== JSON.stringify(b[key]));
  const isolated = (film, edit, allowed) => assert.ok(changedKeys(flowerForFilm(film), flowerForFilm({ ...film, ...edit })).every(key => allowed.includes(key)), `${film.id}: unrelated output changed`);
  let triangles = 0;
  assert.equal(films.length, 100);
  assert.equal(filmFields.length, 21);
  assert.equal(new Set(filmFields.map(field => field.key)).size, filmFields.length, 'Every input field must appear exactly once');
  assert.deepEqual(Object.keys(flowerPalettes).sort(), films.map(f => f.id).sort());
  const expectedFamilies = {
    Horror: 'thorn', Romance: 'orchid', Drama: 'bloom', 'Science Fiction': 'star', Animation: 'bell',
    Crime: 'iris', Thriller: 'iris', Mystery: 'iris', Comedy: 'bell', Fantasy: 'lotus', Documentary: 'wild',
    Docufiction: 'wild', Action: 'thorn', Biography: 'bloom', History: 'bloom', Western: 'wild',
  };
  const expectedPatterns = {
    'Original Screenplay': 'branching', Novel: 'parallel', Novella: 'parallel', Play: 'arcs', Manga: 'panels',
    'Graphic Novel': 'panels', Memoir: 'braided', Autobiography: 'braided', Biography: 'braided',
    'True Story': 'braided', Remake: 'echo', 'Short Film': 'echo', Documentary: 'braided', Other: 'plain',
  };
  assert.deepEqual(genreFamilies, expectedFamilies);
  assert.deepEqual(sourcePatterns, expectedPatterns);
  for (const film of films) {
    const traits = flowerForFilm(film);
    familyCounts[traits.family] = (familyCounts[traits.family] ?? 0) + 1;
    assert.equal(traits.family, genreFamilies[film.primaryGenre]);
    assert.deepEqual(traits, flowerForFilm(film), `${film.id}: non-deterministic`);
    assert.deepEqual(Object.keys(traits).sort(), Object.keys(outputNotes).sort());
    for (const key of Object.keys(film)) assert.ok(filmFields.some(field => field.key === key));
    assert.equal(traits.palette.method, 'manual-curation');
    assert.ok(traits.palette.name && traits.palette.note);
    traits.palette.colors.forEach(color => assert.match(color, /^#[\da-f]{6}$/i));
    paletteTriples.add(traits.palette.colors.join('/').toLowerCase());
    signatures.add(JSON.stringify(traits.signature));
    for (const value of Object.values(traits)) if (typeof value === 'number') assert.ok(Number.isFinite(value));
    for (const [sourceMaterial, pattern] of Object.entries(expectedPatterns)) {
      assert.equal(flowerForFilm({ ...film, sourceMaterial }).pattern, pattern, `${film.id}: wrong source motif`);
      isolated(film, { sourceMaterial }, ['pattern']);
    }
    for (const [primaryGenre, family] of Object.entries(expectedFamilies)) {
      assert.equal(flowerForFilm({ ...film, primaryGenre }).family, family, `${film.id}: wrong genre family`);
      isolated(film, { primaryGenre }, ['family', 'form']);
    }
    isolated(film, { personalRating: 1 }, ['opening']);
    isolated(film, { imdbVotes: 1000 }, ['headScale', 'popularitySupplied']);
    isolated(film, { runtimeMinutes: 480 }, ['stemHeight']);
    isolated(film, { personalImpact: 1 }, ['rootRadius', 'rootBranches', 'rootOpacity', 'particleCount', 'particleOpacity']);
    isolated(film, { secondaryGenres: ['Science Fiction'] }, ['edge', 'edgeReason']);
    isolated(film, { title: 'Changed title', country: ['New country'], keyAccolade: 'Award', internationalCoproduction: !film.internationalCoproduction, letterboxdRating: 1, imdbRating: 1, metacriticScore: 1, year: 2026, director: ['Changed'], originalLanguage: ['Changed'], imdbId: 'tt0000000', tmdbId: 1, posterUrl: '/changed.webp' }, []);
    const formRows = formDetails(traits.form);
    const rowFields = new Set(formRows.map(row => row.field));
    assert.equal(rowFields.size, formRows.length, `${film.id}: duplicate form detail`);
    for (const key of Object.keys(traits.form)) assert.ok(rowFields.has(key), `${film.id}: undocumented form ${key}`);
    traits.form.rings.forEach((ring, index) => {
      for (const key of Object.keys(ring)) {
        const row = formRows.find(row => row.field === `rings[${index}].${key}`);
        assert.ok(row, `${film.id}: undocumented ring ${key}`);
        assert.equal(row.value, String(ring[key]), `${film.id}: raw form precision lost`);
      }
      for (const key of ['count', 'length', 'width', 'restTilt', 'lift', 'offset', 'secondary', 'curve', 'tipDrop']) assert.ok(rowFields.has(`rings[${index}].${key}`), `${film.id}: omitted optional ring parameter ${key}`);
    });
    assert.ok(formRows.every(row => row.value && row.unit && row.meaning), `${film.id}: form detail missing its value or explanation`);
    const geometry = buildFlowerGeometry(traits);
    const measures = specimenMeasures(film, traits);
    assert.equal(geometry.petalCount, measures.petalCount, `${film.id}: petal count`);
    assert.equal(geometry.leafCount, measures.leaves);
    assert.equal(measures.stemHeight, traits.stemHeight);
    assert.equal(geometry.surface.groups.length, 0, 'Surface must be merged into one draw');
    assert.equal(geometry.veins.groups.length, 0, 'Veins must be merged into one draw');
    for (const name of ['position', 'normal', 'color', 'surfaceResponse']) assert.ok(geometry.surface.getAttribute(name).array.every(Number.isFinite), `${film.id}: non-finite ${name}`);
    const response = geometry.surface.getAttribute('surfaceResponse');
    assert.equal(response.itemSize, 2);
    assert.equal(response.count, geometry.surface.getAttribute('position').count, `${film.id}: anatomy missing its surface response`);
    const surfaces = new Map();
    for (let vertex = 0; vertex < response.count; vertex++) surfaces.set(response.getX(vertex), response.getY(vertex));
    const responses = [...surfaces].sort((a, b) => a[1] - b[1]);
    assert.equal(responses.length, 4, `${film.id}: petals, pollen, leaves and stems must retain separate surface responses`);
    const [stem, leaf, petal, pollen] = responses;
    assert.ok(pollen[1] > petal[1] && petal[1] > leaf[1] && leaf[1] > stem[1], 'Bright pollen and luminous petals must stand out against quiet foliage');
    assert.ok(stem[0] > leaf[0] && leaf[0] > petal[0] && leaf[0] > pollen[0], 'Foliage should stay matte against softer flower highlights');
    assert.equal(stem[1], 0, 'Stems should not emit light');
    assert.ok(geometry.veins.getAttribute('position').array.every(Number.isFinite));
    geometry.surface.computeBoundingBox();
    assert.ok(geometry.surface.boundingBox.max.y > traits.stemHeight, `${film.id}: missing bloom above stem`);
    assert.ok(geometry.surface.boundingBox.min.y >= -1e-6);
    triangles += geometry.surface.index.count / 3;
    geometry.surface.dispose(); geometry.veins.dispose();
  }
  assert.equal(paletteTriples.size, 100, 'Every film needs its own palette');
  assert.equal(signatures.size, 100, 'Every film needs its own stable signature');
  assert.deepEqual(familyCounts, { thorn: 21, bloom: 39, iris: 7, orchid: 11, lotus: 1, bell: 14, wild: 5, star: 2 });
  const representatives = Object.keys(familyCounts).map(family => films.find(film => flowerForFilm(film).family === family));
  for (const film of representatives) {
    const traits = flowerForFilm(film);
    const base = buildFlowerGeometry(traits);
    const basePosition = checksum(base.surface.getAttribute('position').array), baseColor = checksum(base.surface.getAttribute('color').array);
    const source = buildFlowerGeometry({ ...traits, pattern: traits.pattern === 'panels' ? 'branching' : 'panels' });
    assert.equal(checksum(source.surface.getAttribute('position').array), basePosition, 'Source must not deform petals');
    assert.notEqual(checksum(source.veins.getAttribute('position').array), checksum(base.veins.getAttribute('position').array));
    const recolored = buildFlowerGeometry({ ...traits, palette: { ...traits.palette, colors: [traits.palette.colors[0], '#F12A91', traits.palette.colors[2]] } });
    assert.equal(checksum(recolored.surface.getAttribute('position').array), basePosition);
    assert.notEqual(checksum(recolored.surface.getAttribute('color').array), baseColor, `${traits.family}: secondary color must render`);
    for (const personalRating of [1, 10]) {
      const result = buildFlowerGeometry(flowerForFilm({ ...film, personalRating }));
      assert.equal(result.petalCount, base.petalCount); assert.equal(result.leafCount, base.leafCount);
      assert.equal(result.surface.getAttribute('position').count, base.surface.getAttribute('position').count);
      assert.ok(result.surface.getAttribute('position').array.every(Number.isFinite));
      result.surface.dispose(); result.veins.dispose();
    }
    for (const geometry of [base, source, recolored]) { geometry.surface.dispose(); geometry.veins.dispose(); }
  }
  const film = films[0];
  const height = runtimeMinutes => flowerForFilm({ ...film, runtimeMinutes }).stemHeight;
  for (let minutes = 40; minutes < 480; minutes++) assert.ok(height(minutes + 1) > height(minutes));
  assert.equal(height(0), .51); assert.equal(height(40), .51);
  assert.ok(Math.abs(height(480) - 3.4) < 1e-12); assert.equal(height(900), height(480));
  assert.ok(Math.abs((height(241) - height(240)) / (height(240) - height(239)) - 1) < .01, 'No four-hour discontinuity');
  assert.ok(height(160) - height(90) > 1.02, 'Common runtimes need visible stature separation');
  for (const votes of [undefined, NaN, Infinity, -1]) assert.equal(headScaleForVotes(votes), .88 * .98);
  assert.equal(headScaleForVotes(0), .88 * .68);
  assert.equal(headScaleForVotes(1000), .88 * .68);
  assert.equal(headScaleForVotes(2_000_000), .88 * 1.28);
  assert.equal(headScaleForVotes(20_000_000), .88 * 1.28);
  let previousScale = -Infinity;
  for (let votes = 1000; votes < 2_000_000; votes *= 1.02) {
    const scale = headScaleForVotes(votes); assert.ok(scale > previousScale); previousScale = scale;
  }
  for (const sample of representatives) for (const votes of [0, 2_000_000]) for (const rating of [1, 10]) {
    const traits = flowerForFilm({ ...sample, imdbVotes: votes, personalRating: rating, runtimeMinutes: 40 });
    const geometry = buildFlowerGeometry(traits);
    assert.ok(geometry.surface.getAttribute('position').array.every(Number.isFinite));
    geometry.surface.computeBoundingBox(); assert.ok(geometry.surface.boundingBox.min.y >= -1e-6, `${sample.id}: geometry below soil at minimum runtime`);
    geometry.surface.dispose(); geometry.veins.dispose();
  }
  const impactLow = flowerForFilm({ ...film, personalImpact: 1 }), impactHigh = flowerForFilm({ ...film, personalImpact: 10 });
  assert.deepEqual([impactLow.rootRadius, impactLow.rootBranches, impactLow.rootOpacity], [.68, 4, .2]);
  assert.deepEqual([impactHigh.rootRadius, impactHigh.rootBranches, impactHigh.rootOpacity], [2.3, 11, .55]);
  assert.equal(impactLow.particleCount, 54); assert.equal(impactHigh.particleCount, 94);
  assert.equal(impactLow.particleOpacity, .46); assert.equal(impactHigh.particleOpacity, .64);
  const heights = films.map(f => flowerForFilm(f).stemHeight).sort((a, b) => a - b);
  assert.ok(heights[74] - heights[24] > .578, 'Typical films need visible height diversity');
  assert.ok(height(432) / height(244) < 1.2, 'Longest film must not dominate the common canopy');
  const forms = films.map(f => flowerForFilm(f).form);
  assert.ok(forms.every(form => form.leafCount >= 4 && form.leafCount <= 7));
  const bloomForms = films.filter(f => flowerForFilm(f).family === 'bloom').map(f => flowerForFilm(f).form);
  assert.equal(new Set(bloomForms.map(form => form.name)).size, 4, 'Drama blooms must retain distinct silhouettes');
  assert.ok(new Set(bloomForms.map(form => form.rings.reduce((n, ring) => n + ring.count, 0))).size >= 4);
  
  assert.equal(naturalVeinOpacity(10), .024);
  assert.equal(naturalVeinOpacity(30), 0);
  for (const distance of [0, 3, 5, 10]) {
    assert.ok(naturalVeinOpacity(distance) <= .08700001);
    assert.ok(naturalVeinOpacity(distance, true) > naturalVeinOpacity(distance));
    assert.ok(naturalVeinOpacity(distance, true) <= .19000001);
  }
  assert.ok(naturalVeinOpacity(3) > naturalVeinOpacity(5) && naturalVeinOpacity(5) > naturalVeinOpacity(10));
  for (const personalImpact of [undefined, NaN, Infinity, -Infinity]) {
    const a = flowerForFilm({ ...film, personalImpact, personalRating: 1 }), b = flowerForFilm({ ...film, personalImpact, personalRating: 10 });
    assert.equal(a.impactSupplied, false); assert.equal(a.rootRadius, b.rootRadius);
    assert.ok(Math.abs(a.rootRadius - 1.49) < 1e-12);
    assert.equal(a.rootBranches, 8); assert.equal(a.rootOpacity, .375);
    assert.equal(a.particleCount, 74); assert.equal(a.particleOpacity, .55);
  }
  for (const key of ['runtimeMinutes', 'personalRating']) for (const invalid of [NaN, Infinity, -Infinity, undefined]) assert.throws(() => flowerForFilm({ ...film, [key]: invalid }), /must be finite/);
  for (const personalRating of [-10, 1, 10, 20]) assert.equal(flowerForFilm({ ...film, personalRating }).opening, personalRating <= 1 ? .46 : .9);
  for (const [personalImpact, endpoint] of [[-10, impactLow], [20, impactHigh]]) {
    const actual = flowerForFilm({ ...film, personalImpact });
    for (const key of ['rootRadius', 'rootBranches', 'rootOpacity', 'particleCount', 'particleOpacity']) assert.equal(actual[key], endpoint[key]);
  }
  assert.equal(flowerForFilm({ ...film, primaryGenre: 'Unknown genre' }).family, 'wild');
  assert.throws(() => flowerForFilm({ ...film, id: 'unknown-film' }), /No curated flower palette/);
  for (const [genres, edge] of [
    [[], 'soft'], [['Drama'], 'soft'], [['Unknown genre'], 'soft'], [['Romance'], 'scalloped'], [['Comedy'], 'scalloped'],
    [['Mystery'], 'tapered'], [['Thriller'], 'tapered'], [['Fantasy', 'Thriller'], 'curled'],
    [['Horror', 'Fantasy'], 'tapered'], [['Horror', 'Science Fiction'], 'angular'],
  ]) assert.equal(edgeForGenres(genres).edge, edge, `Wrong secondary contour for ${genres}`);
  assert.deepEqual(edgeForGenres(['Fantasy', 'Science Fiction', 'Drama']), edgeForGenres(['Drama', 'Science Fiction', 'Fantasy', 'Drama']));
  assert.equal(JSON.stringify(films), original, 'Sandbox must not mutate the archive');
  console.log(`PASS: all 100 films and palettes; all 16 genre and 14 source rules; ${filmFields.length} input and ${Object.keys(outputNotes).length} output fields; complete raw form details; independent mappings; every runtime minute; all-family geometry, source veins and secondary colors; rating/impact endpoints and invalid-input handling; finite merged buffers; immutable archive.`);
  console.log(`Merged flowers: 100 surface draws plus at most 100 subtle vein draws for 100 unselected plants; ${triangles.toLocaleString()} triangles. Roots/terrain/atmosphere are additional.`);
} finally { await server.close(); }
