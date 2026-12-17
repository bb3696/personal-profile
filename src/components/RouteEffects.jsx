import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { routeMeta } from '../data/routeMetadata';

export default function RouteEffects() {
  const { pathname, hash } = useLocation();
  const previous = useRef(pathname);
  useEffect(() => {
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
    if (previous.current !== pathname && !hash) window.scrollTo({ top: 0, behavior: 'instant' });
    previous.current = pathname;
  }, [pathname, hash]);
  return null;
}
