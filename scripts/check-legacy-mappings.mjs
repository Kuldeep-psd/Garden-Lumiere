import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  const { archiveFilms: films } = await server.ssrLoadModule('/src/data/films.ts');
  const { visualForFilm } = await server.ssrLoadModule('/src/lib/mappings.ts');
  const { filmFields, outputNotes, specimenMeasures } = await server.ssrLoadModule('/src/lib/legacyMappingGuide.ts');
  const original = films.find(f => f.id === 'the-zone-of-interest');
  assert.equal(films.length, 100);
  assert.equal(filmFields.length, 21);
  for (const film of films) {
    const visual = visualForFilm(film);
    assert.deepEqual(Object.keys(visual).sort(), Object.keys(outputNotes).sort());
    for (const key of Object.keys(film)) assert.ok(filmFields.some(field => field.key === key), `Unlisted input: ${key}`);
    assert.deepEqual(visual, visualForFilm(film), `Mapping must be deterministic: ${film.id}`);
    for (const [key, value] of Object.entries(visual)) if (typeof value === 'number') assert.ok(Number.isFinite(value), `${film.id}: invalid ${key}`);
    const measures = specimenMeasures(film, visual);
    assert.equal(measures.stemHeight, visual.height * visual.scale);
    assert.ok(measures.leaves >= 4);
  }
  const expectFamily = (primaryGenre, sourceMaterial, family) => assert.equal(visualForFilm({ ...original, primaryGenre, sourceMaterial }).family, family);
  expectFamily('Drama', 'Novel', 'lotus');
  expectFamily('Drama', 'Play', 'iris');
  expectFamily('Drama', 'Original Screenplay', 'bloom');
  expectFamily('Animation', 'Novel', 'bell');
  expectFamily('Romance', 'Novel', 'orchid');
  expectFamily('Horror', 'Original Screenplay', 'thorn');
  expectFamily('Unknown', 'Novel', 'wild');
  const low = visualForFilm({ ...original, personalImpact: 1 });
  const high = visualForFilm({ ...original, personalImpact: 10 });
  assert.equal(low.rootBranches, 3);
  assert.equal(high.rootBranches, 12);
  assert.equal(low.rootLength, .6);
  assert.ok(Math.abs(high.rootLength - 4.9) < 1e-12);
  assert.equal(visualForFilm({ ...original, runtimeMinutes: 240 }).height + .72, visualForFilm({ ...original, runtimeMinutes: 241 }).height);
  const missing = visualForFilm({ ...original, letterboxdRating: undefined, imdbRating: undefined, metacriticScore: undefined });
  assert.ok(missing.polish >= .58 && missing.polish < .70);
  const oneScore = visualForFilm({ ...original, letterboxdRating: 3, imdbRating: undefined, metacriticScore: undefined });
  assert.equal(oneScore.polish, .5);
  assert.equal(visualForFilm({ ...original, personalImpact: undefined }).rootLength, visualForFilm({ ...original, personalImpact: original.personalRating }).rootLength);
  assert.equal(specimenMeasures({ ...original, primaryGenre: 'Romance' }).petalsLabel, '5 petals + 1 lip');
  assert.equal(specimenMeasures({ ...original, primaryGenre: 'Mystery' }).petalsLabel, '3 + 3 petals');
  const lighthouse = films.find(f => f.title === 'The Lighthouse');
  assert.equal(visualForFilm({ ...lighthouse, country: ['India'] }).accent.getHexString(), 'dce5e7');
  console.log('PASS: all 100 records, field/output coverage, deterministic mappings, family rules, impact endpoints, runtime threshold, missing scores, fixed petal structures and Lighthouse palette.');
} finally {
  await server.close();
}
