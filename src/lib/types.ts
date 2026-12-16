export type Lang = 'en' | 'ar';
export type MediaType = 'movie' | 'tv';

export interface Title {
  id: number;
  type: MediaType;
  name: string;
  poster: string | null;
  date: string; // YYYY-MM-DD, may be empty
  score: number; // TMDB 0-10, 0 = not rated
}

export interface Person {
  id: number;
  name: string;
  role: string;
  photo: string | null;
}

export interface Details extends Title {
  backdrop: string | null;
  overview: string;
  genres: string[];
  runtime: number | null;
  seasons: number | null;
  makers: string[]; // director(s) or creator(s)
  cast: Person[];
  trailerKey: string | null; // YouTube video id
  imdbId: string | null;
  similar: Title[];
}

export interface Rating {
  source: string;
  value: string;
}
