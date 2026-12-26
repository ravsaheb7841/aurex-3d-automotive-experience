import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  createGsapContext,
  gsap,
  scheduleScrollTriggerRefresh,
  useReducedMotion,
} from '@/animations/gsap';
import { carScrollMotion } from '@/animations/carScrollMotion';

const Car3D = lazy(() => import('@/components/Car3D'));

const storyScenes = [
  {
    label: 'Arrival',
    eyebrow: 'AUREX · PUNE STUDIO',
    title: 'AUREX',
    subtitle: 'Beyond Limits',
    description:
      'Hand-built in Koregaon Park. Limited series for drivers who measure the road in moments, not kilometres.',
    action: { label: 'Explore the collection', href: '#collection' },
  },
  {
    label: 'Sculpture',
    eyebrow: '01 · SHAPED IN PUNE',
    title: 'Form follows force.',
    subtitle: 'Every line has a purpose.',
    description:
      'A low, deliberate silhouette. Carbon surfaces, measured airflow, and a stance that feels in motion even at rest.',
    action: { label: 'Discover the design', href: '#design' },
  },
  {
    label: 'Performance',
    eyebrow: '02 · FOR THE LONG ROAD',
    title: 'Control the moment.',
    subtitle: 'Power, made personal.',
    description:
      'Response, stability and precision — for the Sea Link, the expressway, and the night run toward the hills.',
    action: { label: 'Explore engineering', href: '#performance' },
  },
  {
    label: 'Craft',
    eyebrow: '03 · APPOINTED BY HAND',
    title: 'Every detail, felt.',
    subtitle: 'A cockpit finished in Pune.',
    description:
      'Tactile materials and a focused driving seat, set by hand in Koregaon Park, from the first touch to the last kilometre.',
    action: { label: 'Step inside', href: '#interior' },
  },
  {
    label: 'Handover',
    eyebrow: '04 · YOUR AUREX',
    title: 'Make it yours.',
    subtitle: 'Then name the city.',
    description:
      'Specify the finish at the studio. Collect the car in Bandra West, Indiranagar, or Jubilee Hills.',
    action: { label: 'Enter the studio', href: '#configurator' },
  },
];

function HeroCar3DLazy() {
  const [mount3D, setMount3D] = useState(false);

  useEffect(() => {
    const idle = window.setTimeout(() => setMount3D(true), 50);
    return () => window.clearTimeout(idle);
  }, []);

  return (
    <div className="absolute inset-0">
      {mount3D ? (
        <Suspense fallback={<div className="absolute inset-0 bg-carbon-950" />}>
          <Car3D fallbackSrc="" />
        </Suspense>
      ) : (
        <div className="absolute inset-0 bg-carbon-950" />
      )}
    </div>
  );
}

export default function Hero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeScene, setActiveScene] = useState(0);
  const reducedMotion = useReducedMotion();
  const progress = (activeScene / (storyScenes.length - 1)) * 100;

  useLayoutEffect(() => {
    carScrollMotion.progress = 0;
    carScrollMotion.yaw = 0;
    carScrollMotion.storyProgress = 0;
    if (reducedMotion) return;

    const section = sectionRef.current;
    if (!section) return;

    const context = createGsapContext(section, () => {
      const sceneElements = Array.from(section.querySelectorAll<HTMLElement>('[data-story-scene]'));
      if (!sceneElements.length) return;

      gsap.set(sceneElements, { autoAlpha: 0, y: 22 });
      gsap.set(sceneElements[0], { autoAlpha: 1, y: 0 });

      const entrance = gsap.timeline({ defaults: { ease: 'power3.out' } });
      entrance.fromTo(
        '[data-hero-car]',
        { autoAlpha: 0, x: 28 },
        { autoAlpha: 1, x: 0, duration: 1.5 },
        0,
      );
      entrance.fromTo(
        '[data-hero-eyebrow]',
        { autoAlpha: 0, y: 18 },
        { autoAlpha: 1, y: 0, duration: 0.7 },
        0.1,
      );
      entrance.fromTo(
        '[data-hero-title]',
        { autoAlpha: 0, y: 46 },
        { autoAlpha: 1, y: 0, duration: 1.1 },
        0.2,
      );
      entrance.fromTo(
        '[data-hero-subtitle]',
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.7 },
        0.48,
      );
      entrance.fromTo(
        '[data-hero-rule]',
        { scaleX: 0 },
        { scaleX: 1, duration: 0.8, ease: 'power2.out' },
        0.62,
      );
      entrance.fromTo(
        '[data-hero-copy]',
        { autoAlpha: 0, y: 18 },
        { autoAlpha: 1, y: 0, duration: 0.8 },
        0.72,
      );
      entrance.fromTo(
        section.querySelectorAll('[data-hero-actions] a'),
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.12 },
        0.9,
      );

      const storyboard = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const sceneIndex = Math.min(
              storyScenes.length - 1,
              Math.round(self.progress * (storyScenes.length - 1)),
            );
            setActiveScene((current) => (current === sceneIndex ? current : sceneIndex));
          },
        },
      });

      storyboard.to(
        carScrollMotion,
        {
          progress: 1,
          storyProgress: storyScenes.length - 1,
          yaw: 0.2,
          duration: storyScenes.length - 1,
          ease: 'none',
        },
        0,
      );

      sceneElements.slice(1).forEach((scene, index) => {
        const transitionPosition = index + 0.8;
        storyboard.to(
          sceneElements[index],
          { autoAlpha: 0, y: -16, duration: 0.2, ease: 'none' },
          transitionPosition,
        );
        storyboard.to(scene, { autoAlpha: 1, y: 0, duration: 0.2, ease: 'none' }, transitionPosition);
      });
    });

    scheduleScrollTriggerRefresh();
    return () => {
      context.revert();
      carScrollMotion.progress = 0;
      carScrollMotion.yaw = 0;
      carScrollMotion.storyProgress = 0;
    };
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="top"
      className={reducedMotion ? 'relative bg-carbon-950' : 'relative min-h-[500vh] bg-carbon-950'}
      aria-label="AUREX, built in Pune"
    >
      <div
        className={
          reducedMotion
            ? 'relative'
            : 'cinematic-stage grain sticky top-0 h-screen overflow-hidden'
        }
      >
        {!reducedMotion && (
          <div data-hero-car className="absolute inset-0 z-0">
            <HeroCar3DLazy />
          </div>
        )}

        {!reducedMotion && (
          <>
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-carbon-950/75 via-carbon-950/15 to-transparent"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-carbon-950 via-transparent to-carbon-950/35"
            />
          </>
        )}

        <div
          className={
            reducedMotion
              ? 'relative z-20'
              : 'cinematic-story-scenes pointer-events-none absolute inset-0 z-20'
          }
        >
          {storyScenes.map((scene, index) => {
            const SceneHeading = index === 0 ? 'h1' : 'h2';
            const sceneActive = reducedMotion || activeScene === index;
            return (
              <article
                key={scene.label}
                data-story-scene
                data-story-index={index}
                aria-hidden={sceneActive ? undefined : true}
                className={
                  reducedMotion
                    ? `container-x relative flex items-center py-24 ${
                        index === 0 ? 'min-h-screen' : 'min-h-[70vh] border-t border-carbon-800'
                      }`
                    : `cinematic-story-panel container-x absolute inset-0 flex items-center ${
                        index === 4 ? 'md:justify-end md:text-right' : ''
                      }`
                }
              >
                {reducedMotion && index === 0 && (
                  <>
                    <div className="absolute inset-0 z-0">
                      <HeroCar3DLazy />
                    </div>
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-carbon-950/80 via-carbon-950/35 to-carbon-950/10"
                    />
                  </>
                )}
                {index === 2 && !reducedMotion && (
                  <svg
                    aria-hidden="true"
                    className="story-road-trail pointer-events-none absolute inset-x-0 bottom-20 h-40 w-full sm:h-56"
                    viewBox="0 0 1200 220"
                    preserveAspectRatio="none"
                  >
                    <path d="M-40 176 C160 176 270 42 470 92 S820 168 1240 22" />
                    <path d="M-40 196 C180 196 292 62 492 112 S840 188 1240 42" />
                  </svg>
                )}
                <div className="relative z-20 max-w-[min(100%,36rem)]">
                  <p
                    data-hero-eyebrow={index === 0 ? 'true' : undefined}
                    className="font-display text-[11px] font-medium uppercase tracking-[0.28em] text-racing-bright sm:text-[12px]"
                  >
                    {scene.eyebrow}
                  </p>
                  <SceneHeading
                    data-hero-title={index === 0 ? 'true' : undefined}
                    className={`mt-7 font-display font-light uppercase leading-[0.94] tracking-wide text-silver ${
                      index === 0
                        ? 'text-6xl sm:text-7xl md:text-8xl lg:text-9xl'
                        : 'max-w-[11ch] text-4xl sm:text-5xl md:text-6xl lg:text-7xl'
                    }`}
                  >
                    <span className={index === 0 ? 'metal-text' : ''}>{scene.title}</span>
                  </SceneHeading>
                  {index === 0 ? (
                    <p
                      data-hero-subtitle
                      className="mt-5 font-display text-lg font-light uppercase tracking-[0.45em] text-silver-dim sm:text-2xl"
                    >
                      {scene.subtitle}
                    </p>
                  ) : (
                    <p className="mt-4 font-serif text-lg italic text-graphite-200 sm:text-xl">
                      {scene.subtitle}
                    </p>
                  )}
                  <div
                    data-hero-rule={index === 0 ? 'true' : undefined}
                    className={`mt-8 h-px w-40 bg-gradient-to-r from-racing to-transparent ${
                      index === 4 && !reducedMotion ? 'md:ml-auto md:origin-right' : 'origin-left'
                    }`}
                  />
                  <p
                    data-hero-copy={index === 0 ? 'true' : undefined}
                    className="mt-8 max-w-md text-sm leading-relaxed text-graphite-200 sm:text-[15px]"
                  >
                    {scene.description}
                  </p>
                  <div
                    data-hero-actions={index === 0 ? 'true' : undefined}
                    className={`mt-9 flex flex-col gap-3 sm:flex-row ${
                      sceneActive ? 'pointer-events-auto' : 'pointer-events-none'
                    }`}
                  >
                    <a
                      href={scene.action.href}
                      tabIndex={sceneActive ? undefined : -1}
                      className="btn-primary min-h-12"
                    >
                      {scene.action.label}
                    </a>
                    {index === 0 && (
                      <a
                        href="#configurator"
                        tabIndex={sceneActive ? undefined : -1}
                        className="btn-ghost min-h-12"
                      >
                        Configure yours
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {!reducedMotion && (
          <div className="absolute inset-x-0 bottom-5 z-30 flex items-end justify-between px-6 sm:bottom-8 sm:px-10 lg:px-16">
            <div className="flex items-center gap-3">
              <span className="font-display text-[9px] uppercase tracking-[0.2em] text-graphite-400">
                Scroll to explore
              </span>
              <ChevronDown size={15} strokeWidth={1.25} className="text-racing-bright" />
            </div>

            <span className="min-w-[58px] text-right font-display text-[9px] uppercase tracking-[0.15em] text-graphite-300">
              {String(activeScene + 1).padStart(2, '0')} / {String(storyScenes.length).padStart(2, '0')}
            </span>

            <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-carbon-700">
              <div
                className="h-full bg-racing transition-[width] duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}