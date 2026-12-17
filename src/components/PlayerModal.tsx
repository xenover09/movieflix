import { useEffect, useState } from 'react';
import type { Movie } from '../types';
import { toPlayerSource } from '../lib/player';

interface PlayerModalProps {
  movie: Movie;
  onClose: () => void;
}

export default function PlayerModal({ movie, onClose }: PlayerModalProps) {
  const source = toPlayerSource(movie.watchUrl);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-3 sm:p-8">
      <div className="w-full max-w-5xl">
        <div className="mb-3 flex items-center justify-between gap-4">
          <h2 className="truncate text-lg font-bold sm:text-xl">
            {movie.title} <span className="font-normal text-neutral-400">({movie.year})</span>
          </h2>
          <button
            onClick={onClose}
            aria-label="Close player"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-800 text-lg transition hover:bg-neutral-700"
          >
            ✕
          </button>
        </div>
        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black shadow-2xl ring-1 ring-parrot-500/30">
          {loading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black">
              <span className="h-10 w-10 animate-spin rounded-full border-4 border-neutral-700 border-t-parrot-500" />
              <p className="text-sm text-neutral-300">Loading {movie.title}…</p>
            </div>
          )}
          {source.kind === 'video' ? (
            <video src={source.src} controls autoPlay className="h-full w-full" onCanPlay={() => setLoading(false)} />
          ) : (
            <iframe
              src={source.src}
              title={movie.title}
              onLoad={() => setLoading(false)}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          )}
        </div>
        <p className="mt-3 text-xs text-neutral-500">
          If the video does not start, the host may block embedding.{' '}
          <a
            href={movie.watchUrl}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-parrot-400 underline hover:text-parrot-300"
          >
            Open the watch link directly
          </a>
          .
        </p>
      </div>
    </div>
  );
}
