import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  const { films, archiveFilms } = await server.ssrLoadModule('/src/data/films.ts');
  const { imdbVoteSnapshot } = await server.ssrLoadModule('/src/data/imdbVotes.ts');
  const { flowerForFilm } = await server.ssrLoadModule('/src/lib/flowerMapping.ts');
  const { placementForFilm } = await server.ssrLoadModule('/src/lib/mappings.ts');
  const { spaceGardenPlants, flowerFootprint, gardenClearings } = await server.ssrLoadModule('/src/lib/gardenLayout.ts');
  assert.deepEqual(Object.keys(imdbVoteSnapshot).sort(), films.map(f => f.id).sort(), 'Every film needs a verified audience snapshot');
  assert.equal(new Set(Object.values(imdbVoteSnapshot).map(record => record.imdbId)).size, 100);
  for (const film of films) {
    const record = imdbVoteSnapshot[film.id];
    assert.match(record.imdbId, /^tt\d{7,}$/);
    assert.ok(Number.isInteger(record.votes) && record.votes >= 0);
    assert.equal(record.sourceUrl, 'https://datasets.imdbws.com/title.ratings.tsv.gz');
    assert.ok(Number.isFinite(Date.parse(record.checkedAt)));
    assert.ok(record.matchedTitle && Number.isInteger(record.matchedYear));
    assert.equal(film.imdbVotes, record.votes); assert.equal(film.imdbId, record.imdbId);
    const raw = archiveFilms.find(f => f.id === film.id);
    for (const key of Object.keys(raw)) if (key !== 'imdbVotes' && key !== 'imdbId') assert.deepEqual(film[key], raw[key]);
  }
  for (const [name, sample] of [['actual', films], ['maximum heads and opening', films.map(f => ({ ...f, imdbVotes: 2_000_000, personalRating: 10 }))]]) {
    const initial = sample.map((film, i) => ({ placement: placementForFilm(film, i), visuals: flowerForFilm(film) }));
    const original = JSON.stringify(initial);
    const spaced = spaceGardenPlants(initial), repeated = spaceGardenPlants(initial);
    assert.equal(JSON.stringify(initial), original, 'Layout must not mutate its inputs');
    assert.deepEqual(spaced, repeated, 'Planting must remain stable across renders');
    let minimumGap = Infinity;
    for (let i = 0; i < spaced.length; i++) {
      const { placement, visuals } = spaced[i], p = placement.position, r = flowerFootprint(visuals);
      assert.ok(Math.hypot((p.x - 1.1) / 19.44, (p.z + .8) / 13.68) + (r + .2) / 13.68 <= 1, `${name}: outside terrain`);
      for (const clearing of gardenClearings) assert.ok(Math.hypot(p.x - clearing.x, p.z - clearing.z) - r >= clearing.radius + .038, `${name}: clearing filled`);
      for (let j = i + 1; j < spaced.length; j++) minimumGap = Math.min(minimumGap, p.distanceTo(spaced[j].placement.position) - r - flowerFootprint(spaced[j].visuals));
    }
    assert.ok(minimumGap >= .058, `${name}: blooms clash (${minimumGap})`);
    console.log(`PASS: ${name}; deterministic planting, protected clearings, terrain bounds, minimum bloom clearance ${minimumGap.toFixed(3)} u.`);
  }
  console.log('PASS: all 100 IMDb IDs and vote records; dated official sources; original archive preserved.');
} finally { await server.close(); }
