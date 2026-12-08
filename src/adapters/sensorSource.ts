/**
 * Port (glossary: SensorSource). Delivers raw payloads; every payload must go
 * through `parseSensorEvent` before it reaches the store (D14).
 */
export interface SensorSource {
  subscribe(callback: (raw: unknown) => void): () => void;
}

/** Test double: tests call `emit` to push a raw payload to every subscriber (OC-08). */
export interface FakeSensorSource extends SensorSource {
  emit(raw: unknown): void;
}

export function createFakeSensorSource(): FakeSensorSource {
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
