import type { SensorSource } from "./adapters/sensorSource";
import type { Instant } from "./domain/types";

export interface AppProps {
  readonly sensorSource: SensorSource;
  readonly clock: () => Instant;
}

/** App shell. The floor plan (F1/F2) and heatmap (F3) are added criterion by criterion. */
export default function App({ sensorSource, clock }: AppProps) {
  return (
    <main>
      <h1>Office Pulse</h1>
    </main>
  );
}
