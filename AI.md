# AI-Assisted Workflow

## Tool

**GitHub Copilot** (Claude Sonnet 4.6 and Claude Opus 4.6) running inside VS Code as an agentic coding assistant,
used alongside manual coding and design decisions by the developer.

---

## Approach

A collaborative, iterative workflow: the developer drove architecture decisions, reviewed every
generated output, and made targeted manual edits when the agent output needed adjustment.
Copilot was used mainly to accelerate boilerplate, test scaffolding, and CSS work.

Typical loop:
1. Developer sketches the intent (what the feature should do, what the API shape should look like)
2. Copilot generates a first draft
3. Developer reviews, spots issues, and either edits manually or gives corrective feedback
4. Repeat until the output matches the vision

---

## Phases

### 1. Project Scaffolding
Developer chose the monorepo layout (npm workspaces), the Express + Vite split, and the
TypeScript config strategy. Copilot generated the boilerplate (package.json files, tsconfig,
Vite proxy config). Developer reviewed and adjusted the workspace scripts.

### 2. Map Parser (`mapParser.ts`)
Developer defined the tile character set and the `ParsedMap` type shape.
Copilot drafted the parsing loop; developer added the ragged-line handling and verified
correctness against `map.ascii` by hand.

### 3. Booking Service (`bookingService.ts`)
Developer decided on the in-memory `Map<cabanaId, boolean>` approach and the validation
rule (room + name must match a guest in `bookings.json`).
Copilot wrote the service; developer confirmed the edge cases (double-booking, unknown guest).

### 4. REST API Routes
Developer specified both endpoints (`GET /api/map`, `POST /api/cabanas/:id/book`) and the
response shapes. Copilot implemented the route handlers and error responses.

### 5. Path Tile Rotation (`pathResolver.ts`)
Developer designed the neighbour-bitmask approach and enumerated the five path variants.
Copilot wrote the initial rotation mapping.

**Bug fix:** After checking the rendered map in the browser, the developer spotted that
corners and splits were rotated incorrectly. Developer inspected the PNG assets to determine
their base orientations, then guided Copilot to correct the rotation table for all affected
variants. Tests were updated accordingly.

### 6. React Frontend
Developer laid out the component hierarchy (`App → ResortMap → MapTile`, modals as siblings).
Copilot generated the component skeletons. Developer wired up the booking flow and
confirmation state transitions manually, then used Copilot to fill in repetitive JSX.

### 7. CSS / Visual Polish
Developer chose the parchment aesthetic to match the dark-outline icon assets and specified
the design direction. Copilot generated the initial CSS; developer tuned colours, spacing,
and the booked-cabana overlay (grayscale + sepia + `::after` ✕) iteratively.
Other polish items (loading skeleton shimmer, error card, map legend) followed the same pattern.

### 8. Automated Tests
Developer identified the test boundaries and wrote the first test cases manually to set the
pattern. Copilot generated the remaining tests for the four server modules and four client
components. Developer reviewed assertions and added missing edge-case coverage.

### 9. Developer Experience
Developer requested a single `npm run dev` command and the `./run.sh` entry point.
Copilot suggested `concurrently` and drafted the shell script; developer adjusted the
argument-forwarding logic for `--map` / `--bookings`.

### 10. Deliverables
Copilot wrote the `README.md` prose (design decisions paragraph) and the `AI.md` outline.

---

## Stats (approximate)

| Metric | Value |
|--------|-------|
| Copilot chat turns | ~60 |
| Files where Copilot wrote first draft | ~20 |
| Files with significant manual edits | ~8 |
| Tests passing | 71 / 71 |

---

## What Worked Well

- Using Copilot for boilerplate and test scaffolding saved a lot of time without sacrificing
  control over the architecture.
- Visual debugging (looking at the PNG assets directly) was the fastest way to diagnose the
  rotation bug — no amount of reading code would have surfaced that as quickly.
- Keeping prompts short and architecture-focused ("give me a booking service that validates
  room + guest name against a JSON file") produced cleaner output than open-ended requests.

## Trade-offs / Limitations

- Copilot occasionally added unnecessary abstractions; needed a few "keep it simple" nudges.
- Binary file output (screenshot.png) required a manual workaround — Copilot cannot write
  binary directly, so a PowerShell decode step was needed.
- Generated CSS needed multiple review passes; colours and spacing rarely matched the vision
  on the first attempt.
