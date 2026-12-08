import { describe, expect, it } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import App from './App';
import { createFakeSensorSource } from './adapters/sensorSource';

const NOW = Date.UTC(2026, 11, 7, 9, 0); // Mon 7 Dec 2026, 10:00 Amsterdam

// valid raw payload, as sensor would send it
const valid = {
  type: 'occupancy',
  spaceId: 'D-A.01',
  occupied: true,
  at: '2026-12-07T09:59:30+01:00',
};

// render app with fake source & fixed clock
const renderApp = () => {
  const fakeSource = createFakeSensorSource();
  render(<App sensorSource={fakeSource} clock={() => NOW} />);

  return fakeSource;
}

describe('OC-08 — live sensor events reach the floor plan', () => {
  it('OC-08: a desk shows occupied when the fake source emits an occupied event', () => {
    // Arrange
    const fakeSource = renderApp();
    expect(screen.getByLabelText('D-A.01: Offline')).toBeInTheDocument();

    // Act
    act(() => fakeSource.emit(valid));

    // Assert
    expect(screen.getByLabelText('D-A.01: Occupied')).toBeInTheDocument();
    // Other unchanged desks should still be offline
    expect(screen.getByLabelText('D-A.02: Offline')).toBeInTheDocument();
  });

  // Arrange: render the app with the fake source
  // Act:     (inside act) emit for D-A.01 with occupied: true,
  //          then (inside act) emit occupied: false with a LATER `at`
  // Assert:  D-A.01 is shown as 'Free'
  //            → proves the store keeps applying events (OC-01 + OC-02 through the whole chain)
  it.todo('OC-08: the desk follows the next event');
});

describe('OC-06 — rejected input never reaches the store', () => {
  // Arrange: render the app with the fake source
  // Act:     (inside act) emit a BROKEN payload for D-A.01 — e.g. occupied: 'yes'
  // Assert:  D-A.01 is still 'Offline'
  //            → the store ignored it: parseSensorEvent said ok: false, nothing was stored
  it.todo('OC-06: an invalid payload does not change the floor plan');
});
