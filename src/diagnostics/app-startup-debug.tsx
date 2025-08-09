import React, { useEffect } from 'react';

export const AppStartupDebug = () => {
  useEffect(() => {
    console.log('=== APP STARTUP DEBUG ===');
    console.log('1. React loaded:', !!React);
    console.log('2. Window object:', typeof window);
    console.log('3. Document ready state:', document.readyState);
    
    // Check for common runtime errors
    window.addEventListener('error', (event) => {
      console.error('Runtime error caught:', {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        error: event.error
      });
    });

    window.addEventListener('unhandledrejection', (event) => {
      console.error('Unhandled promise rejection:', event.reason);
    });

    // Check if root element exists
    const rootElement = document.getElementById('root');
    console.log('4. Root element exists:', !!rootElement);
    
    // Check localStorage
    try {
      console.log('5. LocalStorage accessible:', !!localStorage);
      console.log('6. Auth status:', localStorage.getItem('isAuthenticated'));
    } catch (e) {
      console.error('LocalStorage error:', e);
    }

    console.log('=== END DEBUG ===');
  }, []);

  return null;
};