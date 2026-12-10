import type { Instant, Space, SpaceId } from "../domain/types";
import { createFakeSensorSource, type FakeSensorSource } from "./sensorSource";

export const DEAD_SENSOR_ID = 'D-C.08';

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
    const workingSpaces = spaces.filter((space) => space.id !== DEAD_SENSOR_ID);


    for (const space of workingSpaces) {
        sensorState.set(space.id, false);
    }

    const toPayload = (spaceId: SpaceId, occupied: boolean) => ({
        type: 'occupancy',
        spaceId,
        occupied,
        at: new Date(clock()).toISOString()
    });

    const sendAll = () => {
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
