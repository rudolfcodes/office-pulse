import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { createFakeSensorSource } from './adapters/sensorSource.ts'

// TODO OC-09: replace with the simulator
const fakeSource = createFakeSensorSource();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App sensorSource={fakeSource} clock={Date.now} />
  </StrictMode>,
)
