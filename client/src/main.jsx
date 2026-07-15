import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// Set global API URL based on environment variable for seamless deployment
window.API_URL = import.meta.env.VITE_API_URL || `${window.API_URL}`;

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
