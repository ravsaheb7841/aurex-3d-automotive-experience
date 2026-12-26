import type { PolicySlug } from '@/data/policies';

export function getPolicySlug(pathname: string): PolicySlug | null {
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';
  return normalizedPath === '/privacy' ||
    normalizedPath === '/legal' ||
    normalizedPath === '/cookies'
    ? normalizedPath.slice(1) as PolicySlug
    : null;
}

export function homeSectionHref(hash: string): string {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  return pathname === '/' || pathname === '/index.html' ? hash : `/${hash}`;
}
