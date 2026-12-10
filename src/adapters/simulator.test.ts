import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createSimulator, DEAD_SENSOR_ID } from "./simulator";
import { spaces } from "../data/spaces";
import type { SpaceId } from "../domain/types";

const NOW = Date.parse('2026-12-07T10:00:00+01:00');

describe('D7 — simulator auto mode', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it('D7: on subscribe, sends every space once except the dead sensor D-C.08', () => {
        const simulator = createSimulator({ mode: 'auto', spaces: spaces, clock: () => NOW, seed: 42 });
        // what test receives from simulator
        const received: unknown[] = [];
        const unsubscribe = simulator.subscribe((raw) => {
            received.push(raw);
        });
        expect(received).toHaveLength(26);
        const receivedIds = received.map((raw) => (raw as { spaceId: SpaceId }).spaceId)
            .sort();

        const expectedIds = spaces.map((space) => space.id)
            .filter((id) => id !== DEAD_SENSOR_ID)
            .sort();
        expect(receivedIds).toEqual(expectedIds);
        unsubscribe();
    });

    it('D7: re-sends every working space every 60 s (heartbeat)', () => {
        // Arrange - subscribe, then forget the initial send
        const simulator = createSimulator({ mode: 'auto', spaces, clock: () => NOW, seed: 42 });
        const received: unknown[] = [];
        const unsubscribe = simulator.subscribe((raw) => {
            received.push(raw);
        });
        received.length = 0;

        // Act & Assert - nothing before the minute is up, one full round per minute
        vi.advanceTimersByTime(60_000 - 1);
        expect(received).toHaveLength(0);

        vi.advanceTimersByTime(1);
        expect(received).toHaveLength(26);

        vi.advanceTimersByTime(60_000);
        expect(received).toHaveLength(52);
        unsubscribe();
    });

    it('D7: stops the heartbeat once the last subscriber unsubscribes', () => {
        // Arrange - StrictMode-like: subscribe, unsubscribe, subscribe again
        const simulator = createSimulator({ mode: 'auto', spaces, clock: () => NOW, seed: 42 });
        const received: unknown[] = [];
        const listener = (raw: unknown) => {
            received.push(raw);
        };
        simulator.subscribe(listener)();
        const unsubscribe = simulator.subscribe(listener);
        received.length = 0;

        // Act & Assert - exactly one heartbeat running, not two
        vi.advanceTimersByTime(60_000);
        expect(received).toHaveLength(26);

        // Act & Assert - nothing after the last unsubscribe
        unsubscribe();
        received.length = 0;
        vi.advanceTimersByTime(5 * 60_000);
        expect(received).toHaveLength(0);
        expect(vi.getTimerCount()).toBe(0);
    });
});