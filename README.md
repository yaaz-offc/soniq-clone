# Soniq

**Clone Hackathon build** — an original, local-first music player demo built with Next.js, TypeScript, Tailwind CSS, and Zustand.

Soniq is a design-and-engineering exercise: browse a small original catalog, search it live, build a library and playlists, and play generated audio loops through one persistent player. It has no backend, accounts, uploads, or real streaming. Everything runs in the browser and saved state stays in `localStorage`.

> Soniq is an independent demo. It is not affiliated with or endorsed by Spotify, and it contains no Spotify assets, logos, or catalog data. The UI follows familiar music-app patterns, but all branding, copy, cover art, and audio are original to this project.

**Live demo:** https://soniq-clone.vercel.app/

## Screenshots

All screenshots were captured from the production build (`next build` + `next start`) in Chromium at **1440×900** and **390×844**. The small “Freebuff” pill at the top-left of each screenshot is the preview host overlay, not part of the app; the host also overlays it slightly over the Soniq wordmark on mobile.

### Desktop — 1440×900

![Soniq home at 1440px](docs/screenshots/desktop-home.png)

![Soniq search results at 1440px](docs/screenshots/desktop-search.png)

![Soniq library at 1440px](docs/screenshots/desktop-library.png)

![Soniq album detail at 1440px](docs/screenshots/desktop-album.png)

![Soniq Now Playing page at 1440px](docs/screenshots/desktop-now-playing.png)

![Soniq profile at 1440px](docs/screenshots/desktop-profile.png)

![Soniq profile top tracks and artists at 1440px](docs/screenshots/desktop-profile-tracks.png)

![Soniq profile details and listening snapshot at 1440px](docs/screenshots/desktop-profile-about.png)

### Mobile — 390×844

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/mobile-home.png" width="230" alt="Soniq home at 390px" /></td>
    <td align="center"><img src="docs/screenshots/mobile-search.png" width="230" alt="Soniq search results at 390px" /></td>
    <td align="center"><img src="docs/screenshots/mobile-library.png" width="230" alt="Soniq library at 390px" /></td>
  </tr>
  <tr>
    <td align="center">Home</td>
    <td align="center">Search</td>
    <td align="center">Library</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/mobile-album.png" width="230" alt="Soniq album detail at 390px" /></td>
    <td align="center"><img src="docs/screenshots/mobile-profile.png" width="230" alt="Soniq profile at 390px" /></td>
    <td align="center"><img src="docs/screenshots/mobile-now-playing-sheet.png" width="230" alt="Soniq Now Playing sheet at 390px" /></td>
  </tr>
  <tr>
    <td align="center">Album detail</td>
    <td align="center">Profile</td>
    <td align="center">Now Playing sheet</td>
  </tr>
</table>

## Features

- **Home** — time-aware greeting, hero card, horizontal “Recently played” rail, editorial “Made for you” playlists, album shelf, and footer label.
- **Search** — live, case-insensitive search across tracks, playlists, artists, and albums; result counts; All / Playlists / Artists / Albums filters; “Show all tracks” toggle; eight browse-category tiles; clear search and a no-results state.
- **Library** — Playlists / Artists / Albums tabs with live counts and roving keyboard focus; saved editorial playlists and albums; liked tracks; user-created playlists; remove saved items; create-playlist modal with validation; delete confirmation; empty states.
- **Playlists** — create from the Library header, the Profile page, or any track’s three-dot menu; add a track to an existing playlist or start a new playlist with that track; remove tracks from a user playlist; “already added” state in the menu.
- **Collection pages** — album and playlist detail views with cover art, description, owner, track count, total duration, Play, Save to Library, and track rows with like and three-dot menus.
- **Player** — one shared `<audio>` element; play/pause, previous/next, 5-second seeking, progress slider, volume slider, mute, shuffle, and repeat off/all/one. Previous restarts the current track when more than 3 seconds in. End of queue with repeat off stops cleanly at the start of the current track.
- **Now Playing** — desktop side panel (420 px wide, above the 96 px player bar), a full `/now-playing` page, and a full-screen mobile sheet. All show cover art, track info, transport, progress, volume, and the Up Next queue.
- **Profile** — a Spotify-style local demo profile opened from the avatar in the top bar (see below).
- **Feedback** — toast notifications for saves, likes, playlist changes, deletions, and audio errors; a live region announces them.
- **Resilience** — corrupt or wrong-shape saved data falls back to safe defaults; a missing audio file shows an error toast and leaves the rest of the app usable.

### Profile page (`/profile`)

The avatar in the top bar links to a Spotify-style demo profile for the fictional **Rowan Vale** (`@rowan.vale`, initials `RV`, plan `Soniq Free`). It includes:

- A generated banner, overlapping round avatar, name, handle, bio, location (Portland, Oregon), join date (March 2024), plan badge, and a **Demo profile** badge.
- Stat chips: **Public playlists** (live count), **Followers 248**, **Following 91**.
- **Public playlists** — combines playlists you made with editorial playlists you saved to your library.
- **Top tracks this month** — liked tracks first (newest first), otherwise recent plays, otherwise catalog tracks; up to five rows with play, like, and menu actions.
- **Artists in your rotation** — derived from your liked tracks, saved albums, playlists, and recent plays, with a catalog fallback.
- **About Rowan** — Plan, Username, Location, Member since, Contact (`rowan.vale@example.com`), and Profile visibility (`Public demo profile`).
- **Listening snapshot** — live counts for liked tracks, saved albums, public playlists, and artists in rotation.
- Explicit **Local preview. Soniq v1.0 has no sign-in. This profile is a demo and does not send data anywhere.** note.

Profile fields are fictional constants in `lib/profile.ts`; only the counts are read from local browser state. There is no sign-in, editing, avatar upload, or network request.

## Routes

| Route | Description |
| --- | --- |
| `/` | Home: greeting, recently played rail, editorial playlists, album shelf |
| `/search` | Live search, filters, browse categories, no-results state |
| `/library` | Saved playlists, saved albums, artists, liked tracks, user playlists |
| `/album/[id]` | Album detail for the four catalog albums |
| `/playlist/[id]` | Editorial playlist detail; user-created playlist IDs resolve on the client after hydration |
| `/now-playing` | Full-page player with Up Next queue |
| `/profile` | Spotify-style local demo profile |
| unmatched paths | Not-found view with a “Back to Home” link |
| runtime errors | Error boundary with “Try again” (saved state is kept) |

## Keyboard shortcuts

| Keys | Action |
| --- | --- |
| `Space` | Play / pause (ignored when a button, link, tab, switch, or menu item already handles Space) |
| `ArrowLeft` / `ArrowRight` | Seek back / forward 5 seconds |
| `Shift` + `ArrowLeft` / `ArrowRight` | Previous / next track |
| `M` | Mute / unmute |

Shortcuts are ignored while typing in an `input`, `textarea`, `select`, or content-editable element, and when `Ctrl`, `Meta`, or `Alt` is held.

## Getting started

Requirements: Node.js 20.9+ (Next.js 16 requirement) and npm. Python 3 is only needed if you want to regenerate the audio files.

```bash
npm install
npm run dev          # http://localhost:3000
```

Production build:

```bash
npm run typecheck
npm run build
npm run start        # http://localhost:3000
```

Optional audio regeneration (standard-library Python only, no pip packages):

```bash
npm run generate:audio   # writes six WAV loops into public/audio/
```

The generated WAV files are already included in `public/audio/`, so audio generation is optional.

## Deployment

Soniq is deployed on Vercel as a static Next.js build with no environment variables. Vercel detects Next.js from `package.json`. The default build command is `npm run build` and the default install command is `npm install`.

Every push to `main` redeploys the live site at https://soniq-clone.vercel.app/. GitHub Actions runs the same typecheck and production build on each push and pull request (`.github/workflows/ci.yml`).

## Tech stack

- **Next.js 16.5.3** (App Router, Turbopack) and **React 19.3.1**
- **TypeScript 5.9.3**
- **Tailwind CSS 4.3.5** with design tokens in `app/globals.css`
- **Zustand 5.1** with `persist` middleware for player and library state
- **lucide-react 1.94** for icons
- **next/font** Inter for typography
- No backend, database, auth provider, upload service, analytics, or streaming service

## Project structure

```text
app/                 App Router pages, layout, globals.css, not-found, error boundary
  album/[id]/        Album detail route
  playlist/[id]/     Editorial and user playlist route
  library/           Library route
  now-playing/       Full-page player route
  profile/           Demo profile route
  search/            Search route
components/          UI components (Sidebar, TopBar, PlayerBar, TrackRow, TrackMenu,
                     NowPlaying, ProfileView, LibraryView, SearchView, Modal, Card, …)
hooks/               Audio controller, keyboard shortcuts, store hydration
lib/                 Catalog helpers, types, formatting, cover themes, storage wrapper, profile data
store/               playerStore, libraryStore, uiStore
 data/               tracks.json, albums.json, playlists.json, artists.json
public/audio/        Six generated WAV loops
scripts/             generate_audio.py
 docs/screenshots/    Desktop and mobile screenshots used in this README
```

## Data, audio, and original assets

- **Catalog:** 16 original tracks, 4 albums, 4 editorial playlists, and 4 artists, stored as local JSON in `data/`.
- **Audio:** six original WAV loops generated by `scripts/generate_audio.py` (24–36 seconds each) and mapped across the 16 tracks. No external audio is fetched.
- **Cover art:** original SVG/CSS art generated from per-item color themes in `components/CoverArt.tsx` and `lib/covers.ts`. No image files are downloaded.
- **Icons:** Lucide icons only.
- **Branding:** Soniq wordmark, logo, copy, and the Rowan Vale profile are original to this build. No Spotify assets or catalog data are used.

## Persistence and saved data

State is stored in `localStorage` under Soniq-prefixed keys:

| Key | Store | Saved fields |
| --- | --- | --- |
| `soniq-player-v1` | Player | current track, progress, duration, volume, muted, queue, queue index, shuffle on/off, repeat mode, recent tracks |
| `soniq-library-v1` | Library | saved playlist IDs, saved album IDs, liked track IDs, user playlists (name, track IDs, created date, cover theme) |

- Default library on a fresh browser: saved playlists **Signal Sessions** and **Slow Sunday**, saved album **Afterglow Arcade**, no liked tracks, no user playlists.
- `isPlaying` and shuffle order are never persisted. A restored session always loads paused with the Play button showing, even if the previous session was playing.
- Keys are written when the related state changes; missing keys simply use defaults.
- Saved data is validated on load. Unknown IDs are dropped, duplicates are removed, invalid numbers are clamped or reset, bad user playlists are skipped, and bad playlist IDs are regenerated. Invalid JSON is removed by the storage wrapper so the app starts from defaults.
- Storage access is wrapped so blocked storage or quota errors do not crash the app.
- State is per browser profile; there is no cross-tab or cross-device sync. Old pre-rename storage keys are ignored.

## Responsive behavior and accessibility

- **Desktop (≥768 px):** 240 px sidebar, fluid main column, 96 px player bar. At 1440 px the main column is 1200 px wide.
- **Mobile (<768 px):** sidebar and desktop player bar are hidden; a 64 px top bar, fixed bottom navigation (Home / Search / Library), and a 64 px mini player above the navigation are shown. The Now Playing panel becomes a full-screen sheet.
- **Touch targets:** visible interactive controls are at least 44×44 px at 390 px, including mini-player buttons, track-row like/menu buttons, tabs, chips, and modal buttons.
- **Long text:** card titles and row titles truncate with ellipsis; profile detail values truncate with a `title` tooltip; long titles do not cause horizontal page overflow.
- **Accessibility:** semantic landmarks, skip link, visible `:focus-visible` outline (2 px white with offset), labelled icon buttons, labelled range sliders with value text, `aria-current` navigation state, tablist with roving focus, modal focus trap with Escape close and focus restore, live toast region, and `prefers-reduced-motion` CSS that disables animations and smooth scrolling.

## Edge cases handled

- Empty library, empty playlist, no search results, and no-results filter states each have a clear message and next action.
- Unknown top-level routes render the not-found view; invalid album/playlist IDs render the not-found state.
- Corrupt JSON, wrong field types, unknown IDs, duplicate IDs, and out-of-range values in saved state fall back safely.
- Missing or unreadable audio shows `Can't play "<track>". The audio file is missing or unreadable.` as an error toast, stops playback, and leaves navigation and other controls usable.
- End of queue with repeat off stops cleanly; repeat all wraps; repeat one restarts the track; shuffle visits each queue track once before stopping with repeat off.
- Keyboard shortcuts do not fire while typing or when a focused control handles Space itself.
- The first client render shows a page skeleton while stores hydrate.

## Verification

Final checks on this build:

- `npm run typecheck` — passed.
- `npm run build` — passed (Next.js 16.5.3, 16 static pages generated).
- Production server (`next start`) — home, profile, and unknown-route responses checked; unknown top-level route returns HTTP 404 with the not-found view.
- Browser checks were run in Chromium at **1440×900** and **390×844**, in development and against the production build.

### Passed in the browser

- **Rename to Soniq:** brand, page titles, footer label (`Clone Hackathon build · Soniq v1.0`), profile copy, and storage keys (`soniq-player-v1`, `soniq-library-v1`); a source search found no remaining old-name references.
- **Home:** greeting, cards, recently played rail, section headings, footer, no unnamed buttons, no horizontal overflow.
- **Search:** live results for `dream` (8 results across Tracks, Playlists, Artists, Albums), All/Playlists/Artists/Albums filters, `Show all 16 tracks` / `Show fewer tracks`, no-results state for `zzzz`, Clear search restoring the eight browse categories.
- **Library:** tab counts and switching, roving focus with arrow keys, removing saved playlists and album, empty-library state, create-playlist modal (focus, empty-name validation, success), switching to Playlists after creation, add track via track menu, create playlist from a track menu, remove track from a playlist, delete confirmation (Cancel keeps, Delete removes), empty user-playlist state.
- **Collection pages:** album detail (title, owner, description, track count, duration, Save toggle, rows, Play), editorial playlist detail (owner `Soniq Editorial`, 6 tracks, Save/unsave persistence), user playlist detail in both dev and production.
- **Profile:** hero, badges, stats, public playlists, top tracks fallback, artists, About details, listening snapshot, live count updates after liking a track, demo/local-preview labels, no unnamed buttons, no horizontal overflow at either width.
- **Player and persistence:** real-click play/pause; Space and M shortcuts; shortcuts ignored while typing in the search input; mouse click on the progress slider set `0:12 of 0:24`; like/save toggles persisted; reload restored current track, queue, progress, and volume while staying paused with the Play button; no autoplay after restore.
- **Earlier playback pass in this build:** previous/next, Shift+Arrow track changes, arrow-key seeking, volume and mute controls, row-click queue order, repeat off/all/one, shuffle visiting every track once, and end-of-queue behavior were checked in the browser before the rename and persistence changes; the underlying player logic was not changed afterward.
- **Now Playing:** desktop side panel (420 px wide, bottom 96 px above the player, focus trap, Escape closes and restores focus), full `/now-playing` page, and mobile sheet (full 390×844 viewport, close button focused, transport and Up Next present, no touch target under 44 px, no horizontal overflow after the sheet scroller fix).
- **Mobile layout:** sidebar and desktop player hidden, bottom navigation with three 64 px links and correct `aria-current`, mini player 64 px high above the navigation, no horizontal page overflow on Home, Search, Library, Album, Profile, or Now Playing, two-column card grids, no visible interactive target under 44 px (the visually clipped skip link is excluded), and ellipsis truncation on card titles.
- **Edge cases:** first-load skeleton is present in server HTML; corrupt JSON keys fall back to defaults without an error screen; wrong-shape saved data is sanitized (invalid IDs dropped, volume clamped, shuffle preserved, `isPlaying` ignored, bad playlist IDs regenerated); missing audio file shows the error toast and keeps the app usable, then playback works again after the file is restored; unknown top-level route shows the not-found view with a 44 px “Back to Home” link.

### Not checked

- Real touch hardware or touch dragging on sliders. Sliders are native range inputs with `touch-action: pan-y`; pointer seeking was verified with a real mouse click, and touch target sizes were measured, but no physical touch device was used.
- A real screen reader (VoiceOver, NVDA, or similar). Semantics, labels, focus behavior, and live regions were inspected in the DOM and via keyboard input, not with assistive technology.
- Firefox and Safari. Only Chromium was tested.
- `prefers-reduced-motion` emulation in the browser. The CSS rules were inspected, but the media query was not toggled during a browser run.
- The error boundary UI was not triggered in the browser (no deliberate render throw was added). The file builds and is part of the app; corrupt saved state is handled before it.
- Mobile screenshots use Chromium viewport emulation with classic scrollbars; real mobile overlay scrollbars and browser chrome will differ slightly.

## Known limitations

- No accounts, sign-in, profile editing, avatar upload, followers/following actions, or social features. The profile is a fictional local preview.
- No backend, database, uploads, or real streaming. The catalog is 16 original demo tracks with six short generated loops.
- Saved state lives only in this browser’s `localStorage`; clearing site data resets it, and there is no cross-tab or cross-device sync.
- No drag-to-reorder for playlists or the queue, no lyrics, no search history, no PWA/offline mode, and no automated test suite.
- The Next.js dev server may show its own development indicator; production screenshots were captured from `next start`.

## AI assistance and credits

Built for the **Clone Hackathon** with AI coding assistance (Freebuff / Buffy) for implementation, debugging, browser verification, and documentation. All Soniq code, copy, demo profile details, generated audio, and cover art were created for this build. Third-party libraries (Next.js, React, Tailwind CSS, Zustand, lucide-react) remain under their respective licenses.

**Clone Hackathon build** · Soniq v1.0
