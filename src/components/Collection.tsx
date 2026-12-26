import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import SectionHeading from '@/components/ui/SectionHeading';
import { vehicles } from '@/data/content';
import {
  createGsapContext,
  gsap,
  revealOnScroll,
  scheduleScrollTriggerRefresh,
  useReducedMotion,
} from '@/animations/gsap';

const specs = [
  ['Power', 'power'],
  ['0–100 km/h', 'zeroToSixty'],
  ['Top speed', 'topSpeed'],
  ['Production', 'production'],
] as const;

export default function Collection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const skipSwitchMotion = useRef(true);
  const reducedMotion = useReducedMotion();
  const active = vehicles[activeIndex];

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const context = createGsapContext(section, () => {
      const heading = section.querySelector('[data-collection-heading]');
      if (heading) revealOnScroll(heading, heading, { y: 22 });

      const feature = section.querySelector('[data-collection-feature]');
      if (feature) revealOnScroll(feature, feature, { y: 30, start: 'top 80%' });

      const cards = Array.from(section.querySelectorAll('[data-collection-card]'));
      const cardGrid = section.querySelector('[data-collection-cards]');
      if (cardGrid && cards.length > 0) {
        revealOnScroll(cards, cardGrid, { y: 28, stagger: 0.14, start: 'top 82%' });

        const images = cards
          .map((card) => card.querySelector('[data-collection-card-image]'))
          .filter((image): image is HTMLImageElement => image instanceof HTMLImageElement);
        gsap.fromTo(
          images,
          { scale: 1.06 },
          {
            scale: 1,
            duration: 1.05,
            stagger: 0.14,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: cardGrid,
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          },
        );
      }
    });

    scheduleScrollTriggerRefresh();
    return () => context.revert();
  }, [reducedMotion]);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;
    if (skipSwitchMotion.current) {
      skipSwitchMotion.current = false;
      return;
    }

    const context = createGsapContext(section, () => {
      const details = section.querySelector('[data-collection-details]');
      if (details) {
        gsap.fromTo(
          details,
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: 'power2.out',
            clearProps: 'opacity,transform',
          },
        );
      }

      const image = section.querySelector('[data-collection-active-image]');
      if (image instanceof HTMLImageElement) {
        gsap.fromTo(
          image,
          { scale: 1.045 },
          {
            scale: 1,
            duration: 0.8,
            ease: 'power2.out',
            clearProps: 'transform',
          },
        );
      }
    });

    scheduleScrollTriggerRefresh();
    return () => context.revert();
  }, [activeIndex, reducedMotion]);

  if (!active) return null;

  function showVehicle(index: number) {
    setActiveIndex((index + vehicles.length) % vehicles.length);
  }

  function onTabKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const next = (activeIndex + delta + vehicles.length) % vehicles.length;
    showVehicle(next);
    const tabs = event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    tabs[next]?.focus();
  }

  return (
    <section ref={sectionRef} id="collection" className="relative bg-carbon-950 py-28 md:py-36">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div data-collection-heading>
            <SectionHeading
              label="From the studio"
              title="The numbered cars"
              description="Finished by hand in Koregaon Park, Pune. Private handovers in Bandra West, Indiranagar, and Jubilee Hills — each car built to order, then numbered."
            />
          </div>
          <div
            className="flex gap-2 md:pb-2"
            role="tablist"
            aria-label="Choose a car"
            onKeyDown={onTabKeyDown}
          >
            {vehicles.map((vehicle, index) => {
              const selected = index === activeIndex;
              return (
                <button
                  key={vehicle.id}
                  id={`collection-tab-${vehicle.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="collection-detail"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => showVehicle(index)}
                  className={`flex h-11 w-12 items-center focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-racing ${
                    selected ? 'text-racing' : 'text-carbon-600 hover:text-carbon-500'
                  }`}
                >
                  <span className="sr-only">{vehicle.name}</span>
                  <span
                    className={`h-1 w-full transition-colors duration-300 ${
                      selected ? 'bg-racing' : 'bg-carbon-600'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:items-center">
          <div data-collection-feature className="relative lg:col-span-7">
            <div className="card-frame relative aspect-[16/10] overflow-hidden">
              {vehicles.map((vehicle, index) => {
                const selected = index === activeIndex;
                return (
                  <img
                    key={vehicle.id}
                    src={vehicle.image}
                    alt={selected ? `${vehicle.name} — ${vehicle.tagline}` : ''}
                    loading={selected ? 'eager' : 'lazy'}
                    data-collection-active-image={selected ? 'true' : undefined}
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                      selected ? 'z-10 opacity-100' : 'opacity-0'
                    }`}
                  />
                );
              })}
              <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-carbon-950/80 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 z-20">
                <span className="font-display text-[11px] uppercase tracking-widest2 text-graphite-200">
                  {active.series}
                </span>
              </div>
            </div>
          </div>

          <div
            id="collection-detail"
            role="tabpanel"
            aria-live="polite"
            aria-labelledby={`collection-tab-${active.id}`}
            className="lg:col-span-5"
          >
            <div key={active.id} data-collection-details>
              <h3 className="font-display text-4xl font-light uppercase tracking-wide text-silver md:text-5xl">
                {active.name}
              </h3>
              <p className="mt-2 font-serif text-xl italic text-graphite-300">{active.tagline}</p>
              <p className="mt-3 font-display text-[11px] uppercase tracking-[0.18em] text-graphite-400">
                Pune studio
              </p>
              <div className="mt-6 h-px w-16 bg-racing/70" />
              <p className="mt-6 text-[15px] leading-relaxed text-graphite-300">{active.description}</p>

              <dl className="mt-10 grid grid-cols-2 gap-px bg-carbon-700">
                {specs.map(([term, key]) => (
                  <div key={key} className="bg-carbon-900 px-6 py-5">
                    <dt className="text-[10px] uppercase tracking-[0.2em] text-graphite-400">{term}</dt>
                    <dd className="mt-2 font-display text-2xl font-light text-silver">{active.spec[key]}</dd>
                  </div>
                ))}
              </dl>

              <a
                href="#enquiry"
                className="group mt-10 inline-flex items-center gap-3 font-display text-xs font-medium uppercase tracking-widest2 text-silver transition-colors hover:text-racing-bright focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-racing"
              >
                Enquire with the studio
                <ArrowRight
                  size={16}
                  strokeWidth={1.5}
                  className="transition-transform duration-300 group-hover:translate-x-1.5"
                />
              </a>
            </div>
          </div>
        </div>

        <div data-collection-cards className="mt-16 grid gap-6 md:grid-cols-3">
          {vehicles.map((vehicle, index) => {
            const selected = index === activeIndex;
            return (
              <button
                key={vehicle.id}
                data-collection-card
                type="button"
                aria-pressed={selected}
                onClick={() => showVehicle(index)}
                className={`card-frame group relative overflow-hidden text-left transition-colors duration-500 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-racing ${
                  selected ? 'border-graphite-400' : 'hover:border-carbon-500'
                }`}
              >
                <img
                  src={vehicle.image}
                  alt=""
                  loading="lazy"
                  data-collection-card-image
                  className={`aspect-[16/9] w-full object-cover transition-[opacity,transform] duration-700 group-hover:scale-105 ${
                    selected ? 'opacity-90' : 'opacity-50'
                  }`}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-carbon-950 via-carbon-950/20 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between">
                  <div>
                    <p className="font-display text-sm uppercase tracking-[0.2em] text-silver">
                      {vehicle.name}
                    </p>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-graphite-300">
                      {vehicle.series}
                    </p>
                  </div>
                  <span
                    className={`h-2 w-2 rounded-full transition-colors duration-500 ${
                      selected ? 'bg-racing' : 'bg-carbon-600'
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}