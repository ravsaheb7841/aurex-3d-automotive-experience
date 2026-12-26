import { useLayoutEffect, useRef } from 'react';
import { Gauge, Timer, Wind, Weight } from 'lucide-react';
import SectionHeading from '@/components/ui/SectionHeading';
import {
  createGsapContext,
  gsap,
  revealOnScroll,
  scheduleScrollTriggerRefresh,
} from '@/animations/gsap';

const stats = [
  { icon: Timer, value: 2.9, suffix: ' s', label: '0–100 km/h', decimals: 1 },
  { icon: Gauge, value: 850, suffix: ' HP', label: 'Peak Output', decimals: 0 },
  { icon: Wind, value: 340, suffix: ' km/h', label: 'Terminal Velocity', decimals: 0 },
  { icon: Weight, value: 1240, suffix: ' kg', label: 'Dry Weight', decimals: 0 },
];

const pillars = [
  {
    title: 'Carbon Monocoque',
    body: 'A full tub cured in-house over sixty hours. Torsional rigidity measured beyond 40,000 Nm/deg — with a kerbweight a sedan would envy.',
  },
  {
    title: 'Active Aerodynamics',
    body: 'A deployable rear wing, active flaps and a flat underbody work as one, trading drag for downforce a thousand times per second.',
  },
  {
    title: 'Naturally Aspirated V12',
    body: '9,200 rpm of unfiltered response. No turbos, no synthesis — only twelve cylinders and a titanium exhaust singing at full song.',
  },
];

function formatValue(value: number, decimals: number) {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export default function Performance() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const context = createGsapContext(section, () => {
      const heading = section.querySelector('[data-performance-heading]');
      if (heading) revealOnScroll(heading, heading, { y: 22 });

      const grid = section.querySelector('[data-performance-grid]');
      if (grid) {
        const cards = Array.from(grid.querySelectorAll('[data-performance-card]'));
        const counters = Array.from(grid.querySelectorAll<HTMLElement>('[data-count-target]'));
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: grid,
            start: 'top 78%',
            toggleActions: 'play none none reverse',
            invalidateOnRefresh: true,
          },
        });

        timeline.fromTo(
          cards,
          { autoAlpha: 0, y: 26 },
          { autoAlpha: 1, y: 0, duration: 0.75, stagger: 0.12, ease: 'power3.out' },
          0
        );

        counters.forEach((element) => {
          const target = Number(element.dataset.countTarget);
          const decimals = Number(element.dataset.countDecimals);
          const counter = { value: 0 };
          element.textContent = formatValue(0, decimals);
          timeline.to(
            counter,
            {
              value: target,
              duration: 1.45,
              ease: 'power2.out',
              onUpdate: () => {
                element.textContent = formatValue(counter.value, decimals);
              },
            },
            0.12
          );
        });
      }

      const pillars = Array.from(section.querySelectorAll('[data-performance-pillar]'));
      const pillarGrid = section.querySelector('[data-performance-pillars]');
      if (pillarGrid && pillars.length > 0) {
        revealOnScroll(pillars, pillarGrid, { y: 22, stagger: 0.12, start: 'top 82%' });
      }
    });

    scheduleScrollTriggerRefresh();
    return () => context.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="performance"
      className="relative overflow-hidden bg-carbon-900 py-28 md:py-36"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(232,232,236,0.3) 0px, rgba(232,232,236,0.3) 1px, transparent 1px, transparent 120px)',
        }}
      />
      <div className="container-x relative">
        <div data-performance-heading>
          <SectionHeading
            label="Engineering"
            title="Performance Without Apology"
            description="Numbers are the residue of obsession. Every gram shed, every millisecond earned, every newton-meter sculpted by hand."
            align="center"
          />
        </div>

        <div
          data-performance-grid
          className="mt-20 grid grid-cols-2 gap-px bg-carbon-700 lg:grid-cols-4"
        >
          {stats.map((stat) => (
            <div
              data-performance-card
              key={stat.label}
              className="bg-carbon-850 px-8 py-12 text-center"
            >
              <stat.icon size={22} strokeWidth={1.25} className="mx-auto text-racing" />
              <p className="mt-5 font-display text-3xl font-light text-silver md:text-4xl">
                <span
                  data-count-target={stat.value}
                  data-count-decimals={stat.decimals}
                >
                  {formatValue(stat.value, stat.decimals)}
                </span>
                {stat.suffix}
              </p>
              <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-graphite-400">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <div data-performance-pillars className="mt-20 grid gap-6 md:grid-cols-3">
          {pillars.map((item) => (
            <div
              key={item.title}
              data-performance-pillar
              className="card-frame p-8 transition-colors duration-500 hover:border-carbon-500"
            >
              <h3 className="font-display text-lg font-medium uppercase tracking-[0.15em] text-silver">
                {item.title}
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-graphite-300">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
