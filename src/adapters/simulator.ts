// probably have to add a mode to that(e.g. mode: 'manual' | 'auto') and set it to manual for now
import type { Instant, Space } from "../domain/types";
import { createFakeSensorSource, type FakeSensorSource } from "./sensorSource";

export type SimulatorMode = 'manual' | 'auto';
export interface SimulatorOptions {
    readonly mode: SimulatorMode;
    readonly spaces: readonly Space[];
    readonly clock: () => Instant;
    readonly seed: number;
}

export const createSimulator = ({ mode, spaces, clock, seed }: SimulatorOptions): FakeSensorSource => {
    const source = createFakeSensorSource();
    // TODO: auto mode
    return source;
}

// helper that builds raw JSON from the space and occupied input data
// sendAll loops over the spaces. stays in the adapter because its a side effect

