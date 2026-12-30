import { useCallback, useEffect, useState } from 'react';

export type RouteMatch =
  | { page: 'home' }
  | { page: 'services' }
  | { page: 'service-detail'; slug: string }
  | { page: 'solutions' }
  | { page: 'results' }
  | { page: 'result-detail'; id: string }
  | { page: 'tools' }
  | { page: 'insights' }
  | { page: 'insight-detail'; id: string }
  | { page: 'pricing' }
  | { page: 'about' }
  | { page: 'careers' }
  | { page: 'contact' }
  | { page: 'blueprint' }
  | { page: 'admin' };

function getPathFromHash(): string {
  const raw = window.location.hash;
  if (!raw || raw === '#' || raw === '#/') return '/';
  if (raw.startsWith('#/')) {
    return raw.slice(1).split('?')[0].replace(/\/+$/, '') || '/';
  }
  return '/';
}

export function parseRoute(pathname: string): RouteMatch {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return { page: 'home' };
  if (clean === '/services') return { page: 'services' };
  if (clean.startsWith('/services/')) {
    return { page: 'service-detail', slug: clean.slice('/services/'.length) };
  }
  if (clean === '/solutions') return { page: 'solutions' };
  if (clean === '/results') return { page: 'results' };
  if (clean.startsWith('/results/')) {
    return { page: 'result-detail', id: clean.slice('/results/'.length) };
  }
  if (clean === '/tools') return { page: 'tools' };
  if (clean === '/insights') return { page: 'insights' };
  if (clean.startsWith('/insights/')) {
    return { page: 'insight-detail', id: clean.slice('/insights/'.length) };
  }
  if (clean === '/pricing') return { page: 'pricing' };
  if (clean === '/about') return { page: 'about' };
  if (clean === '/careers') return { page: 'careers' };
  if (clean === '/contact') return { page: 'contact' };
  if (clean === '/blueprint') return { page: 'blueprint' };
  if (clean === '/admin' || clean.startsWith('/admin/')) return { page: 'admin' };
  return { page: 'home' };
}

export function navigateTo(path: string) {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const targetHash = `#${normalized}`;
  if (window.location.hash !== targetHash) {
    window.location.hash = targetHash;
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

export function useHashRoute() {
  const [path, setPath] = useState<string>(() => getPathFromHash());

  useEffect(() => {
    const handleHashChange = () => {
      setPath(getPathFromHash());
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback((to: string) => {
    navigateTo(to);
  }, []);

  return { path, route: parseRoute(path), navigate };
}
