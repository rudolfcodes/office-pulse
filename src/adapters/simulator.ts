// probably have to add a mode to that(e.g. mode: 'manual' | 'auto') and set it to manual for now
import type { Instant, Space, SpaceId } from "../domain/types";
import { createFakeSensorSource, type FakeSensorSource } from "./sensorSource";

export type SimulatorMode = 'manual' | 'auto';
export interface SimulatorOptions {
    readonly mode: SimulatorMode;
    readonly spaces: readonly Space[];
    readonly clock: () => Instant;
    readonly seed: number;
}

export const createSimulator = ({ mode, spaces, clock }: SimulatorOptions): FakeSensorSource => {
    const source = createFakeSensorSource();
    // create a Map with one entry per space
    const sensorState = new Map<SpaceId, boolean>();

    for (const space of spaces) {
        sensorState.set(space.id, false);
    }

    const toPayload = (spaceId: SpaceId, occupied: boolean) => ({
        type: 'occupancy',
        spaceId,
        occupied,
        at: new Date(clock()).toISOString()
    });

    const sendAll = () => {
        const workingSpaces = spaces.filter((space) => space.id !== 'D-C.08');
        for (const space of workingSpaces) {
            source.emit(toPayload(space.id, sensorState.get(space.id) ?? false))
        }
    }

    return {
        ...source,
        subscribe(callback) {
            const unsubscribe = source.subscribe(callback);
            if (mode === 'auto') {
                sendAll();
            }
            return unsubscribe;
        }
    }
}
