
import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import type { Movie } from '../types';
import { toPlayerSource } from '../lib/player';

interface PlayerModalProps {
  movie: Movie;
  onClose: () => void;
}

export default function PlayerModal({ movie, onClose }: PlayerModalProps) {
  const source = toPlayerSource(movie.watchUrl);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  useEffect(() => {
    if (source.kind !== 'hls') return;

    const video = videoRef.current;
    if (!video) return;

    let hls: Hls | null = null;
    let cancelled = false;

    setLoading(true);
    setError('');

    if (Hls.isSupported()) {
      hls = new Hls();

      hls.on(Hls.Events.MEDIA_ATTACHED, () => {
        hls?.loadSource(source.src);
      });

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        if (!cancelled) setLoading(false);
        video.play().catch(() => {
          // Browser may require the user to press Play.
        });
      });

      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal && !cancelled) {
          setLoading(false);
          setError(
            'Stream could not be loaded. Check stream access and CORS permissions.'
          );
          hls?.destroy();
          hls = null;
        }
      });

      hls.attachMedia(video);
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = source.src;
      video.load();
    } else {
      setLoading(false);
      setError('HLS playback is not supported by this browser.');
    }

    return () => {
      cancelled = true;
      hls?.destroy();
      video.removeAttribute('src');
      video.load();
    };
  }, [source.kind, source.src]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-3 sm:p-8">
      <div className="w-full max-w-5xl">
        <div className="mb-3 flex items-center justify-between gap-4">
          <h2 className="truncate text-lg font-bold sm:text-xl">
            {movie.title}{' '}
            <span className="font-normal text-neutral-400">
              ({movie.year})
            </span>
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
              <p className="text-sm text-neutral-300">
                Loading {movie.title}…
              </p>
            </div>
          )}

          {error && (
            <div className="absolute inset-0 z-20 flex items-center justify-center p-6 text-center text-sm text-red-400">
              {error}
            </div>
          )}

          {source.kind === 'iframe' ? (
            <iframe
              src={source.src}
              title={movie.title}
              onLoad={() => setLoading(false)}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <video
              ref={videoRef}
              src={source.kind === 'video' ? source.src : undefined}
              controls
              autoPlay
              playsInline
              onCanPlay={() => setLoading(false)}
              onError={() => {
                setLoading(false);
                setError('Video could not be played. Check the media URL and server permissions.');
              }}
              className="h-full w-full"
            />
          )}
        </div>
      </div>
    </div>
  );
}
