import React from 'react';

function App() {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Minimal App - No Agent System</h1>
      <p>If you see this, React is working without the agent system.</p>
      <p>Current time: {new Date().toLocaleTimeString()}</p>
    </div>
  );
}

export default App;