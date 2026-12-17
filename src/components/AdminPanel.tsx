import { useMemo, useState } from 'react';
import type { Movie } from '../types';
import { isValidHttpUrl } from '../lib/player';
import { newMovieId } from '../lib/storage';

interface AdminPanelProps {
  movies: Movie[];
  onChange: (movies: Movie[]) => void;
  onReset: () => void;
  onBackToSite: () => void;
  onLock: () => void;
  onChangePassword: (current: string, next: string) => Promise<string | null>;
}

interface FormState {
  title: string;
  year: string;
  genres: string;
  rating: string;
  duration: string;
  description: string;
  posterUrl: string;
  watchUrl: string;
  featured: boolean;
}

const emptyForm: FormState = {
  title: '',
  year: String(new Date().getFullYear()),
  genres: '',
  rating: '7.0',
  duration: '',
  description: '',
  posterUrl: '',
  watchUrl: '',
  featured: false,
};

const inputClass =
  'w-full rounded border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-white placeholder-neutral-500 outline-none focus:border-red-600';
const labelClass = 'mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-400';

export default function AdminPanel({
  movies,
  onChange,
  onReset,
  onBackToSite,
  onLock,
  onChangePassword,
}: AdminPanelProps) {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [filter, setFilter] = useState('');
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const submitPasswordChange = async () => {
    setError(null);
    setNotice(null);
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }
    const problem = await onChangePassword(currentPassword, newPassword);
    if (problem) {
      setError(problem);
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowPasswordForm(false);
    setNotice('Admin password changed.');
  };

  const visible = useMemo(
    () =>
      movies.filter((m) => m.title.toLowerCase().includes(filter.trim().toLowerCase())),
    [movies, filter],
  );

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const startEdit = (movie: Movie) => {
    setEditingId(movie.id);
    setError(null);
    setNotice(null);
    setForm({
      title: movie.title,
      year: String(movie.year),
      genres: movie.genres.join(', '),
      rating: String(movie.rating),
      duration: movie.duration,
      description: movie.description,
      posterUrl: movie.posterUrl,
      watchUrl: movie.watchUrl,
      featured: Boolean(movie.featured),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError(null);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const title = form.title.trim();
    const watchUrl = form.watchUrl.trim();
    const year = Number(form.year);
    const rating = Number(form.rating);

    if (!title) return setError('Title is required.');
    if (!watchUrl || !isValidHttpUrl(watchUrl))
      return setError('Watch / backlink URL must be a valid http(s) link.');
    if (form.posterUrl.trim() && !isValidHttpUrl(form.posterUrl))
      return setError('Poster URL must be a valid http(s) link, or left empty.');
    if (!Number.isInteger(year) || year < 1888 || year > 2100)
      return setError('Year must be between 1888 and 2100.');
    if (Number.isNaN(rating) || rating < 0 || rating > 10)
      return setError('Rating must be a number between 0 and 10.');

    const movie: Movie = {
      id: editingId ?? newMovieId(),
      title,
      year,
      genres: form.genres.split(',').map((g) => g.trim()).filter(Boolean),
      rating,
      duration: form.duration.trim() || '—',
      description: form.description.trim(),
      posterUrl: form.posterUrl.trim(),
      watchUrl,
      featured: form.featured,
    };

    if (editingId) {
      onChange(movies.map((m) => (m.id === editingId ? movie : m)));
      setNotice(`"${title}" updated. It is live on the front end now.`);
    } else {
      onChange([movie, ...movies]);
      setNotice(`"${title}" added. It is live on the front end now.`);
    }
    setEditingId(null);
    setForm(emptyForm);
    setError(null);
  };

  const remove = (movie: Movie) => {
    if (!window.confirm(`Delete "${movie.title}" from the catalog?`)) return;
    onChange(movies.filter((m) => m.id !== movie.id));
    if (editingId === movie.id) cancelEdit();
    setNotice(`"${movie.title}" deleted.`);
  };

  const reset = () => {
    if (!window.confirm('Reset the catalog to the original seed movies? Your changes will be lost.'))
      return;
    onReset();
    cancelEdit();
    setNotice('Catalog reset to the seed movies.');
  };

  return (
    <main className="mx-auto max-w-[1600px] px-4 pb-16 pt-24 sm:px-8">
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="text-3xl font-black">
          Admin <span className="text-red-600">Panel</span>
        </h1>
        <span className="text-sm text-neutral-400">{movies.length} movies in catalog</span>
        <div className="ml-auto flex flex-wrap gap-2">
          <button
            onClick={onBackToSite}
            className="rounded border border-neutral-600 px-4 py-2 text-sm font-semibold transition hover:border-white"
          >
            Back to site
          </button>
          <button
            onClick={() => setShowPasswordForm((v) => !v)}
            className="rounded border border-neutral-600 px-4 py-2 text-sm font-semibold transition hover:border-white"
          >
            Change password
          </button>
          <button
            onClick={onLock}
            className="rounded border border-neutral-600 px-4 py-2 text-sm font-semibold transition hover:border-white"
          >
            Lock
          </button>
          <button
            onClick={reset}
            className="rounded border border-neutral-600 px-4 py-2 text-sm font-semibold transition hover:border-white"
          >
            Reset catalog to seed
          </button>
        </div>
      </div>

      {showPasswordForm && (
        <div className="mt-6 grid gap-4 rounded-xl border border-neutral-800 bg-neutral-950 p-5 sm:grid-cols-3">
          <div>
            <label className={labelClass} htmlFor="mf-current-password">Current password</label>
            <input
              id="mf-current-password"
              type="password"
              autoComplete="current-password"
              className={inputClass}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="mf-new-password">New password</label>
            <input
              id="mf-new-password"
              type="password"
              autoComplete="new-password"
              className={inputClass}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="mf-confirm-password">Confirm new password</label>
            <input
              id="mf-confirm-password"
              type="password"
              autoComplete="new-password"
              className={inputClass}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <div className="flex gap-2 sm:col-span-3">
            <button
              type="button"
              onClick={submitPasswordChange}
              className="rounded bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Save new password
            </button>
            <button
              type="button"
              onClick={() => setShowPasswordForm(false)}
              className="rounded border border-neutral-600 px-4 py-2 text-sm font-semibold transition hover:border-white"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      <p className="mt-2 max-w-3xl text-sm text-neutral-400">
        Paste a watch / backlink URL for each movie — YouTube, Vimeo, a direct .mp4/.webm file,
        or any embeddable watch page. Pressing Play on the front end opens that link in the
        in-site player. Changes save in this browser (localStorage) and appear immediately.
      </p>

      {error && (
        <p className="mt-4 rounded border border-red-800 bg-red-950/60 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      )}
      {notice && (
        <p className="mt-4 rounded border border-green-800 bg-green-950/60 px-4 py-3 text-sm text-green-200">
          {notice}
        </p>
      )}

      <form
        onSubmit={submit}
        className="mt-6 grid gap-4 rounded-xl border border-neutral-800 bg-neutral-950 p-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        <h2 className="text-lg font-bold sm:col-span-2 lg:col-span-3">
          {editingId ? 'Edit movie' : 'Add a movie'}
        </h2>
        <div>
          <label className={labelClass} htmlFor="mf-title">Title *</label>
          <input id="mf-title" className={inputClass} value={form.title}
            onChange={(e) => set('title', e.target.value)} placeholder="Movie title" />
        </div>
        <div>
          <label className={labelClass} htmlFor="mf-year">Year</label>
          <input id="mf-year" className={inputClass} type="number" value={form.year}
            onChange={(e) => set('year', e.target.value)} />
        </div>
        <div>
          <label className={labelClass} htmlFor="mf-genres">Genres (comma separated)</label>
          <input id="mf-genres" className={inputClass} value={form.genres}
            onChange={(e) => set('genres', e.target.value)} placeholder="Horror, Thriller" />
        </div>
        <div>
          <label className={labelClass} htmlFor="mf-rating">Rating (0–10)</label>
          <input id="mf-rating" className={inputClass} type="number" step="0.1" min="0" max="10"
            value={form.rating} onChange={(e) => set('rating', e.target.value)} />
        </div>
        <div>
          <label className={labelClass} htmlFor="mf-duration">Duration</label>
          <input id="mf-duration" className={inputClass} value={form.duration}
            onChange={(e) => set('duration', e.target.value)} placeholder="1h 32m" />
        </div>
        <label className="flex items-end gap-2 pb-2 text-sm">
          <input type="checkbox" checked={form.featured}
            onChange={(e) => set('featured', e.target.checked)}
            className="h-4 w-4 accent-red-600" />
          Featured (hero banner candidate)
        </label>
        <div className="sm:col-span-2 lg:col-span-3">
          <label className={labelClass} htmlFor="mf-watch">Watch / backlink URL *</label>
          <input id="mf-watch" className={inputClass} value={form.watchUrl}
            onChange={(e) => set('watchUrl', e.target.value)}
            placeholder="https://www.youtube.com/watch?v=…  or  https://example.com/movie.mp4" />
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <label className={labelClass} htmlFor="mf-poster">Poster image URL</label>
          <input id="mf-poster" className={inputClass} value={form.posterUrl}
            onChange={(e) => set('posterUrl', e.target.value)}
            placeholder="https://example.com/poster.jpg" />
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <label className={labelClass} htmlFor="mf-desc">Description</label>
          <textarea id="mf-desc" className={inputClass} rows={3} value={form.description}
            onChange={(e) => set('description', e.target.value)}
            placeholder="Short description shown on the banner and details popup" />
        </div>
        <div className="flex gap-3 sm:col-span-2 lg:col-span-3">
          <button type="submit"
            className="rounded bg-red-600 px-6 py-2.5 font-bold text-white transition hover:bg-red-700">
            {editingId ? 'Save changes' : 'Add movie'}
          </button>
          {editingId && (
            <button type="button" onClick={cancelEdit}
              className="rounded border border-neutral-600 px-6 py-2.5 font-semibold transition hover:border-white">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="mt-10 flex flex-wrap items-center gap-4">
        <h2 className="text-xl font-bold">Catalog</h2>
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter by title…"
          className="w-56 rounded border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-sm outline-none focus:border-red-600"
        />
      </div>
      <ul className="mt-4 divide-y divide-neutral-800 rounded-xl border border-neutral-800">
        {visible.map((movie) => (
          <li key={movie.id} className="flex flex-wrap items-center gap-4 px-4 py-3">
            <img src={movie.posterUrl} alt="" className="h-16 w-11 rounded object-cover" loading="lazy" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">
                {movie.title}{' '}
                <span className="font-normal text-neutral-400">
                  ({movie.year}){movie.featured ? ' · Featured' : ''}
                </span>
              </p>
              <p className="truncate text-xs text-neutral-500">{movie.watchUrl}</p>
              <p className="text-xs text-neutral-500">
                {movie.genres.join(' · ')} · {movie.rating.toFixed(1)} · {movie.duration}
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => startEdit(movie)}
                className="rounded border border-neutral-600 px-4 py-1.5 text-sm font-semibold transition hover:border-white">
                Edit
              </button>
              <button onClick={() => remove(movie)}
                className="rounded border border-red-800 px-4 py-1.5 text-sm font-semibold text-red-400 transition hover:bg-red-950">
                Delete
              </button>
            </div>
          </li>
        ))}
        {visible.length === 0 && (
          <li className="px-4 py-8 text-center text-sm text-neutral-500">
            No movies match. Add one above.
          </li>
        )}
      </ul>
    </main>
  );
}
