console.log('[main.tsx] Starting to load main.tsx');

import './debug-baseagent-error.js' // Add debug script first
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter as Router } from 'react-router-dom'
import App from './App'

console.log('[main.tsx] Imports completed, attempting to mount React app');

const rootElement = document.getElementById('root');
console.log('[main.tsx] Root element:', rootElement);

if (rootElement) {
  console.log('[main.tsx] Creating React root and rendering app');
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <Router future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true
      }}>
        <App />
      </Router>
    </React.StrictMode>,
  )
  console.log('[main.tsx] React app render call completed');
} else {
  console.error('[main.tsx] ERROR: Could not find root element!');
}