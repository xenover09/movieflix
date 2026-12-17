import type { Movie } from '../types';
import { seedMovies } from '../data/seedMovies';

// Catalog v3 (real posters): existing visitors get the refreshed seed
// catalog with proper poster artwork instead of their stale cached copy.
// Movies the owner added themselves in the admin panel (ids starting with
// "movie-") are carried over, and My List is preserved untouched.
const CATALOG_KEY = 'xcinema.catalog.v3';
const PREVIOUS_CATALOG_KEYS = ['xcinema.catalog.v2', 'movieflix.catalog.v1'];
const MY_LIST_KEY = 'movieflix.mylist.v1';

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable — the app keeps working in-memory.
  }
}

export function loadCatalog(): Movie[] {
  const saved = readJson<Movie[]>(CATALOG_KEY);
  if (Array.isArray(saved) && saved.length > 0) return saved;

  const seedIds = new Set(seedMovies.map((m) => m.id));
  const ownerAdded: Movie[] = [];
  for (const key of PREVIOUS_CATALOG_KEYS) {
    const previous = readJson<Movie[]>(key);
    if (!Array.isArray(previous)) continue;
    for (const movie of previous) {
      if (
        movie.id.startsWith('movie-') &&
        !seedIds.has(movie.id) &&
        !ownerAdded.some((m) => m.id === movie.id)
      ) {
        ownerAdded.push(movie);
      }
    }
  }
  if (ownerAdded.length > 0) {
    const migrated = [...seedMovies, ...ownerAdded];
    writeJson(CATALOG_KEY, migrated);
    return migrated;
  }
  return seedMovies;
}

export function saveCatalog(movies: Movie[]): void {
  writeJson(CATALOG_KEY, movies);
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
