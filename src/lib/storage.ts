import type { Movie } from '../types';
import { seedMovies } from '../data/seedMovies';

// Catalog v4 (separate backdrop/background thumbnail per movie + image
// uploads): existing visitors migrate from their previous catalog. Their
// own movies, featured choices, uploaded poster/backdrop images and edits
// are preserved; seed movies they never touched are refreshed from the new
// seed (which now carries backdropUrl), and any brand-new seed movies are
// added. My List and the admin password hash live under separate keys and
// are never touched by catalog migration.
const CATALOG_KEY = 'xcinema.catalog.v4';
const PREVIOUS_CATALOG_KEYS = [
  'xcinema.catalog.v3',
  'xcinema.catalog.v2',
  'movieflix.catalog.v1',
];
const MY_LIST_KEY = 'movieflix.mylist.v1';

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

/** Returns false when storage is full/unavailable (e.g. big uploads). */
function writeJson(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function withBackdrop(movie: Movie): Movie {
  return movie.backdropUrl === undefined
    ? { ...movie, backdropUrl: movie.posterUrl ?? '' }
    : movie;
}

export function loadCatalog(): Movie[] {
  const saved = readJson<Movie[]>(CATALOG_KEY);
  if (Array.isArray(saved) && saved.length > 0) return saved.map(withBackdrop);

  for (const key of PREVIOUS_CATALOG_KEYS) {
    const previous = readJson<Movie[]>(key);
    if (!Array.isArray(previous) || previous.length === 0) continue;

    const seedById = new Map(seedMovies.map((m) => [m.id, m]));
    const migrated: Movie[] = [];
    const seen = new Set<string>();

    for (const movie of previous) {
      if (seen.has(movie.id)) continue;
      seen.add(movie.id);
      const seed = seedById.get(movie.id);
      if (!seed) {
        // Owner-added movie: keep exactly as-is (uploads included).
        migrated.push(withBackdrop(movie));
      } else if (
        movie.posterUrl?.startsWith('data:') ||
        movie.backdropUrl?.startsWith('data:') ||
        movie.title !== seed.title ||
        movie.watchUrl !== seed.watchUrl ||
        Boolean(movie.featured) !== Boolean(seed.featured)
      ) {
        // Seed movie the owner customized (uploaded image, edited fields,
        // or changed featured choice): keep their version, fill backdrop.
        migrated.push(withBackdrop(movie));
      } else {
        // Untouched seed movie: refresh from the new seed (new backdrop).
        migrated.push(seed);
      }
    }
    // Add any seed movies the previous catalog did not have yet.
    for (const seed of seedMovies) {
      if (!seen.has(seed.id)) migrated.push(seed);
    }
    writeJson(CATALOG_KEY, migrated);
    return migrated;
  }
  return seedMovies;
}

/** Returns false if the catalog could not be saved (storage full). */
export function saveCatalog(movies: Movie[]): boolean {
  return writeJson(CATALOG_KEY, movies);
}

export function resetCatalog(): Movie[] {
  writeJson(CATALOG_KEY, seedMovies);
  return seedMovies;
}

export function loadMyList(): string[] {
  const saved = readJson<string[]>(MY_LIST_KEY);
  return Array.isArray(saved) ? saved : [];
}

export function saveMyList(ids: string[]): void {
  writeJson(MY_LIST_KEY, ids);
}

export function newMovieId(): string {
  return `movie-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
