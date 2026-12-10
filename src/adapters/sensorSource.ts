/**
 * Port (glossary: SensorSource). Delivers raw payloads; every payload must go
 * through `parseSensorEvent` before it reaches the store (D14).
 */
export interface SensorSource {
  subscribe(callback: (raw: unknown) => void): () => void;
}

/** A SensorSource you can also push into: `emit` sends a raw payload to every subscriber. */
export interface EmittingSensorSource extends SensorSource {
  emit(raw: unknown): void;
}

/** Test double (OC-08): tests call `emit` themselves. Also the base of the simulator. */
export function createFakeSensorSource(): EmittingSensorSource {
  const listeners = new Set<(raw: unknown) => void>();
  return {
    subscribe(callback) {
      listeners.add(callback);
      return () => {
        listeners.delete(callback);
      };
    },
    emit(raw) {
      for (const listener of listeners) listener(raw);
    },
  };
}
