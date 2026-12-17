import type { Movie } from '../types';
import PosterImage from './PosterImage';

interface HeroProps {
  movie: Movie;
  inMyList: boolean;
  onPlay: (movie: Movie) => void;
  onMoreInfo: (movie: Movie) => void;
  onToggleMyList: (movie: Movie) => void;
}

export default function Hero({ movie, inMyList, onPlay, onMoreInfo, onToggleMyList }: HeroProps) {
  return (
    <section className="relative h-[78vh] min-h-[480px] w-full overflow-hidden">
      <PosterImage movie={movie} eager showTitle={false} className="absolute inset-0 h-full w-full opacity-70 [&_img]:object-top" />
      <div className="absolute inset-0 bg-gradient-to-tr from-[#0a8a3c]/35 via-transparent to-[#c1ff3d]/15" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
      <div className="relative z-10 mx-auto flex h-full max-w-[1600px] flex-col justify-end px-4 pb-24 sm:px-8">
        <p className="mb-2 text-sm font-bold uppercase tracking-[0.3em] brand-text">
          Featured
        </p>
        <h1 className="max-w-2xl text-4xl font-black leading-tight sm:text-6xl">{movie.title}</h1>
        <p className="mt-3 flex flex-wrap items-center gap-3 text-sm text-neutral-300">
          <span className="font-semibold text-parrot-400">{movie.rating.toFixed(1)} Rating</span>
          <span>{movie.year}</span>
          <span>{movie.duration}</span>
          <span>{movie.genres.join(' · ')}</span>
        </p>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-neutral-200 sm:text-base">
          {movie.description}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={() => onPlay(movie)}
            className="brand-gradient flex items-center gap-2 rounded px-7 py-2.5 text-base font-black text-[#052e12] shadow-lg shadow-parrot-600/30 transition"
          >
            <span aria-hidden>▶</span> Play
          </button>
          <button
            onClick={() => onMoreInfo(movie)}
            className="flex items-center gap-2 rounded bg-neutral-500/60 px-7 py-2.5 text-base font-bold text-white transition hover:bg-neutral-500/40"
          >
            <span aria-hidden>ⓘ</span> More Info
          </button>
          <button
            onClick={() => onToggleMyList(movie)}
            className="flex items-center gap-2 rounded border border-neutral-400 px-5 py-2.5 text-base font-semibold text-white transition hover:border-white"
          >
            {inMyList ? '✓ In My List' : '+ My List'}
          </button>
        </div>
      </div>
    </section>
  );
}
