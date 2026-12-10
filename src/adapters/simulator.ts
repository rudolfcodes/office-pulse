import { MINUTE_MS, type Instant, type Space, type SpaceId } from "../domain/types";
import { createFakeSensorSource, type FakeSensorSource } from "./sensorSource";

/** D7: every working sensor re-sends its state this often. */
export const HEARTBEAT_MS = MINUTE_MS;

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

    // one heartbeat for all subscribers; runs only while someone listens
    let heartbeat: ReturnType<typeof setInterval> | undefined;
    let subscriberCount = 0;

    return {
        ...source,
        subscribe(callback) {
            const unsubscribe = source.subscribe(callback);
            if (mode !== 'auto') return unsubscribe;

            subscriberCount++;
            sendAll();
            heartbeat ??= setInterval(sendAll, HEARTBEAT_MS);

            let active = true;
            return () => {
                unsubscribe();
                if (!active) return;
                active = false;
                subscriberCount--;
                if (subscriberCount === 0) {
                    clearInterval(heartbeat);
                    heartbeat = undefined;
                }
            };
        }
    }
}
