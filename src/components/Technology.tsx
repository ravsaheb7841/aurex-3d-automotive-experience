import { useLayoutEffect, useRef } from 'react';
import { Cpu, Battery, Satellite, ShieldCheck } from 'lucide-react';
import SectionHeading from '@/components/ui/SectionHeading';
import {
  createGsapContext,
  gsap,
  revealOnScroll,
  scheduleScrollTriggerRefresh,
} from '@/animations/gsap';

const features = [
  {
    icon: Cpu,
    title: 'Neural Drive Dynamics',
    body: 'A controller learning your inputs, reading the road two hundred times per second, and retuning dampers, diff and throttle before you notice the corner.',
  },
  {
    icon: Battery,
    title: 'Hybrid Torque Fill',
    body: 'A 400-volt axial-flux motor erases turbo lag and fills the low end, adding 150 silent horsepower the instant the crank needs them.',
  },
  {
    icon: Satellite,
    title: 'Predictive Geodata',
    body: 'The car reads the road ahead — elevation, curvature, surface — and pre-arms suspension, aero and cooling for what is over the next hill.',
  },
  {
    icon: ShieldCheck,
    title: 'Titanium Safety Cell',
    body: 'A survival cell of grade-5 titanium and carbon, engineered far beyond homologation. Protection measured in margins, not minimums.',
  },
];

export default function Technology() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const context = createGsapContext(section, () => {
      const heading = section.querySelector('[data-technology-heading]');
      if (heading) revealOnScroll(heading, heading, { y: 22 });

      const imagePanel = section.querySelector('[data-technology-image]');
      if (imagePanel) {
        revealOnScroll(imagePanel, imagePanel, { y: 24, start: 'top 82%' });

        const image = imagePanel.querySelector('img');
        if (image) {
          gsap.fromTo(
            image,
            { scale: 1.055 },
            {
              scale: 1,
              duration: 1.15,
              ease: 'power2.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: imagePanel,
                start: 'top 82%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        }

        if (window.innerWidth >= 768) {
          gsap.to(imagePanel, {
            yPercent: -2,
            ease: 'none',
            scrollTrigger: {
              trigger: imagePanel,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          });
        }
      }

      const features = Array.from(section.querySelectorAll('[data-technology-feature]'));
      const grid = section.querySelector('[data-technology-grid]');
      if (grid && features.length > 0) {
        revealOnScroll(features, grid, { y: 24, stagger: 0.12, start: 'top 82%' });
      }
    });

    scheduleScrollTriggerRefresh();
    return () => context.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="technology"
      className="relative overflow-hidden bg-carbon-900 py-28 md:py-36"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(232,232,236,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(232,232,236,0.6) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }}
      />
      <div className="container-x relative">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div data-technology-heading>
              <SectionHeading
                label="Intelligence"
                title="Technology"
                description="Invisible systems, working in concert. Electronics that serve the driver — never replace them."
              />
            </div>
            <div data-technology-image className="mt-12 overflow-hidden">
              <img
                src="https://images.pexels.com/photos/30237048/pexels-photo-30237048.jpeg?auto=compress&cs=tinysrgb&w=1200"
                alt="Automotive engine components with carbon fiber and gold accents"
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <div data-technology-grid className="grid gap-px bg-carbon-700 sm:grid-cols-2">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  data-technology-feature
                  className="group bg-carbon-850 p-10 transition-all duration-700 hover:bg-carbon-800"
                >
                  <feature.icon
                    size={24}
                    strokeWidth={1.25}
                    className="text-racing transition-transform duration-500 group-hover:-translate-y-1"
                  />
                  <h3 className="mt-6 font-display text-base font-medium uppercase tracking-[0.15em] text-silver">
                    {feature.title}
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-graphite-300">{feature.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
