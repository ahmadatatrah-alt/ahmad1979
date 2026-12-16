import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pickTrailer, toDetails, toTitles } from '../src/lib/parse.ts';
import { rankRecommendations } from '../src/lib/recommend.ts';

const t = (id: number, score = 5) => ({ id, type: 'movie' as const, name: `m${id}`, poster: null, date: '', score });

test('recommendations: shared picks first, favorites excluded, no duplicates', () => {
  const out = rankRecommendations([[t(1), t(2), t(3)], [t(3), t(4)]], [t(1)]);
  assert.deepEqual(out.map((x) => x.id), [3, 2, 4]);
});

test('trailer: Arabic first, then English; trailer before teaser; YouTube only', () => {
  const v = (key: string, type: string, lang: string, site = 'YouTube') => ({ key, type, iso_639_1: lang, site, official: true });
  assert.equal(pickTrailer([v('en', 'Trailer', 'en'), v('ar', 'Trailer', 'ar')], 'ar'), 'ar');
  assert.equal(pickTrailer([v('teaser', 'Teaser', 'ar'), v('en', 'Trailer', 'en')], 'ar'), 'en');
  assert.equal(pickTrailer([v('x', 'Trailer', 'en', 'Vimeo')], 'en'), null);
});

test('parsing: people are dropped; movie and series details map correctly', () => {
  assert.equal(toTitles([{ id: 9, media_type: 'person' }]).length, 0);
  const movie = toDetails({ id: 1, title: 'A', release_date: '2026-05-01', credits: { crew: [{ job: 'Director', name: 'D' }], cast: [{ id: 2, name: 'P', character: 'C' }] } }, 'movie', 'en');
  assert.deepEqual([movie.date, movie.makers, movie.cast[0].role], ['2026-05-01', ['D'], 'C']);
  const tv = toDetails({ id: 1, name: 'S', first_air_date: '2025-01-02', created_by: [{ name: 'K' }], aggregate_credits: { cast: [{ id: 3, name: 'Q', roles: [{ character: 'R' }] }] } }, 'tv', 'en');
  assert.deepEqual([tv.name, tv.makers, tv.cast[0].role], ['S', ['K'], 'R']);
});
