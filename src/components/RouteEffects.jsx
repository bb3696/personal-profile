import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { routeMeta } from '../data/routeMetadata';

export default function RouteEffects() {
  const { pathname, hash, key } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (pathname.replace(/\/+$/, '') === '/projects' && hash === '#travel-log') {
      navigate('/#travel-log', { replace: true });
      return;
    }
    const { title, description } = routeMeta(pathname);
    document.title = title;
    for (const [selector, content] of [
      ['meta[name="description"]', description],
      ['meta[property="og:description"]', description],
      ['meta[property="og:title"]', title],
      ['meta[name="twitter:description"]', description],
      ['meta[name="twitter:title"]', title],
    ])
      document.querySelector(selector)?.setAttribute('content', content);
    const target = hash && document.getElementById(hash.slice(1));
    if (target) {
      target.scrollIntoView();
      target.focus({ preventScroll: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [pathname, hash, key, navigate]);
  return null;
}
