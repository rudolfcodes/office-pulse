import type { DisplayState, Space, SpaceId } from '../domain/types';
import './FloorPlan.css';

/** Text shown next to the colour, so state never depends on colour alone (glossary: DisplayState). */
const STATE_LABEL: Record<DisplayState, string> = {
  free: 'Free',
  occupied: 'Occupied',
  booked: 'Booked',
  offline: 'Offline',
};

const LEGEND_ORDER: readonly DisplayState[] = ['free', 'booked', 'occupied', 'offline'];

export interface FloorPlanProps {
  readonly spaces: readonly Space[];
  /** Derived display state per space (D2). A space missing from the map is shown as offline (D8). */
  readonly states: ReadonlyMap<SpaceId, DisplayState>;
}

/** Presentational only: renders the D13 grid. Knows nothing about sensors, bookings or time. */
export function FloorPlan({ spaces, states }: FloorPlanProps) {
  const zones = [...new Set(spaces.map((s) => s.zone))];

  return (
    <section className="floor-plan" aria-label="Floor plan">
      <ol className="floor-plan__grid">
        {zones.map((zone, i) => (
          <li key={`zone-${zone}`} className="floor-plan__zone" style={{ gridRow: i + 1, gridColumn: 1 }} aria-hidden="true">
            Zone {zone}
          </li>
        ))}
        {spaces.map((space) => {
          const state = states.get(space.id) ?? 'offline';
          return (
            <li
              key={space.id}
              className={`space space--${space.kind}`}
              data-state={state}
              aria-label={`${space.id}: ${STATE_LABEL[state]}`}
              style={{ gridRow: space.position.row, gridColumn: space.position.col + 1 }}
            >
              <span className="space__id">{space.id}</span>
              <span className="space__state">{STATE_LABEL[state]}</span>
            </li>
          );
        })}
      </ol>

      <ul className="floor-plan__legend" aria-label="Legend">
        {LEGEND_ORDER.map((state) => (
          <li key={state} data-state={state}>
            <span className="swatch" aria-hidden="true" />
            {STATE_LABEL[state]}
          </li>
        ))}
      </ul>
    </section>
  );
}
