# Office Pulse

Demo: a live office-occupancy floor plan with desk booking and an occupancy heatmap.
Frontend only, no backend.

- Spec: [`docs/SPEC.md`](docs/SPEC.md)
- How we work: [`CLAUDE.md`](CLAUDE.md)

```
npm install
npx playwright install chromium   # once, for E2E
npm run dev        # app (simulator arrives with OC-09)
npm test           # vitest (unit + integration)
npm run test:e2e   # playwright
npm run typecheck  # tsc --noEmit
```
