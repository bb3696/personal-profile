import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';

const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';
const root = document.getElementById('root');
const app = (
  <StrictMode>
    <BrowserRouter basename={basename}>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// Hosts with an SPA rewrite can also return the home shell for a deep link.
const path = window.location.pathname.slice(basename === '/' ? 0 : basename.length);
if (root.dataset.page === (path.replace(/\/$/, '') || '/')) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
