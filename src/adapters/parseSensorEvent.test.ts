import { describe, expect, it } from 'vitest';
import { parseSensorEvent } from './parseSensorEvent';
import { spaceIndex } from '../data/spaces';
import { MINUTE_MS } from '../domain/types';

const NOW = Date.parse('2026-12-07T10:00:00+01:00');
const ctx = { spaces: spaceIndex, now: NOW };

const valid = {
  type: 'occupancy',
  spaceId: 'D-A.01',
  occupied: true,
  at: '2026-12-07T09:59:30+01:00',
};

const without = (key: keyof typeof valid) => {
  const copy: Record<string, unknown> = { ...valid };
  delete copy[key];
  return copy;
};

const iso = (ms: number) => new Date(ms).toISOString();
const accepts = (raw: unknown) => expect(parseSensorEvent(raw, ctx).ok).toBe(true);
const rejects = (raw: unknown) => expect(parseSensorEvent(raw, ctx).ok).toBe(false);

describe('OC-06 — adapter', () => {
  it('accepts a valid event and converts `at` to epoch ms', () => {
    expect(parseSensorEvent(valid, ctx)).toEqual({
      ok: true,
      event: { type: 'occupancy', spaceId: 'D-A.01', occupied: true, at: NOW - 30_000 },
    });
  });

  it.each([null, 'occupied', 42])('rejects non-object input %j', (raw) => rejects(raw));

  it.each(['type', 'spaceId', 'occupied', 'at'] as const)('rejects an event without `%s`', (key) =>
    rejects(without(key)),
  );

  it('rejects a wrong type for `occupied`', () => rejects({ ...valid, occupied: 'yes' }));
  it('rejects an invalid date', () => rejects({ ...valid, at: 'yesterday' }));
  it('rejects a date without timezone offset', () => rejects({ ...valid, at: '2026-12-07T09:59:30' }));
  it('rejects an unknown event type (climate arrives in F5)', () => rejects({ ...valid, type: 'climate' }));
  it('rejects an unknown spaceId', () => rejects({ ...valid, spaceId: 'D-Z.99' }));

  it('accepts an event exactly 1 minute ahead (clock skew tolerance)', () => accepts({ ...valid, at: iso(NOW + MINUTE_MS) }));
  it('rejects an event more than 1 minute ahead', () => rejects({ ...valid, at: iso(NOW + MINUTE_MS + 1) }));
});
