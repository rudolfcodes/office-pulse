// probably have to add a mode to that(e.g. mode: 'manual' | 'auto') and set it to manual for now
import { createFakeSensorSource, type FakeSensorSource } from "./sensorSource";

export type SimulatorMode = 'manual' | 'auto';

export const createSimulator = (_mode: SimulatorMode = 'manual'): FakeSensorSource => {
    const source = createFakeSensorSource();
    // TODO: auto mode
    return source;
}
