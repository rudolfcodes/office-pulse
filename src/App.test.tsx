import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import App from './App';
import { createFakeSensorSource } from './adapters/sensorSource';
import type { Instant } from './domain/types';

const NOW = Date.UTC(2026, 11, 7, 9, 0); // Mon 7 Dec 2026, 10:00 Amsterdam

// valid raw payload, as sensor would send it
const valid = {
  type: 'occupancy',
  spaceId: 'D-A.01',
  occupied: true,
  at: '2026-12-07T09:59:30+01:00',
};

// render app with fake source & fixed clock
const renderApp = (clock: () => Instant = () => NOW) => {
  const fakeSource = createFakeSensorSource();
  render(<App sensorSource={fakeSource} clock={clock} />);

  return fakeSource;
}

describe('OC-08 — live sensor events reach the floor plan', () => {
  it('OC-08: a desk shows occupied when the fake source emits an occupied event', () => {
    // Arrange - render app & assert offline status
    const fakeSource = renderApp();
    expect(screen.getByLabelText('D-A.01: Offline')).toBeInTheDocument();

    // Act - emit occupied event
    act(() => fakeSource.emit(valid));

    // Assert - status should be Occupied
    expect(screen.getByLabelText('D-A.01: Occupied')).toBeInTheDocument();
    // Other unchanged desks should still be offline
    expect(screen.getByLabelText('D-A.02: Offline')).toBeInTheDocument();
  });

  it('OC-08: the desk follows the next event', () => {
    // Arrange - render app
    const fakeSource = renderApp();
    // Act - emit for D-A.01 with occupied: true, then a second one with a later date
    act(() => {
      fakeSource.emit({ ...valid, at: '2026-12-07T09:55:00+01:00' });
      fakeSource.emit({
        ...valid,
        occupied: false,
        at: '2026-12-07T09:59:30+01:00',
      });
    });
    // Assert - D-A.01 is shown as 'Free'
    expect(screen.getByLabelText('D-A.01: Free')).toBeInTheDocument();
  });
});

describe('OC-06 — rejected input never reaches the store', () => {
  it('OC-06: an invalid payload does not change the floor plan', () => {
    // Arrange - render app with fake source
    const fakeSource = renderApp();
    // Act - emit a valid & then a broken payload for D-A.01: occupied: 'yes'
    act(() => fakeSource.emit(valid));
    expect(screen.getByLabelText('D-A.01: Occupied')).toBeInTheDocument();
    act(() => fakeSource.emit({ ...valid, occupied: 0, at: '2026-12-07T09:59:45+01:00', }));
    // Assert - D-A.01 is still 'Occupied' as store ignores sensor event(parseSensorEvent correctly flags it as false)
    expect(screen.getByLabelText('D-A.01: Occupied')).toBeInTheDocument();
  });

  it('OC-06: an event more than 1 min in the future does not change the floor plan', () => {
    // Arrange - render app, D-A.01 is occupied by a valid event
    const fakeSource = renderApp();
    act(() => fakeSource.emit(valid));
    expect(screen.getByLabelText('D-A.01: Occupied')).toBeInTheDocument();

    // Act - emit a 'free' event 2 min after NOW (10:02 Amsterdam): only rejected if the store passes clock() to the parser
    act(() => fakeSource.emit({ ...valid, occupied: false, at: '2026-12-07T10:02:00+01:00' }));

    // Assert - D-A.01 is still 'Occupied'
    expect(screen.getByLabelText('D-A.01: Occupied')).toBeInTheDocument();
  });
});

describe('OC-07 — the map follows the clock without new events', () => {
  // dont leave fake timers running
  afterEach(() => {
    vi.useRealTimers();
  })
  it('OC-07: a desk turns offline 10 min after its last event', () => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    const fakeSource = renderApp(Date.now);
    act(() => fakeSource.emit({ ...valid, occupied: true, at: new Date(NOW).toISOString() }))
    expect(screen.getByLabelText('D-A.01: Occupied')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(10 * 60_000));
    expect(screen.getByLabelText('D-A.01: Offline')).toBeInTheDocument();
  });
  it('OC-07: fake timers should be removed after unmount', () => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    const { unmount } = render(<App sensorSource={createFakeSensorSource()} clock={Date.now} />);
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
})
