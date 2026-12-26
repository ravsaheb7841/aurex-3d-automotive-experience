import { useLayoutEffect, useRef } from 'react';
import SectionHeading from '@/components/ui/SectionHeading';
import {
  createGsapContext,
  gsap,
  revealOnScroll,
  scheduleScrollTriggerRefresh,
} from '@/animations/gsap';

const details = [
  {
    index: '01',
    title: 'Form Dictated by Flow',
    body: 'Every crease is a wind-tunnel verdict. The one-piece carbon bonnet channels air over the cabin while feeding the front intakes beneath the signature light blade.',
  },
  {
    index: '02',
    title: 'Light as Signature',
    body: 'A full-width laser light blade, etched by a single continuous line of 1.2 million micro-LEDs. Visible at six hundred metres. Unmistakable at any distance.',
  },
  {
    index: '03',
    title: 'Surfaces Without Seams',
    body: 'Panel gaps measured in microns. Flush glazing, hidden door blades and a rear fascia of exposed woven titanium — finished, never decorated.',
  },
];

export default function ExteriorDesign() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const context = createGsapContext(section, () => {
      const heading = section.querySelector('[data-design-heading]');
      if (heading) revealOnScroll(heading, heading, { y: 22 });

      const images = Array.from(section.querySelectorAll('[data-design-image]'));
      images.forEach((panel) => {
        revealOnScroll(panel, panel, { y: 28, start: 'top 82%' });

        const image = panel.querySelector('img');
        if (image) {
          gsap.fromTo(
            image,
            { scale: 1.06 },
            {
              scale: 1,
              duration: 1.15,
              ease: 'power2.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: panel,
                start: 'top 82%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        }

        if (window.innerWidth >= 768) {
          gsap.to(panel, {
            yPercent: -2.5,
            ease: 'none',
            scrollTrigger: {
              trigger: panel,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          });
        }
      });

      const details = Array.from(section.querySelectorAll('[data-design-detail]'));
      const detailGrid = section.querySelector('[data-design-details]');
      if (detailGrid && details.length > 0) {
        revealOnScroll(details, detailGrid, { y: 22, stagger: 0.12, start: 'top 82%' });
      }
    });

    scheduleScrollTriggerRefresh();
    return () => context.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="design"
      className="relative bg-carbon-950 py-28 md:py-36"
    >
      <div className="container-x">
        <div data-design-heading>
          <SectionHeading
            label="Sculpture in Motion"
            title="Exterior Design"
            description="Drawn by hand, argued over for years, resolved in carbon. The AUREX silhouette is not styled — it is earned."
          />
        </div>

        <div className="mt-16 grid gap-10 lg:grid-cols-12">
          <div
            data-design-image
            className="relative overflow-hidden lg:col-span-8"
          >
            <img
              src="https://images.pexels.com/photos/30706107/pexels-photo-30706107.jpeg?auto=compress&cs=tinysrgb&w=1600"
              alt="Black supercar with reflective studio lighting"
              loading="lazy"
              className="aspect-[16/9] w-full object-cover transition-transform duration-[2000ms] hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-carbon-950/70 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
              <p className="font-serif text-2xl italic text-silver">
                “The shape the wind agrees with.”
              </p>
              <span className="hidden font-display text-[11px] uppercase tracking-widest2 text-graphite-300 md:block">
                AUREX Shadow — Studio, Modena
              </span>
            </div>
          </div>

          <div data-design-image className="relative overflow-hidden">
            <img
              src="https://images.pexels.com/photos/30645016/pexels-photo-30645016.jpeg?auto=compress&cs=tinysrgb&w=1200"
              alt="Aerodynamic tail design with racing stripes"
              loading="lazy"
              className="h-full min-h-[320px] w-full object-cover transition-transform duration-[2000ms] hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-carbon-950/60 via-transparent to-transparent" />
          </div>
        </div>

        <div data-design-details className="mt-16 grid gap-px bg-carbon-700 md:grid-cols-3">
          {details.map((detail) => (
            <div
              key={detail.index}
              data-design-detail
              className="group bg-carbon-900 p-10 transition-all duration-700 hover:bg-carbon-850"
            >
              <span className="font-display text-sm tracking-[0.3em] text-racing">
                {detail.index}
              </span>
              <h3 className="mt-6 font-display text-xl font-medium uppercase tracking-[0.12em] text-silver">
                {detail.title}
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-graphite-300">{detail.body}</p>
              <span className="mt-8 block h-px w-10 origin-left scale-x-100 bg-carbon-600 transition-colors duration-500 group-hover:bg-racing" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
