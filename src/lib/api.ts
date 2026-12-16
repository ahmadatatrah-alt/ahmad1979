import { toDetails, toTitles } from './parse';
import type { Details, Lang, MediaType, Rating, Title } from './types';

export const TMDB_KEY = process.env.EXPO_PUBLIC_TMDB_KEY ?? '';
const OMDB_KEY = process.env.EXPO_PUBLIC_OMDB_KEY ?? '';

async function tmdb(path: string, lang: Lang, params: Record<string, string> = {}): Promise<any> {
  const query = new URLSearchParams({ api_key: TMDB_KEY, language: lang === 'ar' ? 'ar-SA' : 'en-US', ...params });
  const res = await fetch(`https://api.themoviedb.org/3${path}?${query.toString()}`);
  if (!res.ok) throw new Error(`TMDB ${res.status}`);
  return res.json();
}

const today = () => new Date().toISOString().slice(0, 10);

export type SectionId = 'trending' | 'nowPlaying' | 'upcoming' | 'onAir' | 'topTv';

export async function getHome(lang: Lang): Promise<{ id: SectionId; titles: Title[] }[]> {
  const sections: [SectionId, string, MediaType | undefined, Record<string, string>?][] = [
    ['trending', '/trending/all/week', undefined],
    ['nowPlaying', '/movie/now_playing', 'movie'],
    ['upcoming', '/discover/movie', 'movie', { 'primary_release_date.gte': today(), sort_by: 'popularity.desc' }],
    ['onAir', '/tv/on_the_air', 'tv'],
    ['topTv', '/tv/top_rated', 'tv'],
  ];
  return Promise.all(
    sections.map(async ([id, path, type, params]) => ({
      id,
      titles: toTitles((await tmdb(path, lang, params)).results, type),
    })),
  );
}

export async function search(query: string, lang: Lang): Promise<Title[]> {
  return toTitles((await tmdb('/search/multi', lang, { query })).results);
}

export async function getDetails(type: MediaType, id: number, lang: Lang): Promise<Details> {
  const raw = await tmdb(`/${type}/${id}`, lang, {
    append_to_response: `videos,external_ids,recommendations,${type === 'tv' ? 'aggregate_credits' : 'credits'}`,
    include_video_language: 'ar,en,null',
  });
  const details = toDetails(raw, type, lang);
  // Many titles have no Arabic description yet, so fall back to English.
  if (!details.overview && lang !== 'en') details.overview = (await tmdb(`/${type}/${id}`, 'en')).overview || '';
  return details;
}

export async function getSimilar(title: Title, lang: Lang): Promise<Title[]> {
  return toTitles((await tmdb(`/${title.type}/${title.id}/recommendations`, lang)).results, title.type);
}

/** IMDb / Rotten Tomatoes / Metacritic. Optional: returns [] without a key or on any failure. */
export async function getOtherRatings(imdbId: string | null): Promise<Rating[]> {
  if (!OMDB_KEY || !imdbId) return [];
  try {
    const res = await fetch(`https://www.omdbapi.com/?apikey=${OMDB_KEY}&i=${imdbId}`);
    const data = await res.json();
    return (data.Ratings ?? []).map((r: any) => ({
      source: r.Source === 'Internet Movie Database' ? 'IMDb' : r.Source,
      value: r.Value,
    }));
  } catch {
    return [];
  }
}
