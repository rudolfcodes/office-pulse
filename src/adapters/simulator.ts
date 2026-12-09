// probably have to add a mode to that(e.g. mode: 'manual' | 'auto') and set it to manual for now
import type { Instant, Space } from "../domain/types";
import { createFakeSensorSource, type FakeSensorSource } from "./sensorSource";

export type SimulatorMode = 'manual' | 'auto';

export const createSimulator = (mode: SimulatorMode, spaces: readonly Space[], clock: () => Instant, seed: number): FakeSensorSource => {
    const source = createFakeSensorSource();
    // TODO: auto mode
    return source;
}

// helper that builds raw JSON from the space and occupied input data
// sendAll loops over the spaces. stays in the adapter because its a side effect
// createSimulator will need the spaces, clock for at, and seed.
