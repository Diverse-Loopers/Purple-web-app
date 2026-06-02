import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { Toaster } from 'react-hot-toast';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
      <Toaster position="top-right" toastOptions={{
        style: { background: '#1a1a2e', color: '#fff', borderRadius: '10px', fontSize: '13px' },
        success: { iconTheme: { primary: '#F8C800', secondary: '#1a1a2e' } },
      }} />
    </AuthProvider>
  </React.StrictMode>
);
