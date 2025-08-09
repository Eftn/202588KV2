import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter as Router } from 'react-router-dom'

// Simple test component to verify React is working
const TestApp = () => {
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>ClaimIQ Test Mode</h1>
      <p>React is working! The app is loading...</p>
      <p>Server is running on port 5174</p>
      <hr />
      <h2>Debugging Info:</h2>
      <ul>
        <li>React Version: {React.version}</li>
        <li>Window Location: {window.location.href}</li>
        <li>User Agent: {navigator.userAgent}</li>
      </ul>
      <hr />
      <p>If you see this message, React is working but there may be an issue with the main App component.</p>
      <button onClick={() => window.location.reload()}>Reload Page</button>
    </div>
  );
};

// Try to render the test app
try {
  const rootElement = document.getElementById('root');
  if (rootElement) {
    ReactDOM.createRoot(rootElement).render(
      <React.StrictMode>
        <Router>
          <TestApp />
        </Router>
      </React.StrictMode>
    );
    console.log('Test app rendered successfully');
  } else {
    console.error('Root element not found!');
  }
} catch (error) {
  console.error('Failed to render app:', error);
}