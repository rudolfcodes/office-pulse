import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createSimulator, DEAD_SENSOR_ID } from "./simulator";
import { spaces } from "../data/spaces";
import type { SpaceId } from "../domain/types";

const NOW = Date.parse('2026-12-07T10:00:00+01:00');

describe('D7 — simulator auto mode', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it('D7: on subscribe, sends every space once except the dead sensor D-C.08', () => {
        // Arrange
        const simulator = createSimulator({ mode: 'auto', spaces: spaces, clock: () => NOW, seed: 42 });
        // a callback to collect what simulator receives
        const received: unknown[] = [];
        // Act
        const unsubscribe = simulator.subscribe((raw) => {
            received.push(raw);
        });
        // Assert
        expect(received).toHaveLength(26);
        const receivedIds = received.map((raw) => (raw as { spaceId: SpaceId }).spaceId)
            .sort();

        const expectedIds = spaces.map((space) => space.id)
            .filter((id) => id !== DEAD_SENSOR_ID)
            .sort();
        expect(receivedIds).toEqual(expectedIds);
        unsubscribe();
    });
});