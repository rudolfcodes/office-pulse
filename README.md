# Office Pulse

Demo: a live office-occupancy floor plan with desk booking and an occupancy heatmap.
Frontend only, no backend.

One office floor with 24 desks in 3 zones and 3 meeting rooms. Every space has an
anonymous presence sensor; a built-in simulator plays the sensor network. Each space
shows **Free**, **Occupied**, **Booked** or **Offline** (no event yet, or none for
10 minutes), updating live as sensor events arrive.

![Floor plan updating live as sensor events arrive in manual mode](docs/demo.gif)

- Spec: [`docs/SPEC.md`](docs/SPEC.md)
- How we work: [`CLAUDE.md`](CLAUDE.md)

## Run it

```
npm install
npx playwright install chromium   # once, for E2E
npm run dev        # app + simulator (auto mode)
npm test           # vitest (unit + integration)
npm run test:e2e   # playwright
npm run typecheck  # tsc --noEmit
```

In **auto mode** (`http://localhost:5173`) the simulator sends every space's state on
start and again every 60 s. Desk `D-C.08` has a dead sensor and never sends, so it
stays **Offline**.

## Try it yourself: send sensor events by hand (manual mode)

In **manual mode** the simulator sends nothing on its own; you play the sensors.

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

Space ids: desks `D-A.01` … `D-C.08` (zone, then number), rooms `R-blue`, `R-green`,
`R-orange`. Events are validated before they reach the map, so a typo in a space id,
a missing field or an `at` more than 1 minute in the future is ignored.

**Booked** appears once desk booking (F2) lands.

## Re-recording the GIF

```
npm run demo:record   # needs ffmpeg; replays the steps above and writes docs/demo.gif
```
