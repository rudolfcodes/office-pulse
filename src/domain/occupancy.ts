import { OFFLINE_AFTER_MS, type Booking, type DisplayState, type Instant, type OccupancyEvent, type Presence, type SpaceId } from './types';

/**
 * OC-01..03: apply an occupancy event to the current presence of a space.
 * Returns the SAME object when the event is ignored (at <= lastEventAt).
 */
export function applyOccupancyEvent(
  current: Presence | undefined,
  event: OccupancyEvent,
): Presence {
  if (current && event.at <= current.lastEventAt) {
    return current;
  }
  return { occupied: event.occupied, lastEventAt: event.at };
}

/** D5: an active booking covers `now` when start <= now < end. */
export function bookingCovers(booking: Booking, now: Instant): boolean {
  return booking.start <= now && now < booking.end;
}

export interface DisplayStateInput {
  readonly spaceId: SpaceId;
  readonly presence: Presence | undefined;
  readonly bookings: readonly Booking[];
  readonly now: Instant;
}

/** OC-02, OC-04, OC-05: derive the floor-plan state. Priority: offline > occupied > booked > free. */
export function displayState({ presence, bookings, now, spaceId }: DisplayStateInput): DisplayState {
  if (!presence || now - presence.lastEventAt >= OFFLINE_AFTER_MS) return 'offline';
  if (presence.occupied) return 'occupied';
  const isBooked = bookings.some(
    (booking) => booking.spaceId === spaceId && booking.status === 'active' && bookingCovers(booking, now),
  );

  if (isBooked) return 'booked';
  return 'free';
}
