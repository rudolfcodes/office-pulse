import { describe, expect, it } from 'vitest';
import { applyOccupancyEvent, displayState } from './occupancy';
import type { Booking, OccupancyEvent, Presence } from './types';
import { MINUTE_MS, OFFLINE_AFTER_MS } from './types';

const T0 = Date.UTC(2026, 11, 7, 9, 0); // Mon 7 Dec 2026, 10:00 Amsterdam
const DESK = 'D-A.01';

const occupancy = (occupied: boolean, at: number): OccupancyEvent => ({
  type: 'occupancy',
  spaceId: DESK,
  occupied,
  at,
});

const presence = (occupied: boolean, lastEventAt = T0): Presence => ({ occupied, lastEventAt });

const booking = (overrides: Partial<Booking> = {}): Booking => ({
  id: 'b1',
  spaceId: DESK,
  owner: 'other',
  start: T0 - 60 * MINUTE_MS,
  end: T0 + 60 * MINUTE_MS,
  status: 'active',
  ...overrides,
});

const stateAt = (current: Presence | undefined, now: number, bookings: Booking[] = []) =>
  displayState({ spaceId: DESK, presence: current, bookings, now });

describe('F1 — applying occupancy events', () => {
  it('OC-01: a free desk becomes occupied on an occupied=true event', () => {
    const next = applyOccupancyEvent(presence(false, T0 - MINUTE_MS), occupancy(true, T0));

    expect(next).toEqual({ occupied: true, lastEventAt: T0 });
    expect(stateAt(next, T0)).toBe('occupied');
  });

  it('OC-01: the first event for a space creates its presence', () => {
    expect(applyOccupancyEvent(undefined, occupancy(true, T0))).toEqual({ occupied: true, lastEventAt: T0 });
  });

  it('OC-02: an occupied desk becomes free on an occupied=false event', () => {
    const next = applyOccupancyEvent(presence(true, T0 - MINUTE_MS), occupancy(false, T0));

    expect(stateAt(next, T0)).toBe('free');
  });

  it('OC-02: an occupied desk becomes booked when an active booking covers now', () => {
    const next = applyOccupancyEvent(presence(true, T0 - MINUTE_MS), occupancy(false, T0));

    expect(stateAt(next, T0, [booking()])).toBe('booked');
  });

  it('OC-03: ignores an event older than the last applied event', () => {
    const current = presence(true);

    expect(applyOccupancyEvent(current, occupancy(false, T0 - 1))).toBe(current);
  });

  it('OC-03: ignores an event with the same timestamp', () => {
    const current = presence(true);

    expect(applyOccupancyEvent(current, occupancy(false, T0))).toBe(current);
  });
});

describe('F1 — liveness', () => {
  it('OC-04: is not offline at 9:59.999 without events', () => {
    expect(stateAt(presence(false), T0 + OFFLINE_AFTER_MS - 1)).toBe('free');
  });

  it('OC-04: is offline at exactly 10:00 without events', () => {
    expect(stateAt(presence(false), T0 + OFFLINE_AFTER_MS)).toBe('offline');
  });

  it('OC-04: the next valid event brings an offline space back', () => {
    const now = T0 + OFFLINE_AFTER_MS + MINUTE_MS;
    const next = applyOccupancyEvent(presence(false), occupancy(true, now));

    expect(stateAt(next, now)).toBe('occupied');
  });

  it('OC-04 / D8: a space that never sent an event is offline', () => {
    expect(stateAt(undefined, T0)).toBe('offline');
  });
});

describe('OC-05 — display state priority (offline > occupied > booked > free)', () => {
  it('offline wins over occupied and booked', () => {
    const now = T0 + OFFLINE_AFTER_MS;

    expect(stateAt(presence(true), now, [booking({ end: now + MINUTE_MS })])).toBe('offline');
  });

  it('occupied wins over booked', () => {
    expect(stateAt(presence(true), T0, [booking()])).toBe('occupied');
  });

  it('a cancelled booking does not count', () => {
    expect(stateAt(presence(false), T0, [booking({ status: 'cancelled' })])).toBe('free');
  });

  it('a booking for another space does not count', () => {
    expect(stateAt(presence(false), T0, [booking({ spaceId: 'D-A.02' })])).toBe('free');
  });


  it('bookings that each fail a different check do not add up to booked', () => {
    expect(stateAt(presence(false), T0, [booking({ id: 'b1', status: 'cancelled' }),
    booking({ id: 'b2', spaceId: 'D-A.02' }),])).toBe('free');
  });

  it('finds the valid booking among bookings that do not count', () => {
    expect(stateAt(presence(false), T0, [booking({ id: 'b1', spaceId: 'D-A.02' }),
    booking({ id: 'b2', status: 'cancelled' }),
    booking({ id: 'b3' }),])).toBe('booked');
  });

  it('a booking that ends exactly now does not count (half-open, D5)', () => {
    expect(stateAt(presence(false), T0, [booking({ end: T0 })])).toBe('free');
  });

  it('a booking that starts exactly now counts (half-open, D5)', () => {
    expect(stateAt(presence(false), T0, [booking({ start: T0 })])).toBe('booked');
  });
});
