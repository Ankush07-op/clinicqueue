import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { QueueProvider } from './context/QueueContext.jsx'; // <-- Import the provider
import './assets/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueueProvider> {/* <-- Wrap the App */}
      <App />
    </QueueProvider>
  </React.StrictMode>,
);