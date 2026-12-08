// This store wires the ports (sensor input, clock) to the domain functions. No React in this file(following Ports & adapters architecture).

// createStore because we want a fresh new independent store and NOT a shared one - that would fail the tests
import { createStore } from "zustand/vanilla";
import { parseSensorEvent } from "../adapters/parseSensorEvent";
import { applyOccupancyEvent } from "../domain/occupancy";
import { spaceIndex } from "../data/spaces";
import type { Booking, Instant, Presence, SpaceId } from "../domain/types";

export interface OccupancyState {
    readonly presences: ReadonlyMap<SpaceId, Presence>;
    readonly bookings: readonly Booking[];
    receive: (raw: unknown) => void;
}

export const createOccupancyStore = (clock: () => Instant) => {
    return createStore<OccupancyState>()((set, get) => ({
        presences: new Map(),
        bookings: [],
        receive: (raw) => {
            const result = parseSensorEvent(raw, { spaces: spaceIndex, now: clock() });
            if (!result.ok) return;
            const current = get().presences.get(result.event.spaceId);
            const next = applyOccupancyEvent(current, result.event);
            // ignore old events
            if (next === current) return;
            // new Map for state change to be recognized and map re-render
            set({ presences: new Map(get().presences).set(result.event.spaceId, next) });
        }
    }))
}
