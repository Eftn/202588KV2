import React from 'react'
import ReactDOM from 'react-dom/client'
import './test-baseagent'

console.log('[main-test] Test entry point loaded');

// Simple test component
function TestApp() {
  return (
    <div style={{ padding: '20px' }}>
      <h1>BaseAgent Test</h1>
      <p>Check the console for test results.</p>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <TestApp />
  </React.StrictMode>,
)