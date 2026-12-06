import { type Booking, type DisplayState, type Instant, type OccupancyEvent, type Presence, type SpaceId } from './types';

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
