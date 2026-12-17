export interface Movie {
  id: string;
  title: string;
  year: number;
  genres: string[];
  rating: number; // 0–10
  duration: string; // e.g. "1h 32m"
  description: string;
  posterUrl: string;
  /** Watch / backlink URL: YouTube, Vimeo, direct .mp4/.webm, or any embeddable watch page. */
  watchUrl: string;
  featured?: boolean;
}

export type View = 'home' | 'movies' | 'mylist' | 'admin';
