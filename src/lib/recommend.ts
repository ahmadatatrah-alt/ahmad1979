import type { Title } from './types.ts';

export const keyOf = (t: Pick<Title, 'type' | 'id'>) => `${t.type}-${t.id}`;

/**
 * Merges the "similar titles" list of every favorite. A title suggested by several
 * favorites, or near the top of a list, ranks higher. Favorites are left out.
 */
export function rankRecommendations(lists: Title[][], favorites: Title[], limit = 30): Title[] {
  const skip = new Set(favorites.map(keyOf));
  const found = new Map<string, { title: Title; points: number }>();
  for (const list of lists) {
    list.forEach((title, index) => {
      const key = keyOf(title);
      if (skip.has(key)) return;
      const entry = found.get(key) ?? { title, points: 0 };
      entry.points += 1 + (list.length - index) / list.length;
      found.set(key, entry);
    });
  }
  return [...found.values()]
    .sort((a, b) => b.points - a.points || b.title.score - a.title.score)
    .slice(0, limit)
    .map((e) => e.title);
}
