import { type Booking, type DisplayState, type Instant, type OccupancyEvent, type Presence, type SpaceId } from './types';

/**
 * OC-01..03: apply an occupancy event to the current presence of a space.
 * Returns the SAME object when the event is ignored (at <= lastEventAt).
 */
export function applyOccupancyEvent(
  current: Presence | undefined,
  event: OccupancyEvent,
): Presence {
  // OC-03 pseudo code:
  //   rename `_current` back to `current`: you need it now
  //   if there is a current presence
  //     AND the event is not newer than its lastEventAt   (older OR the same time)
  if (current && event.at <= current.lastEventAt) {
    //       → return `current` itself — the SAME object, not a copy
    return current
  }
  //         (the OC-03 tests check this with toBe, i.e. "is it the same object?")
  //   otherwise → the new presence from the event         (what OC-01 already does)
  return { occupied: event.occupied, lastEventAt: event.at };
}

/** D5: an active booking covers `now` when start <= now < end. */
export function bookingCovers(booking: Booking, now: Instant): boolean {
  // OC-02
  //   the booking covers `now` when now is at or after its start
  //   AND strictly before its end            (half-open interval, D5)
  return booking.start <= now && now < booking.end;
}

export interface DisplayStateInput {
  readonly spaceId: SpaceId;
  readonly presence: Presence | undefined;
  readonly bookings: readonly Booking[];
  readonly now: Instant;
}

/** OC-02, OC-04, OC-05: derive the floor-plan state. Priority: offline > occupied > booked > free. */
export function displayState({ presence, bookings, now }: DisplayStateInput): DisplayState {
  // 'offline' (OC-04) and cancelled bookings / other spaces (OC-05) come later.
  if (presence?.occupied) return 'occupied';
  if (bookings.some((booking) => bookingCovers(booking, now))) return 'booked';
  return 'free';
}
