import { useEffect } from 'react';
import type { Movie } from '../types';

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
        <div className="relative aspect-video w-full">
          <img
            src={movie.posterUrl}
            alt={movie.title}
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-transparent to-transparent" />
          <button
            onClick={onClose}
            aria-label="Close details"
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/80 text-lg transition hover:bg-black"
          >
            ✕
          </button>
          <div className="absolute bottom-6 left-6 right-6">
            <h2 className="text-3xl font-black sm:text-4xl">{movie.title}</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                onClick={() => onPlay(movie)}
                className="flex items-center gap-2 rounded bg-white px-6 py-2 font-bold text-black transition hover:bg-white/80"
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
            <span className="font-semibold text-green-400">{movie.rating.toFixed(1)} Rating</span>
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
