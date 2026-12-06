import type { Instant, SensorEvent, Space, SpaceId } from '../domain/types';

export interface ParseContext {
  readonly spaces: ReadonlyMap<SpaceId, Space>;
  readonly now: Instant;
}

export type ParseResult =
  | { readonly ok: true; readonly event: SensorEvent }
  | { readonly ok: false; readonly reason: string };

/**
 * OC-06: validate raw input (Zod) and normalise it to a domain event.
 * - `at` arrives as an ISO-8601 string with offset and leaves as epoch ms.
 * - Rejects: non-object, missing field, wrong type, invalid date, date without
 *   offset, unknown event type, unknown spaceId, `at` > now + 1 min.
 */
export function parseSensorEvent(raw: unknown, ctx: ParseContext): ParseResult {
  throw new Error('not implemented');
}
