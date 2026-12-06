import type { Space, SpaceId, ZoneId } from '../domain/types';

/** D13: one grid row per zone; desks in columns 1–8, the zone's meeting room in column 9. */
const ZONES: readonly { zone: ZoneId; room: SpaceId }[] = [
  { zone: 'A', room: 'R-blue' },
  { zone: 'B', room: 'R-green' },
  { zone: 'C', room: 'R-orange' },
];
const DESKS_PER_ZONE = 8;

/** 24 desks (D-A.01 … D-C.08) and 3 meeting rooms, in floor-plan order. */
export const spaces: readonly Space[] = ZONES.flatMap(({ zone, room }, z): Space[] => [
  ...Array.from({ length: DESKS_PER_ZONE }, (_, i): Space => ({
    id: `D-${zone}.${String(i + 1).padStart(2, '0')}`,
    kind: 'desk',
    zone,
    position: { row: z + 1, col: i + 1 },
  })),
  { id: room, kind: 'room', zone, position: { row: z + 1, col: DESKS_PER_ZONE + 1 } },
]);

export const spaceIndex: ReadonlyMap<SpaceId, Space> = new Map(spaces.map((s) => [s.id, s]));
