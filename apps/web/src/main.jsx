import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

if (import.meta.env.PROD && 'serviceWorker' in navigator)
  navigator.serviceWorker.register('/sw.js').catch(() => {});
const offline = document.createElement('div');
offline.setAttribute('role', 'status');
offline.className = 'bg-wash text-ink text-center';
document.body.prepend(offline);
function connectivity() {
  offline.textContent = navigator.onLine ? '' : 'Offline. Reconnect before saving changes.';
}
window.addEventListener('offline', connectivity);
window.addEventListener('online', connectivity);
connectivity();
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
