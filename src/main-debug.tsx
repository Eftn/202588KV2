import React from 'react'
import ReactDOM from 'react-dom/client'

console.log('=== MAIN DEBUG START ===');
console.log('1. Script loaded');

try {
  console.log('2. React version:', React.version);
  console.log('3. ReactDOM available:', !!ReactDOM);
  
  const rootElement = document.getElementById('root');
  console.log('4. Root element found:', !!rootElement);
  
  if (!rootElement) {
    throw new Error('Root element not found!');
  }
  
  // Simple test component
  const DebugApp = () => {
    console.log('5. DebugApp component rendering');
    return (
      <div style={{ padding: '20px' }}>
        <h1>ClaimIQ Debug Mode</h1>
        <p>If you see this, React is working!</p>
        <button onClick={() => {
          console.log('Button clicked!');
          window.location.href = '/test-app.html';
        }}>
          Go to Test Page
        </button>
      </div>
    );
  };
  
  console.log('6. Creating React root...');
  const root = ReactDOM.createRoot(rootElement);
  
  console.log('7. Rendering app...');
  root.render(
    <React.StrictMode>
      <DebugApp />
    </React.StrictMode>
  );
  
  console.log('8. Render complete!');
  console.log('=== MAIN DEBUG END ===');
  
} catch (error) {
  console.error('=== FATAL ERROR ===');
  console.error('Error during app initialization:', error);
  console.error('Stack trace:', error.stack);
  
  // Show error in DOM
  const rootElement = document.getElementById('root');
  if (rootElement) {
    rootElement.innerHTML = `
      <div style="padding: 20px; color: red;">
        <h1>Application Failed to Load</h1>
        <p>Error: ${error.message}</p>
        <pre>${error.stack}</pre>
      </div>
    `;
  }
}

// Global error handler
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
});