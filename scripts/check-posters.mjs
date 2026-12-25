import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = new URL('../', import.meta.url);
const provenance = JSON.parse(await readFile(new URL('docs/reviews/2026-09-09-poster-provenance.json', root), 'utf8'));
const server = await createServer({ root: fileURLToPath(root), server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  const { films, archiveFilms } = await server.ssrLoadModule('/src/data/films.ts');
  const { flowerForFilm } = await server.ssrLoadModule('/src/lib/flowerMapping.ts');
  const records = provenance.posters;
  const files = await readdir(new URL('public/posters/', root));
  assert.equal(films.length, 100);
  assert.equal(provenance.count, 100);
  assert.deepEqual(provenance.failures, []);
  assert.deepEqual(Object.keys(records).sort(), films.map(film => film.id).sort());
  assert.deepEqual(files.sort(), films.map(film => `${film.id}.webp`).sort());
  assert.equal(new Set(Object.values(records).map(record => record.sha256)).size, 100, 'Posters must not be duplicated across films');

  let totalBytes = 0;
  for (const film of films) {
    const record = records[film.id];
    assert.equal(film.posterUrl, `/posters/${film.id}.webp`);
    assert.equal(record.posterUrl, film.posterUrl);
    assert.equal(record.imdbId, film.imdbId, `${film.id}: poster belongs to another film`);
    assert.ok(record.width > 0 && record.width <= 480);
    assert.ok(record.height > record.width && record.height <= 720);
    assert.equal(new URL(record.sourcePage).protocol, 'https:');
    assert.equal(new URL(record.sourceImageUrl).protocol, 'https:');
    const image = await readFile(new URL(`public${film.posterUrl}`, root));
    assert.equal(image.toString('ascii', 0, 4), 'RIFF', `${film.id}: invalid image`);
    assert.equal(image.toString('ascii', 8, 12), 'WEBP', `${film.id}: not WebP`);
    assert.equal(image.length, record.bytes);
    assert.equal(createHash('sha256').update(image).digest('hex'), record.sha256);
    totalBytes += image.length;
    assert.deepEqual(flowerForFilm(film), flowerForFilm({ ...film, posterUrl: undefined }), `${film.id}: poster changes flower mapping`);
    const raw = archiveFilms.find(item => item.id === film.id);
    for (const key of Object.keys(raw)) if (key !== 'imdbVotes' && key !== 'imdbId') assert.deepEqual(film[key], raw[key]);
  }
  assert.equal(totalBytes, provenance.totalBytes);
  console.log(`PASS: 100 unique local posters, matching IMDb IDs, valid WebP files and hashes, preserved film data and unchanged flowers. ${(totalBytes / 1_000_000).toFixed(2)} MB total.`);
} finally {
  await server.close();
}
