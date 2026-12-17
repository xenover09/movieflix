import type { View } from '../types';

interface NavbarProps {
  view: View;
  onNavigate: (view: View) => void;
  search: string;
  onSearch: (value: string) => void;
}

export default function Navbar({ view, onNavigate, search, onSearch }: NavbarProps) {
  const linkClass = (target: View) =>
    `text-sm transition hover:text-neutral-300 ${view === target ? 'font-semibold text-white' : 'text-neutral-400'}`;

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-gradient-to-b from-black/90 via-black/70 to-transparent">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-8">
        <button
          onClick={() => onNavigate('home')}
          className="text-2xl font-black tracking-tight text-red-600"
        >
          MovieFlix
        </button>
        <nav className="flex items-center gap-4">
          <button className={linkClass('home')} onClick={() => onNavigate('home')}>
            Home
          </button>
          <button className={linkClass('movies')} onClick={() => onNavigate('movies')}>
            Movies
          </button>
          <button className={linkClass('mylist')} onClick={() => onNavigate('mylist')}>
            My List
          </button>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search titles…"
            className="w-40 rounded border border-neutral-600 bg-black/70 px-3 py-1.5 text-sm text-white placeholder-neutral-400 outline-none transition focus:w-56 focus:border-white sm:w-48"
          />
          <button
            onClick={() => onNavigate('admin')}
            className={`rounded px-4 py-1.5 text-sm font-semibold text-white transition ${
              view === 'admin' ? 'bg-red-700' : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            Admin
          </button>
        </div>
      </div>
    </header>
  );
}
