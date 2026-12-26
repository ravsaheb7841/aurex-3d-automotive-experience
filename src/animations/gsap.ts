import { useEffect, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let refreshFrame: number | null = null;

export function createGsapContext(scope: Element, setup: () => void) {
  return gsap.context(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setup();
  }, scope);
}

export function revealOnScroll(
  target: Element | Element[],
  trigger: Element,
  options: { y?: number; duration?: number; stagger?: number; start?: string } = {}
) {
  const { y = 28, duration = 0.85, stagger = 0, start = 'top 84%' } = options;

  return gsap.fromTo(
    target,
    { autoAlpha: 0, y },
    {
      autoAlpha: 1,
      y: 0,
      duration,
      stagger,
      ease: 'power3.out',
      scrollTrigger: {
        trigger,
        start,
        toggleActions: 'play none none reverse',
        invalidateOnRefresh: true,
      },
    }
  );
}

export function scheduleScrollTriggerRefresh() {
  if (refreshFrame !== null) cancelAnimationFrame(refreshFrame);
  refreshFrame = requestAnimationFrame(() => {
    refreshFrame = null;
    ScrollTrigger.refresh();
  });
}

export function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReducedMotion(query.matches);
    query.addEventListener('change', updatePreference);
    return () => query.removeEventListener('change', updatePreference);
  }, []);

  return reducedMotion;
}

export { gsap, ScrollTrigger };
