/** Epoch milliseconds, UTC. The domain never sees ISO strings. */
export type Instant = number;

export type SpaceId = string;
export type ZoneId = 'A' | 'B' | 'C';
export type SpaceKind = 'desk' | 'room';

/** 1-based cell on the floor-plan grid (D13). */
export interface GridPosition {
  readonly row: number;
  readonly col: number;
}

export interface Space {
  readonly id: SpaceId;
  readonly kind: SpaceKind;
  readonly zone: ZoneId;
  readonly position: GridPosition;
}

export interface OccupancyEvent {
  readonly type: 'occupancy';
  readonly spaceId: SpaceId;
  readonly occupied: boolean;
  readonly at: Instant;
}

/** Only occupancy events exist in this version; climate arrives with F5. */
export type SensorEvent = OccupancyEvent;

/** Last known sensor state of one space. */
export interface Presence {
  readonly occupied: boolean;
  readonly lastEventAt: Instant;
}

export type BookingOwner = 'demo' | 'other';
export type BookingStatus = 'active' | 'cancelled';

/** A half-open interval [start, end); for desk bookings, one whole hour (D9). */
export interface Slot {
  readonly start: Instant;
  readonly end: Instant;
}

/** A reservation of a space for the half-open interval [start, end). */
export interface Booking extends Slot {
  readonly id: string;
  readonly spaceId: SpaceId;
  readonly owner: BookingOwner;
  readonly status: BookingStatus;
}

/** Derived state for the floor plan. Never stored. Priority: offline > occupied > booked > free. */
export type DisplayState = 'free' | 'occupied' | 'booked' | 'offline';

export const SECOND_MS = 1_000;
export const MINUTE_MS = 60 * SECOND_MS;
/** D6: the UI recomputes display states this often, with or without new events. */
export const DISPLAY_REFRESH_MS = 30 * SECOND_MS;
export const OFFLINE_AFTER_MS = 10 * MINUTE_MS;
export const MAX_FUTURE_SKEW_MS = 1 * MINUTE_MS;
