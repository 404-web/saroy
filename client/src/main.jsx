import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { store } from './app/store';
import App from './App';
import { useMediaQuery } from './hooks/useMediaQuery';
import './styles/index.css';

function Toasts() {
  const desktop = useMediaQuery('(min-width: 768px)');
  return (
    <Toaster
      position={desktop ? 'bottom-right' : 'top-center'}
      toastOptions={{
        duration: 4000,
        style: { background: '#1C1612', color: '#F5EFE6', border: '1px solid #3A2F27', borderRadius: 14, fontSize: 14, padding: '12px 16px' },
        iconTheme: { primary: '#C9A24A', secondary: '#0F0E0D' },
        success: { iconTheme: { primary: '#4F8A5B', secondary: '#fff' } },
        error: { iconTheme: { primary: '#C4553A', secondary: '#fff' } },
      }}
    />
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <App />
        <Toasts />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>,
);
