import { useEffect, useState } from 'react';
import type { SensorSource } from './adapters/sensorSource';
import { DISPLAY_REFRESH_MS, type DisplayState, type Instant, type SpaceId } from './domain/types';
import { createOccupancyStore } from './store/occupancyStore';
import { useStore } from 'zustand';
import { spaces } from './data/spaces';
import { displayState } from './domain/occupancy';
import { FloorPlan } from './ui/FloorPlan';


export interface AppProps {
  readonly sensorSource: SensorSource;
  readonly clock: () => Instant;
}

export default function App({ sensorSource, clock }: AppProps) {
  const [now, setNow] = useState(clock);
  // one store for the app
  const [occupancyStore] = useState(() => createOccupancyStore(clock));

  // read the state out of the store, so React re-renders when it changes
  const presences = useStore(occupancyStore, (state) => state.presences);
  const bookings = useStore(occupancyStore, (state) => state.bookings);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setNow(clock());
    }, DISPLAY_REFRESH_MS);

    return () => clearInterval(intervalId);
  }, [setNow, clock]);

  useEffect(() => {
    const unsubscribe = sensorSource.subscribe(occupancyStore.getState().receive);

    return unsubscribe;
  }, [sensorSource, occupancyStore]);

  // derive the display state of every space (D2: computed here, never stored)
  const displayStates = new Map<SpaceId, DisplayState>();

  // set display state per space
  for (const space of spaces) {
    const state = displayState({
      presence: presences.get(space.id),
      bookings,
      now,
      spaceId: space.id
    });

    displayStates.set(space.id, state);
  };

  return (
    <main>
      <h1>Office Pulse</h1>
      <FloorPlan spaces={spaces} states={displayStates} />
    </main>
  );
}
