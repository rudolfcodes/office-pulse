# Office Pulse — MVP spec (v4)

One office floor: 24 desks in 3 zones (A, B, C — 8 desks each) and 3 meeting rooms.
Every desk and room has an anonymous presence sensor. No backend: all data lives
in browser memory (seed data, a sensor simulator, generated history, user actions).
A page reload resets everything.

Scope of this version: **F1 (live occupancy), F2 (desk booking), F3 (occupancy
heatmap)**, built in that order. F4–F5 are in the backlog at the bottom.

Ids: `D` decision · `OC` occupancy (F1) · `DB` desk booking (F2) · `HM` heatmap (F3).
Levels: `U` unit · `I` integration · `E2E` journey. Within a feature, ids follow build order.

## Decisions

| # | Decision |
|---|---|
| D1 | All timestamps inside the domain are epoch milliseconds (UTC). The adapter converts ISO-8601 strings, which must include `Z` or an offset. "Today", hours and weekdays are computed in `Europe/Amsterdam` with the built-in `Intl` API, never the browser's local zone. |
| D2 | Presence (sensor) and reservation (booking) are separate concepts. The map colour is a **derived** `DisplayState`, never stored. |
| D3 | `DisplayState` priority: `offline > occupied > booked > free`. |
| D4 | "Available" is not a state. It is a query: `isAvailable(spaceId, slot, bookings)`. Only bookings decide availability; presence does not. |
| D5 | Time intervals are half-open: `[start, end)`. A booking covers `now` when `start <= now < end`. |
| D6 | Domain and adapters never call `Date.now()`; `now` is always a parameter. The UI owns the clock and recomputes display states every 30 s, with or without new events. |
| D7 | The simulator sends every space's state once on start, then re-sends it every 60 s (heartbeat). Desk `D-C.08` has a dead sensor and never sends, so `offline` is visible in the demo. Random behaviour is seeded; a `manual` mode lets tests emit events. |
| D8 | A space that has never sent an event is `offline`. |
| D9 | A desk booking is exactly one hourly slot today between 08:00 and 18:00 (10 slots). A slot is bookable while `end > now`, so the current hour can still be booked. |
| D10 | The map always shows the live state (`now`). Picking a slot only affects the Book button, not the map colours. |
| D11 | Meeting rooms appear on the map (`free` / `occupied` / `offline`) but cannot be booked until F4. |
| D12 | The heatmap uses generated history only (the 4 full weeks before today, Mon–Fri, 08:00–18:00, desks only). Live events do not feed it. |
| D13 | Floor layout: a 3 × 9 grid. Row 1 is zone A, row 2 zone B, row 3 zone C. Columns 1–8 hold that zone's desks in id order (`D-A.01` … `D-A.08`); column 9 holds its meeting room (A `R-blue`, B `R-green`, C `R-orange`). |
| D14 | `SensorSource` delivers raw `unknown` payloads (JSON with ISO timestamps). Every payload, from the simulator or the test fake, goes through `parseSensorEvent` before it reaches the store. |
| D15 | The booking panel pre-selects the first of today's slots with `end > now`. After 18:00 there is none: the panel says "No slots left today" and Book is disabled. |
| D16 | E2E tests run in `Europe/Amsterdam` with the browser clock fixed at Mon 7 Dec 2026 10:00, the same instant the unit tests use. |

## Glossary (use these names in code)

| Term | Meaning |
|---|---|
| Space | A desk or a meeting room: `id` (e.g. `D-A.03`, `R-blue`), `kind`, `zone`, `position` (`row`, `col`, 1-based, see D13). |
| SensorEvent | `occupancy` only in this version: `spaceId`, `occupied`, `at`. No person data. |
| SensorSource | `subscribe(callback: (raw: unknown) => void) → unsubscribe`. Implemented by the simulator and by a test fake (D14). |
| Presence | Last known sensor state of a space: `occupied`, `lastEventAt`. |
| Slot | `{ start, end }` in epoch ms; one whole hour. |
| Booking | `id`, `spaceId`, `start`, `end`, `owner`: `demo` (the user) or `other` (seeded), `status`: `active` or `cancelled`. |
| DisplayState | Derived state shown on the map: `free`, `occupied`, `booked`, `offline`. Each space shows a text label or icon as well as the colour. |
| HourlyUsage | One history record: `spaceId`, `hourStart`, `occupiedFraction` (0–1). A missing record means no data. |
| HeatmapCell | `weekday` (Mon–Fri) × `hour` (08–17): average `occupiedFraction`, or `null` when there is no data. |

## F1 — Live occupancy from sensors

| Id | Criterion | Level |
|---|---|---|
| OC-01 | Given a free desk, when an `occupied=true` event arrives, then its display state is `occupied`. The first event for a space creates its presence. | U |
| OC-02 | Given an occupied desk, when an `occupied=false` event arrives, then its state is `free`, or `booked` if an active booking covers now. | U |
| OC-03 | An event with `at <= lastEventAt` for that space is ignored (out-of-order delivery, equal timestamps included). | U |
| OC-04 | A space is `offline` when `now - lastEventAt >= 600 000` ms (10:00 min); at 9:59.999 it is not. The next valid event restores it. | U |
| OC-05 | Display state follows the priority in D3; cancelled bookings, bookings for other spaces and bookings that ended exactly at `now` do not count. | U |
| OC-06 | The adapter rejects: non-object input, missing field, wrong type (`occupied: "yes"`), invalid date, date without offset, unknown event type, unknown `spaceId`, and `at > now + 60 000` (more than 1 min in the future). Rejected input never reaches the store. | U |
| OC-07 | Without any new event, a desk turns `offline` on the map once the clock passes 10 min after its last event. | I |
| OC-08 | When the fake SensorSource emits an event, the floor plan shows the desk as occupied. | I |
| OC-09 | The floor plan updates live when the simulator (manual mode) sends an event. | E2E |

## F2 — Desk booking

Seed: on start, generate active `other` bookings for some desks today, relative to `now`.

| Id | Criterion | Level |
|---|---|---|
| DB-01 | A booking must be one of today's hourly slots between 08:00 and 18:00, with `end > now`. | U |
| DB-02 | A free desk can be booked for a valid slot. | U |
| DB-03 | A desk with an overlapping active booking (e.g. a seeded one) cannot be booked. | U |
| DB-04 | The demo user can cancel their own booking; the desk's display state is then recomputed per D3. `other` bookings cannot be cancelled. | U |
| DB-05 | Clicking a free desk, then "Book", shows it as booked on the map; clicking it again, then "Cancel", shows it free. | I |
| DB-06 | For the chosen slot, a desk with an overlapping active booking cannot be booked (button disabled, reason shown). A desk that is occupied or offline *now* can still be booked. | I |
| DB-07 | A user books a free desk from the floor plan. | E2E |

## F3 — Occupancy heatmap

| Id | Criterion | Level |
|---|---|---|
| HM-01 | The history generator is deterministic for a given seed and `now`, and only produces records inside the D12 window. | U |
| HM-02 | A cell's value is the average `occupiedFraction` of all records in that weekday × hour, with hours and weekdays in `Europe/Amsterdam` local time. | U |
| HM-03 | A cell with no records is `null`, not `0`. Missing records (e.g. the dead sensor `D-C.08`) do not pull averages down. | U |
| HM-04 | The zone filter limits the records to desks in that zone; "All" uses every desk. | U |
| HM-05 | The heatmap view shows a 5 × 10 grid (Mon–Fri × 08–17) with a percentage per cell and "no data" for `null` cells; changing the zone filter updates the cells. | I |
| HM-06 | A user opens the heatmap and filters it by zone. | E2E |

## Backlog (after F1–F3)

- DB-08 — Max one desk booking per day for the demo user.
- F4 — Meeting rooms: room booking, no-show release after 15 min (adds booking status `released`; check-in = room occupied at any moment in `[start, start+15min)`; no release while the sensor was offline).
- F5 — Indoor climate (adds `climate` SensorEvent for rooms only; decide whether climate counts for liveness; CO2 classification, 60-min chart, poor-air warning).
- Out of scope: authentication, multiple floors, parking, lockers, visitors, real backend, persistence across reloads.
