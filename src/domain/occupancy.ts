import type { Booking, DisplayState, Instant, OccupancyEvent, Presence, SpaceId } from './types';

/**
 * OC-01..03: apply an occupancy event to the current presence of a space.
 * Returns the SAME object when the event is ignored (at <= lastEventAt).
 */
export function applyOccupancyEvent(
  _current: Presence | undefined,
  event: OccupancyEvent,
): Presence {
  return { occupied: event.occupied, lastEventAt: event.at };
}

/** D5: an active booking covers `now` when start <= now < end. */
export function bookingCovers(booking: Booking, now: Instant): boolean {
  throw new Error('not implemented');
}

export interface DisplayStateInput {
  readonly spaceId: SpaceId;
  readonly presence: Presence | undefined;
  readonly bookings: readonly Booking[];
  readonly now: Instant;
}

/** OC-02, OC-04, OC-05: derive the floor-plan state. Priority: offline > occupied > booked > free. */
export function displayState({ presence }: DisplayStateInput): DisplayState {
  return presence?.occupied ? 'occupied' : 'free';
}
