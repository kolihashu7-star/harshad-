

import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Debug: Show something immediately
document.getElementById('root').innerHTML = '<div style="padding:20px;color:white;background:#1a1a2a;">Loading...</div>';

console.log('Chamunda Digital - Starting app...');

// Global error handler
window.onerror = function(msg, url, lineNo, columnNo, error) {
  console.error('Global Error:', { msg, url, lineNo, columnNo, error });
  return false;
};

window.onunhandledrejection = function(event) {
  console.error('Unhandled Promise Rejection:', event.reason);
};

try {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
  console.log('Chamunda Digital - App rendered successfully!');
} catch (error) {
  console.error('Error rendering app:', error);
  document.getElementById('root').innerHTML = `
    <div style="padding: 20px; color: red; background: #1a1a1a; min-height: 100vh;">
      <h1>Error Loading App</h1>
      <pre>${error.message}</pre>
      <pre>${error.stack}</pre>
    </div>
  `;
}

