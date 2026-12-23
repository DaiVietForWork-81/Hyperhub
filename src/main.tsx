import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/fonts.css';
import './styles/globals.css';
import './styles/motion.css';
import './styles/hyperhub.css';
import { ErrorBoundary } from './components/ErrorBoundary';

// Bật hệ thống scroll-reveal & intro animation (tự tắt khi user chọn Reduced Motion)
if (
  typeof window !== 'undefined' &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches
) {
  document.documentElement.classList.add('hh-motion');
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
