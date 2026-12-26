import { useEffect, useState } from 'react';
import Navigation from '@/components/Navigation';
import Hero from '@/components/Hero';
import Collection from '@/components/Collection';
import Performance from '@/components/Performance';
import ExteriorDesign from '@/components/ExteriorDesign';
import Configurator from '@/components/Configurator';
import Interior from '@/components/Interior';
import Technology from '@/components/Technology';
import Gallery from '@/components/Gallery';
import Enquiry from '@/components/Enquiry';
import Footer from '@/components/Footer';

export default function HomePage() {
  const [loadingVisible, setLoadingVisible] = useState(true);
  const [loadingMounted, setLoadingMounted] = useState(true);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fadeTimer = window.setTimeout(() => setLoadingVisible(false), reducedMotion ? 0 : 280);
    const removeTimer = window.setTimeout(() => setLoadingMounted(false), reducedMotion ? 40 : 620);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  return (
    <div className="min-h-screen bg-carbon-950 text-silver">
      {loadingMounted && (
        <div
          aria-hidden={!loadingVisible}
          role="status"
          className={`aurex-loader ${loadingVisible ? 'aurex-loader-visible' : 'aurex-loader-hidden'}`}
        >
          <span className="font-display text-2xl font-medium uppercase tracking-huge text-silver">
            AUREX
          </span>
          <span className="aurex-loader-line" />
          <span className="mt-4 font-display text-[9px] uppercase tracking-[0.3em] text-graphite-300">
            Beyond Limits
          </span>
        </div>
      )}
      <Navigation />
      <main>
        <Hero />
        <Collection />
        <Performance />
        <ExteriorDesign />
        <Configurator />
        <Interior />
        <Technology />
        <Gallery />
        <Enquiry />
      </main>
      <Footer />
    </div>
  );
}
