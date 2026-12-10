# Office Pulse

[![CI](https://github.com/rudolfcodes/office-pulse/actions/workflows/ci.yml/badge.svg)](https://github.com/rudolfcodes/office-pulse/actions/workflows/ci.yml)

![Floor plan updating live as sensor events arrive in manual mode](docs/demo.gif)

A live office-occupancy floor plan: see at a glance which desks and meeting rooms are
free, occupied, booked or offline, updating in real time as sensor events arrive.
Frontend only, no backend: a built-in simulator plays the sensor network.

## Features

| Feature | Status |
|---|---|
| **F1: Live occupancy.** 24 desks in 3 zones and 3 meeting rooms, each with an anonymous presence sensor. Spaces show **Free**, **Occupied**, **Booked** or **Offline**. | ✅ Done |
| **F2: Desk booking.** Book one of today's hourly slots for a free desk. | Planned |
| **F3: Occupancy heatmap.** Average desk use per weekday and hour over the last 4 weeks. | Planned |

A space is **Offline** when its sensor has never sent an event, or has been silent for
10 minutes. Desk `D-C.08` has a dead sensor on purpose, so you can see this state.

## Quick start

```
npm install
npm run dev
```

Open [`http://localhost:5173`](http://localhost:5173). The simulator runs in **auto mode**:
it sends every space's state on start and again every 60 s (a heartbeat).

## Try it yourself: play the sensors (manual mode)

In manual mode the simulator sends nothing on its own. You send the sensor events
yourself from the browser console and watch the floor plan react.

1. Start the app with `npm run dev`.
2. Open [`http://localhost:5173/?sim=manual`](http://localhost:5173/?sim=manual).
   Every space starts **Offline**, because nothing has sent an event yet.
3. Open DevTools (F12) → **Console** and paste this helper:

   ```js
   const send = (spaceId, occupied) =>
     window.__simulator.emit({ type: 'occupancy', spaceId, occupied, at: new Date().toISOString() });
   ```

4. Send a few events: some occupied desks, the rest of zone A free, rooms mixed:

   ```js
   ['D-A.02', 'D-A.05', 'D-B.03', 'D-B.04', 'D-C.01', 'R-green'].forEach((id) => send(id, true));
   ['D-A.01', 'D-A.03', 'D-A.04', 'D-A.06', 'R-blue'].forEach((id) => send(id, false));
   ```

   The map now shows a mix of **Occupied**, **Free** and **Offline** (every space you
   didn't send).
5. Change one desk live:

   ```js
   send('D-A.01', true);
   ```

**Space ids:** desks `D-A.01` … `D-C.08` (zone, then number), rooms `R-blue`, `R-green`,
`R-orange`.

**Invalid events are ignored.** Every event is validated before it reaches the map, so a
typo in a space id, a missing field or an `at` more than 1 minute in the future changes
nothing. Try `send('D-X.99', true)`.

## How it works

```
simulator ─┐
test fake ─┼─► SensorSource ─► parseSensorEvent (Zod) ─► store ─► derived display state ─► floor plan
(SSE/WS)  ─┘     (port)          raw JSON → domain event
```

- **Ports & adapters.** `SensorSource` is the port. The simulator and the test fake are
  adapters; a real SSE or WebSocket connection could replace them without touching the
  domain, store or UI.
- **Untrusted input.** Sensor payloads are `unknown` until `parseSensorEvent` accepts them.
- **Derived, not stored.** The display state (Free, Occupied, Booked, Offline) is computed
  from the last sensor event, bookings and the current time; it is never stored.
- **Time is a parameter.** The domain never calls `Date.now()`, which keeps it pure and
  easy to test. The UI owns the clock and refreshes every 30 s.

## Tech stack

Vite · React · TypeScript (strict) · Zustand · Zod · Vitest + Testing Library · Playwright

## Tests

Built test-first: every acceptance criterion in [`docs/SPEC.md`](docs/SPEC.md) has an id
(`OC-01`, `DB-02`, …) and at least one test named after it.

```
npm test                          # unit + integration (Vitest)
npx playwright install chromium   # once, for E2E
npm run test:e2e                  # end-to-end (Playwright)
npm run typecheck                 # tsc --noEmit
npm run lint
```

## Project docs

- [`docs/SPEC.md`](docs/SPEC.md): decisions, glossary and acceptance criteria per feature
- [`CLAUDE.md`](CLAUDE.md): architecture rules and the test-first workflow

## Re-recording the demo GIF

```
npm run demo:record   # needs ffmpeg; replays the manual-mode steps and writes docs/demo.gif
```
