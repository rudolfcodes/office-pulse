import { MAX_FUTURE_SKEW_MS, type Instant, type SensorEvent, type Space, type SpaceId } from '../domain/types';
import * as z from 'zod';

const SensorEventSchema = z.object({
  type: z.literal('occupancy'),
  spaceId: z.string(),
  occupied: z.boolean(),
  at: z.iso.datetime({ offset: true }),
});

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
  const result = SensorEventSchema.safeParse(raw);
  if (!result.success) {
    return { ok: false, reason: result.error.message };
  }
  const { type, spaceId, occupied, at } = result.data;
  const atMs = Date.parse(at);
  if (!ctx.spaces.has(spaceId)) {
    return { ok: false, reason: `Unknown space: ${spaceId}` };
  }
  // return false when clock = broken
  if (atMs > ctx.now + MAX_FUTURE_SKEW_MS) {
    return { ok: false, reason: 'More than 1 minute ahead' };
  }

  return { ok: true, event: { type, spaceId, occupied, at: atMs } };
}
