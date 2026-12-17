import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

try {
  const redirect = sessionStorage.getItem('redirect');
  if (redirect) {
    sessionStorage.removeItem('redirect');
    const route = redirect.startsWith('/') ? redirect : '/' + redirect;
    if (/^\/(?:parks|usmap|projects)?\/?(?:[?#].*)?$/.test(route)) {
      window.history.replaceState(null, '', import.meta.env.BASE_URL.replace(/\/$/, '') + route);
    }
  }
} catch {
  /* A visitor may disable storage entirely; reading the portfolio must still work. */
}
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
