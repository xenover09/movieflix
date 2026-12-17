import { useEffect } from 'react';
import type { Movie } from '../types';
import PosterImage from './PosterImage';

interface DetailsModalProps {
  movie: Movie;
  inMyList: boolean;
  onClose: () => void;
  onPlay: (movie: Movie) => void;
  onToggleMyList: (movie: Movie) => void;
}

export default function DetailsModal({
  movie,
  inMyList,
  onClose,
  onPlay,
  onToggleMyList,
}: DetailsModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 p-3 sm:p-8"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl overflow-hidden rounded-xl bg-neutral-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="hero-bg relative flex gap-5 overflow-hidden p-6 sm:gap-7 sm:p-8">
          {/* Backdrop (background thumbnail) behind the header; the poster
              card stays separate and crisp on the left. */}
          {movie.backdropUrl && (
            <>
              <img
                src={movie.backdropUrl}
                alt=""
                aria-hidden
                loading="eager"
                decoding="async"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-40"
              />
              <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07130b]/90 via-[#07130b]/65 to-[#07130b]/30" />
              <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-neutral-900 via-transparent to-transparent" />
            </>
          )}
          <div aria-hidden className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-parrot-500/20 blur-3xl" />
          <PosterImage movie={movie} eager className="relative aspect-[3/4] w-32 shrink-0 rounded-lg shadow-2xl ring-1 ring-white/15 sm:w-44" />
          <button
            onClick={onClose}
            aria-label="Close details"
            className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/80 text-lg transition hover:bg-black"
          >
            ✕
          </button>
          <div className="relative min-w-0 self-end pb-1">
            <h2 className="text-3xl font-black leading-tight sm:text-4xl">{movie.title}</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                onClick={() => onPlay(movie)}
                className="brand-gradient flex items-center gap-2 rounded px-6 py-2 font-black text-[#052e12] transition"
              >
                ▶ Play
              </button>
              <button
                onClick={() => onToggleMyList(movie)}
                className="rounded border border-neutral-400 px-5 py-2 font-semibold transition hover:border-white"
              >
                {inMyList ? '✓ In My List' : '+ My List'}
              </button>
            </div>
          </div>
        </div>
        <div className="p-6">
          <p className="flex flex-wrap items-center gap-3 text-sm text-neutral-300">
            <span className="font-semibold text-parrot-400">{movie.rating.toFixed(1)} Rating</span>
            <span>{movie.year}</span>
            <span>{movie.duration}</span>
            <span>{movie.genres.join(' · ')}</span>
          </p>
          <p className="mt-4 leading-relaxed text-neutral-200">{movie.description}</p>
        </div>
      </div>
    </div>
  );
}
