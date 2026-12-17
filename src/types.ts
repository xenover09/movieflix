export interface Movie {
  id: string;
  title: string;
  year: number;
  genres: string[];
  rating: number; // 0–10
  duration: string; // e.g. "1h 32m"
  description: string;
  posterUrl: string;
  /**
   * Background thumbnail (backdrop) shown behind the hero banner and the
   * details popup, separate from the poster — like Netflix. May be a remote
   * URL or an uploaded image stored as a data URL. Empty = gradient glow.
   */
  backdropUrl?: string;
  /** Watch / backlink URL: YouTube, Vimeo, direct .mp4/.webm, or any embeddable watch page. */
  watchUrl: string;
  featured?: boolean;
}

export type View = 'home' | 'movies' | 'mylist' | 'admin';
