import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  const { films } = await server.ssrLoadModule('/src/data/films.ts');
  const { visualForFilm, genreFamilies } = await server.ssrLoadModule('/src/lib/mappings.ts');
  const { traitsForStudy, studyIds, studyPalettes, sourcePatterns, edgeForGenres } = await server.ssrLoadModule('/src/lib/flowerStudies.ts');
  const archiveBefore = JSON.stringify(films);
  const baseline = films.map(visualForFilm);
  const changedKeys = (a, b) => Object.keys(a).filter(key => JSON.stringify(a[key]) !== JSON.stringify(b[key])).sort();
  const independent = (film, edit, allowed) => {
    const actual = changedKeys(traitsForStudy(film), traitsForStudy({ ...film, ...edit }));
    assert.ok(actual.every(key => allowed.includes(key)), `${film.id}: unrelated change ${actual}`);
    return actual;
  };
  assert.equal(studyIds.length, 6);
  assert.equal(new Set(studyIds).size, 6);
  assert.equal(Object.keys(sourcePatterns).length, 14);
  for (const id of studyIds) {
    const film = films.find(item => item.id === id);
    assert.ok(film, `Missing pilot film: ${id}`);
    const original = traitsForStudy(film);
    assert.deepEqual(original, traitsForStudy(film));
    assert.equal(original.family, genreFamilies[film.primaryGenre]);
    assert.equal(original.form.name, 'Classic'); assert.equal(original.form.leafCount, 5);
    assert.equal(studyPalettes[id].method, 'manual-curation');
    assert.ok(studyPalettes[id].reference.startsWith('https://'));
    assert.equal(new Set(studyPalettes[id].colors).size, 3);
    for (const color of studyPalettes[id].colors) assert.match(color, /^#[0-9a-f]{6}$/i);
    for (const sourceMaterial of Object.keys(sourcePatterns)) independent(film, { sourceMaterial }, ['pattern']);
    assert.notEqual(traitsForStudy({ ...film, sourceMaterial: 'Novel' }).pattern, traitsForStudy({ ...film, sourceMaterial: 'Manga' }).pattern);
    assert.deepEqual(independent(film, { personalRating: 1 }, ['opening']), ['opening']);
    assert.deepEqual(independent(film, { runtimeMinutes: 480 }, ['stemHeight']), ['stemHeight']);
    assert.ok(independent(film, { personalImpact: 1 }, ['rootRadius', 'rootBranches', 'rootOpacity', 'particleCount', 'particleOpacity']).length > 0);
    independent(film, { secondaryGenres: ['Science Fiction'] }, ['edge', 'edgeReason']);
    assert.deepEqual(independent(film, { country: ['India'], keyAccolade: 'Experiment', internationalCoproduction: true, letterboxdRating: 1, imdbRating: 1, metacriticScore: 1 }, []), []);
    let previous = -Infinity;
    for (let runtimeMinutes = 40; runtimeMinutes <= 480; runtimeMinutes++) {
      const height = traitsForStudy({ ...film, runtimeMinutes }).stemHeight;
      assert.ok(height > previous, `${id}: runtime must always increase stem height`);
      if (previous !== -Infinity) assert.ok(height - previous < .04, `${id}: unexpected runtime jump`);
      previous = height;
    }
    for (let rating = 1; rating <= 10; rating++) {
      const traits = traitsForStudy({ ...film, personalRating: rating });
      assert.ok(traits.opening >= .46 && traits.opening <= .9);
      assert.equal(traits.stemHeight, original.stemHeight);
      assert.equal(traits.rootRadius, original.rootRadius);
      assert.deepEqual(traits.signature, original.signature);
    }
    const unknownLow = traitsForStudy({ ...film, personalImpact: undefined, personalRating: 1 });
    const unknownHigh = traitsForStudy({ ...film, personalImpact: undefined, personalRating: 10 });
    assert.equal(unknownLow.impactSupplied, false);
    assert.equal(unknownLow.rootRadius, unknownHigh.rootRadius);
    assert.ok(original.signature.every(value => value >= -1 && value <= 1));
  }
  assert.deepEqual(edgeForGenres(['Drama', 'Fantasy', 'Science Fiction']), edgeForGenres(['Science Fiction', 'Fantasy', 'Drama', 'Drama']));
  assert.throws(() => traitsForStudy({ ...films[0], id: 'not-reviewed' }), /No curated flower palette/);
  assert.equal(JSON.stringify(films), archiveBefore);
  assert.deepEqual(films.map(visualForFilm), baseline);
  console.log('PASS: six curated pilots, all 14 sources, deterministic identity, isolated inputs, every runtime minute, full rating range, neutral missing impact and unchanged 100-film archive/baseline.');
} finally {
  await server.close();
}
