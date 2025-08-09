// Minimal test to isolate BaseAgent loading issue
console.log('[test-app-minimal] Starting minimal app test...');

import React from 'react';
import ReactDOM from 'react-dom/client';

console.log('[test-app-minimal] React imports successful');

// Test if we can render a basic app without KokaviYAH's Guard
const MinimalApp = () => {
    console.log('[MinimalApp] Component rendering');
    return (
        <div style={{ padding: '20px' }}>
            <h1>Minimal App Test</h1>
            <p>If you see this, React is working without KokaviYAH's Guard</p>
            <button onClick={() => {
                console.log('Button clicked - testing dynamic import');
                // Try to import KokaviYAH's Guard dynamically
                import('./agents/KokaviyahsGuard')
                    .then(module => {
                        console.log('✅ KokaviYAH\'s Guard loaded successfully:', module);
                    })
                    .catch(error => {
                        console.error('❌ Failed to load KokaviYAH\'s Guard:', error);
                    });
            }}>
                Test Load KokaviYAH's Guard
            </button>
        </div>
    );
};

console.log('[test-app-minimal] About to render app...');

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(<MinimalApp />);

console.log('[test-app-minimal] App rendered successfully');