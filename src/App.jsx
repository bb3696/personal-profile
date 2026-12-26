import { Component, lazy, Suspense } from 'react';
import { Link, Routes, Route, useLocation } from 'react-router-dom';
import './css/App.css';
import './css/animation.css';
import TopNav from './components/TopNav';
import Footer from './components/Footer';
import Home from './pages/Home';
import Projects from './pages/Projects';
import RouteEffects from './components/RouteEffects';

const Parks = lazy(() => import('./pages/Parks'));
const USMap = lazy(() => import('./pages/USMap'));

class PageBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="route-fallback" id="main">
        <h1>This page couldn’t load</h1>
        <button className="button" onClick={() => window.location.reload()}>Reload page</button>
      </main>
    );
  }
}

export default function App() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/$/, '') || '/';

  const atlas = path === '/parks' || path === '/usmap';

  return (
    <>
      {!atlas && <TopNav />}
      <PageBoundary key={path}>
        <Suspense fallback={<main className="route-fallback" aria-live="polite">Loading…</main>}>
          <RouteEffects />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/parks" element={<Parks />} />
            <Route path="/usmap" element={<USMap />} />
            <Route path="*" element={
              <main className="route-fallback" id="main">
                <h1>Page not found</h1>
                <Link className="button primary" to="/">Back to home</Link>
              </main>
            } />
          </Routes>
          <Footer />
        </Suspense>
      </PageBoundary>
    </>
  );
}
