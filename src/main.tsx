import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { createSimulator } from './adapters/simulator.ts'

declare global {
  interface Window {
    __simulator?: { emit(raw: unknown): void };
  }
}

const searchParams = new URLSearchParams(window.location.search);
const mode = searchParams.get('sim') === "manual" ? 'manual' : 'auto';
const simulator = createSimulator(mode);

if (mode === 'manual') {
  window.__simulator = simulator;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App sensorSource={simulator} clock={Date.now} />
  </StrictMode>,
)
