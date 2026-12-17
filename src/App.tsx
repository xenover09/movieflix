import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import type { Movie, View } from './types';
import {
  loadCatalog,
  loadMyList,
  resetCatalog,
  saveCatalog,
  saveMyList,
} from './lib/storage';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import MovieRow from './components/MovieRow';
import MovieCard from './components/MovieCard';
import PlayerModal from './components/PlayerModal';
import DetailsModal from './components/DetailsModal';
// Admin code is split into its own chunk: normal visitors never download it.
const AdminPanel = lazy(() => import('./components/AdminPanel'));
const AdminGate = lazy(() => import('./components/AdminGate'));

const isAdminHash = () => window.location.hash === '#admin';

export default function App() {
  const [view, setView] = useState<View>(() => (isAdminHash() ? 'admin' : 'home'));
  const [movies, setMovies] = useState<Movie[]>(() => loadCatalog());
  const [myList, setMyList] = useState<string[]>(() => loadMyList());
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState<string>('All');
  const [playing, setPlaying] = useState<Movie | null>(null);
  const [details, setDetails] = useState<Movie | null>(null);

  useEffect(() => {
    saveCatalog(movies);
  }, [movies]);
  useEffect(() => saveMyList(myList), [myList]);

  // The admin panel is hidden: it opens only via the #admin URL hash.
  useEffect(() => {
    const onHashChange = () => {
      if (isAdminHash()) {
        setView('admin');
        window.scrollTo({ top: 0 });
      } else {
        setView((prev) => (prev === 'admin' ? 'home' : prev));
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const backToSite = () => {
    if (isAdminHash()) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    setView('home');
    setSearch('');
    window.scrollTo({ top: 0 });
  };

  const toggleMyList = (movie: Movie) =>
    setMyList((prev) =>
      prev.includes(movie.id) ? prev.filter((id) => id !== movie.id) : [...prev, movie.id],
    );

  const navigate = (next: View) => {
    if (next !== 'admin' && isAdminHash()) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    setView(next);
    setSearch('');
    window.scrollTo({ top: 0 });
  };

  const play = (movie: Movie) => {
    setDetails(null);
    setPlaying(movie);
  };

  // Featured movies are chosen by the owner in the admin panel. If several
  // are featured, the hero banner rotates through them every 8 seconds.
  const featuredList = useMemo(() => movies.filter((m) => m.featured), [movies]);
  const [featuredIndex, setFeaturedIndex] = useState(0);
  useEffect(() => {
    if (featuredList.length < 2 || view !== 'home' || search) return;
    const timer = setInterval(
      () => setFeaturedIndex((i) => (i + 1) % featuredList.length),
      8000,
    );
    return () => clearInterval(timer);
  }, [featuredList.length, view, search]);
  const featured =
    featuredList.length > 0
      ? featuredList[featuredIndex % featuredList.length]
      : movies[0];

  // Returns false when the catalog could not be saved (browser storage
  // full, e.g. too many uploaded images) so the admin panel can warn.
  const changeMovies = (next: Movie[]): boolean => {
    const saved = saveCatalog(next);
    if (saved) setMovies(next);
    return saved;
  };
  const trending = useMemo(
    () => [...movies].sort((a, b) => b.rating - a.rating).slice(0, 12),
    [movies],
  );
  const genres = useMemo(() => {
    const counts = new Map<string, number>();
    movies.forEach((m) => m.genres.forEach((g) => counts.set(g, (counts.get(g) ?? 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([g]) => g);
  }, [movies]);

  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return null;
    return movies.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.genres.some((g) => g.toLowerCase().includes(q)),
    );
  }, [movies, search]);

  const gridMovies =
    view === 'mylist'
      ? movies.filter((m) => myList.includes(m.id))
      : genre === 'All'
        ? movies
        : movies.filter((m) => m.genres.includes(genre));

  const cardProps = {
    onPlay: play,
    onMoreInfo: setDetails,
    onToggleMyList: toggleMyList,
  };

  return (
    <div className="min-h-screen bg-[#07130b] text-white">
      <Navbar view={view} onNavigate={navigate} search={search} onSearch={setSearch} />

      {view === 'admin' ? (
        <Suspense fallback={<main className="px-4 pt-28 text-center text-neutral-400">Loading…</main>}>
        <AdminGate onBackToSite={backToSite}>
          {({ lock, changePassword }) => (
            <AdminPanel
              movies={movies}
              onChange={changeMovies}
              onReset={() => setMovies(resetCatalog())}
              onBackToSite={backToSite}
              onLock={lock}
              onChangePassword={changePassword}
            />
          )}
        </AdminGate>
        </Suspense>
      ) : searchResults ? (
        <main className="mx-auto max-w-[1600px] px-4 pb-16 pt-24 sm:px-8">
          <h1 className="text-2xl font-bold">
            Results for “{search.trim()}”
            <span className="ml-3 text-base font-normal text-neutral-400">
              {searchResults.length} found
            </span>
          </h1>
          {searchResults.length === 0 ? (
            <p className="mt-8 text-neutral-400">
              No titles match. Try another search.
            </p>
          ) : (
            <div className="mt-6 flex flex-wrap gap-4">
              {searchResults.map((movie) => (
                <MovieCard key={movie.id} movie={movie} inMyList={myList.includes(movie.id)} {...cardProps} />
              ))}
            </div>
          )}
        </main>
      ) : view === 'home' ? (
        <main className="pb-16">
          {featured && (
            <Hero
              movie={featured}
              inMyList={myList.includes(featured.id)}
              onPlay={play}
              onMoreInfo={setDetails}
              onToggleMyList={toggleMyList}
            />
          )}
          <div className="relative z-10 -mt-16">
            <MovieRow title="Trending Now" movies={trending} myList={myList} {...cardProps} />
            {genres
              .filter((g) => movies.filter((m) => m.genres.includes(g)).length >= 3)
              .map((g) => (
                <MovieRow
                  key={g}
                  title={g}
                  movies={movies.filter((m) => m.genres.includes(g))}
                  myList={myList}
                  {...cardProps}
                />
              ))}
          </div>
        </main>
      ) : (
        <main className="mx-auto max-w-[1600px] px-4 pb-16 pt-24 sm:px-8">
          <h1 className="text-3xl font-black">{view === 'mylist' ? 'My List' : 'Movies'}</h1>
          {view === 'movies' && (
            <div className="mt-5 flex flex-wrap gap-2">
              {['All', ...genres].map((g) => (
                <button
                  key={g}
                  onClick={() => setGenre(g)}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                    genre === g
                      ? 'brand-gradient font-black text-[#052e12]'
                      : 'border border-neutral-600 text-neutral-300 hover:border-white'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          )}
          {gridMovies.length === 0 ? (
            <p className="mt-8 text-neutral-400">
              {view === 'mylist'
                ? 'Your list is empty. Tap + on any movie to add it here.'
                : 'No movies in this genre yet.'}
            </p>
          ) : (
            <div className="mt-6 flex flex-wrap gap-4">
              {gridMovies.map((movie) => (
                <MovieCard key={movie.id} movie={movie} inMyList={myList.includes(movie.id)} {...cardProps} />
              ))}
            </div>
          )}
        </main>
      )}

      <footer className="border-t border-neutral-900 px-4 py-8 text-center text-xs text-neutral-500 sm:px-8">
        Xcinema — your personal movie library. Seed catalog: public-domain and open-license
        classics from the Internet Archive.
      </footer>

      {details && (
        <DetailsModal
          movie={details}
          inMyList={myList.includes(details.id)}
          onClose={() => setDetails(null)}
          onPlay={play}
          onToggleMyList={toggleMyList}
        />
      )}
      {playing && <PlayerModal movie={playing} onClose={() => setPlaying(null)} />}
    </div>
  );
}
