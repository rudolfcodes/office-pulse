# CLAUDE.md — Office Pulse

Demo project: a live office-occupancy floor plan with desk booking. Frontend only,
no backend. The spec is `docs/SPEC.md`; every acceptance criterion has an id
(OC-01, DB-02, …) and becomes one or more tests.

## Stack

Vite + React + TypeScript (strict) · Zustand · Zod · Vitest + Testing Library · Playwright.

## Architecture (ports & adapters)

```
src/
  domain/    pure TypeScript: types and pure functions. No React, no browser APIs,
             no Date.now(), no imports from adapters/store/ui.
  adapters/  edges: sensor event parsing (Zod), simulator, fake sensor source,
             booking repository (in-memory).
  data/      static seed data (spaces, seeded bookings).
  store/     Zustand store: wires ports to domain functions.
  ui/        React components (floor plan, booking panel).
```

- The domain only knows epoch-ms numbers (`Instant`). The adapter converts ISO strings.
- `now` is always passed in as a parameter (spec D6).
- `DisplayState` is derived, never stored (spec D2).
- Raw input is `unknown` until `parseSensorEvent` accepts it.

## Workflow: test-first, one criterion at a time

1. Pick the next criterion in spec order (F1 → F2 → F3).
2. Write or unskip the test first. Name it with the criterion id: `it('OC-03: ignores an older event', …)`.
3. Run it and confirm it fails for the right reason.
4. Write the smallest implementation that makes it pass.
5. Refactor only while all tests are green.
6. Commit: `test(OC-03): …` for the red test, `feat(OC-03): …` for the green implementation.

Rules:
- Never change a test to make it pass unless the spec says the test is wrong. If it is, say so and update `docs/SPEC.md` in the same commit.
- Do not implement backlog items (F4–F5, DB-08) until asked.
- Ask before adding a dependency that is not in the stack above.
- Keep functions small and pure in `domain/`; side effects belong in `store/` and `adapters/`.

## Commands

```
npm run dev        # app + simulator
npm test           # vitest (unit + integration)
npm run test:e2e   # playwright
npm run typecheck  # tsc --noEmit
```
