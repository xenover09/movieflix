# MovieFlix

A Netflix-style movie website with an admin panel. Browse a catalog of movies
in a dark, Netflix-like UI — hero banner, Trending row, genre rows, search,
and My List — and manage the whole catalog yourself from the built-in
**Admin panel**, where every movie gets a watch/backlink URL that plays
directly inside the site when you press **Play**.

Built with React 18 + TypeScript + Vite + Tailwind CSS. No backend needed:
the catalog and My List persist in the browser's `localStorage`, so it runs
on any static host (Netlify, GitHub Pages, Vercel…).

The seed catalog contains 30 public-domain / open-license classics
(Nosferatu, His Girl Friday, Detour, Carnival of Souls, …) streaming from the
Internet Archive, so everything plays out of the box.

## Run locally

Requirements: Node.js 18+ and npm.

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

## Build for production

```bash
npm run build
```

This type-checks the project and outputs a static site to `dist/`.
Preview the production build locally with:

```bash
npm run preview
```

## Deploy free on Netlify

1. Push this repo to GitHub.
2. On [netlify.com](https://www.netlify.com), choose **Add new site →
   Import an existing project** and pick this repository.
3. Build command: `npm run build` · Publish directory: `dist`
4. Deploy. No environment variables are needed.

The same `dist/` folder also works on GitHub Pages, Vercel, Cloudflare
Pages, or any static file host.

## Admin panel & backlinks

Click the red **Admin** button in the top bar.

- **Add a movie:** title, year, genres, rating, duration, description,
  poster image URL, and the **watch / backlink URL**.
- **Edit / delete** any existing movie, or **reset** the catalog back to
  the seed movies.
- Changes save instantly in `localStorage` and appear on the front end
  immediately. (Because storage is per-browser, each visitor sees the seed
  catalog plus their own edits; to change the catalog for everyone, edit
  `src/data/seedMovies.ts` and redeploy.)

Supported watch/backlink types — Play opens them in the in-site player:

| Link type | Example |
| --- | --- |
| YouTube | `https://www.youtube.com/watch?v=VIDEO_ID` or `https://youtu.be/VIDEO_ID` |
| Vimeo | `https://vimeo.com/123456789` |
| Direct video file | `https://example.com/movie.mp4` (`.mp4`, `.webm`, `.mov`) |
| Internet Archive | `https://archive.org/details/IDENTIFIER` or `…/embed/IDENTIFIER` |
| Any embeddable watch page | `https://example.com/watch/123` (loaded in an iframe) |

Note: some sites block being embedded in an iframe; for those, the player
shows a direct link to open the watch page instead.

Only add content you have the right to share.

## Project structure

```
src/
  App.tsx                  Views, search, genre filter, My List wiring
  types.ts                 Movie type
  data/seedMovies.ts       Seed catalog (30 public-domain classics)
  lib/storage.ts           localStorage load/save/reset helpers
  lib/player.ts            Watch/backlink URL -> playable source conversion
  components/
    Navbar.tsx             Logo, nav links, search, Admin button
    Hero.tsx               Featured banner with Play / More Info
    MovieRow.tsx           Horizontal scrolling row
    MovieCard.tsx          Poster card with Play / + My List
    DetailsModal.tsx       More Info popup
    PlayerModal.tsx        In-site video player
    AdminPanel.tsx         Add / edit / delete / reset catalog
```

## License

MIT. Seed movies are public-domain / open-license works hosted by the
Internet Archive; posters and streams remain the property of their
respective archives.
