// Pure functions that turn TMDB responses into app objects (no React Native imports, so they are testable).
import type { Details, MediaType, Title } from './types.ts';

export const image = (path: string | null | undefined, size = 'w342') =>
  path ? `https://image.tmdb.org/t/p/${size}${path}` : null;

export function toTitle(raw: any, fallbackType?: MediaType): Title | null {
  const type = raw.media_type ?? fallbackType;
  if (type !== 'movie' && type !== 'tv') return null; // search also returns people
  return {
    id: raw.id,
    type,
    name: raw.title || raw.name || raw.original_title || raw.original_name || '',
    poster: image(raw.poster_path),
    date: raw.release_date || raw.first_air_date || '',
    score: raw.vote_average || 0,
  };
}

export const toTitles = (list: any[] | undefined, type?: MediaType): Title[] =>
  (list ?? []).map((r) => toTitle(r, type)).filter((t): t is Title => t !== null);

/** Best YouTube video: trailers before teasers, the viewer's language first, official first. */
export function pickTrailer(videos: any[] | undefined, lang: string): string | null {
  const rank = (v: any) =>
    (v.type === 'Trailer' ? 0 : 100) + (v.iso_639_1 === lang ? 0 : v.iso_639_1 === 'en' ? 10 : 20) + (v.official ? 0 : 1);
  const usable = (videos ?? []).filter((v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser'));
  return usable.sort((a, b) => rank(a) - rank(b))[0]?.key ?? null;
}

export function toDetails(raw: any, type: MediaType, lang: string): Details {
  const credits = (type === 'tv' ? raw.aggregate_credits : raw.credits) ?? {};
  const makers: string[] =
    type === 'tv'
      ? (raw.created_by ?? []).map((p: any) => p.name)
      : (credits.crew ?? []).filter((p: any) => p.job === 'Director').map((p: any) => p.name);
  return {
    ...toTitle(raw, type)!,
    backdrop: image(raw.backdrop_path, 'w780'),
    overview: raw.overview || '',
    genres: (raw.genres ?? []).map((g: any) => g.name),
    runtime: raw.runtime || null,
    seasons: raw.number_of_seasons || null,
    makers,
    cast: (credits.cast ?? []).slice(0, 15).map((p: any) => ({
      id: p.id,
      name: p.name,
      role: p.character ?? p.roles?.[0]?.character ?? '',
      photo: image(p.profile_path, 'w185'),
    })),
    trailerKey: pickTrailer(raw.videos?.results, lang),
    imdbId: raw.external_ids?.imdb_id || null,
    similar: toTitles(raw.recommendations?.results, type),
  };
}
