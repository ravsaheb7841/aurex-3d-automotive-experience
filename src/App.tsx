import { lazy, Suspense } from 'react';
import { getPolicySlug } from '@/utils/routes';

const HomePage = lazy(() => import('@/pages/HomePage'));
const PolicyPage = lazy(() => import('@/components/PolicyPage'));

function AppLoading() {
  return (
    <div
      role="status"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-carbon-950"
    >
      <span className="font-display text-2xl font-medium uppercase tracking-huge text-silver">
        AUREX
      </span>
      <span className="aurex-loader-line" />
      <span className="mt-4 font-display text-[9px] uppercase tracking-[0.3em] text-graphite-300">
        Beyond Limits
      </span>
    </div>
  );
}

export default function App() {
  const policySlug = getPolicySlug(window.location.pathname);

  if (policySlug) {
    return (
      <Suspense fallback={<AppLoading />}>
        <PolicyPage slug={policySlug} />
      </Suspense>
    );
  }

  return (
    <Suspense fallback={<AppLoading />}>
      <HomePage />
    </Suspense>
  );
}
