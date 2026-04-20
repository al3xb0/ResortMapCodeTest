# Resort Cabana Map

An interactive resort map where guests can browse poolside cabana availability and book their spot — all from a single-page web app backed by a REST API.

![Resort Cabana Map screenshot](screenshot.png)

---

## Quick Start

```bash
./run.sh
```

Launches both the backend (Express, port 3001) and the built frontend (served by Express) in one shot.

**Custom map / bookings files:**

```bash
./run.sh --map map2.ascii --bookings bookings.json
```

Both flags are optional and default to `map.ascii` / `bookings.json` in the project root.

---

## Dev Mode

Starts the Vite dev server (hot-reload) and the Express backend in parallel with labelled output:

```bash
npm run dev
```

Frontend → http://localhost:5173  
API → http://localhost:3001


---

## Tests

```bash
npm test
```

Runs all tests across both workspaces (71 total: 52 server + 19 client).

| Suite | File | What it covers |
|-------|------|----------------|
| Server | `pathResolver.test.ts` | Path tile variant & rotation logic (18 tests) |
| Server | `bookingService.test.ts` | Booking rules, guest validation, availability (16 tests) |
| Server | `mapParser.test.ts` | ASCII map parsing, cabana ID assignment (10 tests) |
| Server | `api.test.ts` | REST endpoint behaviour (8 tests) |
| Client | `App.test.tsx` | Full booking flow, loading/error states (4 tests) |
| Client | `ResortMap.test.tsx` | Map grid rendering (4 tests) |
| Client | `MapTile.test.tsx` | Tile types, path rotation CSS, booked state (7 tests) |
| Client | `BookingModal.test.tsx` | Form validation, submission, error feedback (4 tests) |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js · Express · TypeScript |
| Frontend | React · Vite · TypeScript |
| Styling | Plain CSS (parchment theme) |
| Tests | Vitest + React Testing Library |
| Monorepo | npm workspaces · concurrently |


---

## Map Format

ASCII files use these characters:

| Char | Tile |
|------|------|
| `W` | Cabana (bookable) |
| `p` | Pool |
| `#` | Path |
| `c` | Chalet |
| `.` | Empty space |

Two sample maps are included: `map.ascii` (original, complex layout) and `map2.ascii` (simpler symmetric loop — good for testing all corner rotations).

The bookings file is a JSON array of `{ "room": "101", "guestName": "Alice Smith" }` entries. Cabana bookings are held in memory and reset on server restart.

---

## Design Decisions

**App-factory pattern** — `app.ts` exports a configured Express app separately from `index.ts` which binds to the port. This makes integration testing straightforward: tests import the app directly without opening a real socket.

**In-memory state** — The spec explicitly allows no persistent storage. A simple `Map<cabanaId, boolean>` in `bookingService.ts` is enough; it resets on restart, which is fine for a demo.

**Vite proxy** — The Vite dev server proxies `/api/*` → `localhost:3001`, so the frontend always hits the same origin in both dev and production. No CORS headers needed, no environment variables to manage.

**Server-side path resolution** — The `pathResolver` analyses each `#` tile's four neighbours and returns a `{ variant, rotation }` pair. Computing this on the server keeps the client dumb: it just renders the image at the specified CSS rotation. The five path variants (straight, corner, split, crossing, end) cover all topological cases.

**Optimistic UI** — After a successful booking the frontend marks the cabana unavailable immediately in local state before the re-fetch completes. This eliminates the visible flicker where the tile briefly reverts to available.

**Parchment theme** — The provided icon assets have a hand-drawn, dark-outline style that pairs naturally with a warm sandy background. CSS `filter: grayscale(1) opacity(0.4) sepia(0.3)` plus a `::after` ✕ overlay gives booked cabanas an unmistakeable visual treatment without adding extra DOM elements.
