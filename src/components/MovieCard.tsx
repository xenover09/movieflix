import type { Movie } from '../types';

interface MovieCardProps {
  movie: Movie;
  inMyList: boolean;
  onPlay: (movie: Movie) => void;
  onMoreInfo: (movie: Movie) => void;
  onToggleMyList: (movie: Movie) => void;
}

export default function MovieCard({
  movie,
  inMyList,
  onPlay,
  onMoreInfo,
  onToggleMyList,
}: MovieCardProps) {
  return (
    <article className="group relative w-44 shrink-0 overflow-hidden rounded-md bg-neutral-900 transition duration-300 hover:z-10 hover:scale-105 hover:shadow-2xl hover:shadow-black sm:w-52">
      <button onClick={() => onMoreInfo(movie)} className="block w-full text-left">
        <img
          src={movie.posterUrl}
          alt={`${movie.title} poster`}
          loading="lazy"
          className="aspect-[2/3] w-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              'data:image/svg+xml;utf8,' +
              encodeURIComponent(
                `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450"><rect width="100%" height="100%" fill="#262626"/><text x="50%" y="50%" fill="#a3a3a3" font-family="sans-serif" font-size="20" text-anchor="middle">${movie.title}</text></svg>`,
              );
          }}
        />
      </button>
      <div className="p-3">
        <h3 className="truncate text-sm font-semibold">{movie.title}</h3>
        <p className="mt-1 flex items-center gap-2 text-xs text-neutral-400">
          <span className="font-semibold text-green-400">{movie.rating.toFixed(1)}</span>
          <span>{movie.year}</span>
          <span>{movie.duration}</span>
        </p>
        <p className="mt-1 truncate text-xs text-neutral-500">{movie.genres.join(' · ')}</p>
        <div className="mt-3 flex gap-2">
          <button
            onClick={() => onPlay(movie)}
            className="flex-1 rounded bg-white px-3 py-1.5 text-xs font-bold text-black transition hover:bg-white/80"
          >
            ▶ Play
          </button>
          <button
            onClick={() => onToggleMyList(movie)}
            title={inMyList ? 'Remove from My List' : 'Add to My List'}
            className="rounded border border-neutral-500 px-2.5 py-1.5 text-xs font-semibold transition hover:border-white"
          >
            {inMyList ? '✓' : '+'}
          </button>
        </div>
      </div>
    </article>
  );
}
