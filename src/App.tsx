import { useEffect, useState } from "react";
import type { SensorSource } from "./adapters/sensorSource";
import type { DisplayState, Instant, SpaceId } from "./domain/types";
import { createOccupancyStore } from "./store/occupancyStore";
import { useStore } from "zustand";
import { spaces } from "./data/spaces";
import { displayState as fetchDisplayState } from "./domain/occupancy";
import { FloorPlan } from "./ui/FloorPlan";


export interface AppProps {
  readonly sensorSource: SensorSource;
  readonly clock: () => Instant;
}

export default function App({ sensorSource, clock }: AppProps) {
  // one store for the app
  const [occupancyStore] = useState(() => createOccupancyStore(clock));

  // read the state out of the store, so React re-renders when it changes
  const presences = useStore(occupancyStore, (state) => state.presences);
  const bookings = useStore(occupancyStore, (state) => state.bookings);

  useEffect(() => {
    const unsubscribe = sensorSource.subscribe(occupancyStore.getState().receive);

    // return an unsubscribe
    return unsubscribe;
  }, [sensorSource, occupancyStore]);

  // derive the display state of every space (D2: computed here, never stored)
  const now = clock();
  const displayStates = new Map<SpaceId, DisplayState>();

  // set display state per space
  for (const space of spaces) {
    const result = fetchDisplayState({
      presence: presences.get(space.id),
      bookings,
      now,
      spaceId: space.id
    });

    displayStates.set(space.id, result);
  };

  return (
    <main>
      <h1>Office Pulse</h1>
      <FloorPlan spaces={spaces} states={displayStates} />
    </main>
  );
}
