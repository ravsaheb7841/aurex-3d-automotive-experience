import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import SectionHeading from '@/components/ui/SectionHeading';
import {
  createGsapContext,
  gsap,
  revealOnScroll,
  scheduleScrollTriggerRefresh,
} from '@/animations/gsap';

const Car3D = lazy(() => import('@/components/Car3D'));

const cockpitImage =
  'https://images.pexels.com/photos/241190/pexels-photo-241190.jpeg?auto=compress&cs=tinysrgb&w=1600';
const detailImage =
  'https://images.pexels.com/photos/27968411/pexels-photo-27968411.jpeg?auto=compress&cs=tinysrgb&w=800';

const materials = [
  {
    id: 'obsidian',
    name: 'Obsidian Leather',
    description: 'Deep charcoal leather with a soft natural grain and precise tonal stitching.',
    swatch: '#252423',
    image: 'cockpit',
  },
  {
    id: 'cognac',
    name: 'Cognac Leather',
    description: 'A warm saddle-brown palette, balanced with restrained dark-metal details.',
    swatch: '#8b5636',
    image: 'cockpit',
  },
  {
    id: 'carbon',
    name: 'Carbon Fibre',
    description: 'Satin woven surfaces bring a technical texture to the driver’s environment.',
    swatch:
      'repeating-linear-gradient(45deg, #303235 0 2px, #151618 2px 4px, #45474a 4px 5px, #17181a 5px 8px)',
    image: 'detail',
  },
  {
    id: 'aluminium',
    name: 'Brushed Aluminium',
    description: 'Cool, finely brushed metal introduces a quiet highlight across the console.',
    swatch: 'linear-gradient(135deg, #d2d3d1 0%, #73777b 45%, #e0e0de 100%)',
    image: 'detail',
  },
] as const;

const lightingThemes = [
  { id: 'ice', name: 'Ice White', color: '#d8e6f4' },
  { id: 'blue', name: 'Deep Blue', color: '#456bb8' },
  { id: 'crimson', name: 'Crimson', color: '#c42a3c' },
  { id: 'amber', name: 'Warm Amber', color: '#db9a52' },
] as const;

const details = [
  {
    index: '01',
    title: 'Driver-focused cockpit',
    description: 'A low, enveloping position with the essentials within easy reach.',
  },
  {
    index: '02',
    title: 'Sculpted seating',
    description: 'Supportive forms, considered bolsters and refined upholstery.',
  },
  {
    index: '03',
    title: 'Steering & controls',
    description: 'Tactile switchgear and steering-wheel controls stay close at hand.',
  },
  {
    index: '04',
    title: 'Central console',
    description: 'Instrumentation and display surfaces arranged around the drive.',
  },
  {
    index: '05',
    title: 'Carbon & metal',
    description: 'Contrasting woven, satin and brushed finishes reward a closer look.',
  },
  {
    index: '06',
    title: 'Ambient light',
    description: 'A subtle cabin glow shifts character as the evening settles in.',
  },
];

export default function Interior() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const viewerRef = useRef<HTMLDivElement>(null);
  const [viewerVisible, setViewerVisible] = useState(false);
  const [selectedMaterialId, setSelectedMaterialId] = useState<(typeof materials)[number]['id']>(
    'obsidian'
  );
  const [selectedLightingId, setSelectedLightingId] =
    useState<(typeof lightingThemes)[number]['id']>('ice');

  const selectedMaterial =
    materials.find((material) => material.id === selectedMaterialId) ?? materials[0];
  const selectedLighting =
    lightingThemes.find((theme) => theme.id === selectedLightingId) ?? lightingThemes[0];
  const selectedMaterialNumber = String(materials.indexOf(selectedMaterial) + 1).padStart(2, '0');
  const referenceImage = selectedMaterial.image === 'detail' ? detailImage : cockpitImage;
  const referenceAlt =
    selectedMaterial.image === 'detail'
      ? 'Luxury car interior with a steering wheel and central dashboard controls'
      : 'Luxury car cockpit with leather seating and a driver-focused dashboard';

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    if (typeof IntersectionObserver === 'undefined') {
      setViewerVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setViewerVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '220px', threshold: 0 }
    );
    observer.observe(viewer);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const context = createGsapContext(section, () => {
      const heading = section.querySelector('[data-interior-heading]');
      if (heading) revealOnScroll(heading, heading, { y: 20 });

      const imagePanels = Array.from(section.querySelectorAll('[data-interior-image]'));
      imagePanels.forEach((panel) => {
        revealOnScroll(panel, panel, { y: 24, start: 'top 82%' });

        const image = panel.querySelector('img');
        if (image && !panel.hasAttribute('data-interior-reference-image')) {
          gsap.fromTo(
            image,
            { scale: 1.05 },
            {
              scale: 1,
              duration: 1.1,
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
      });

      const detailItems = Array.from(section.querySelectorAll('[data-interior-detail]'));
      const detailGrid = section.querySelector('[data-interior-details]');
      if (detailGrid && detailItems.length > 0) {
        revealOnScroll(detailItems, detailGrid, {
          y: 16,
          stagger: 0.08,
          start: 'top 84%',
        });
      }

      if (window.innerWidth >= 768) {
        const referenceImage = section.querySelector('[data-interior-reference-image] img');
        if (referenceImage) {
          gsap.to(referenceImage, {
            yPercent: -3,
            ease: 'none',
            scrollTrigger: {
              trigger: referenceImage,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.7,
            },
          });
        }
      }
    });

    scheduleScrollTriggerRefresh();
    return () => context.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="interior"
      className="relative overflow-hidden bg-carbon-950 py-28 md:py-36"
    >
      <div className="container-x">
        <div data-interior-heading>
          <SectionHeading
            label="The Art of Driving"
            title="Inside the Exceptional"
            description="Every detail is crafted to create a connection between driver, machine and road."
          />
        </div>

        <div className="mt-14 grid gap-8 lg:mt-16 lg:grid-cols-12 lg:gap-10">
          <div
            ref={viewerRef}
            data-interior-image
            className="relative min-h-[360px] overflow-hidden border border-carbon-700 bg-[#08090b] sm:min-h-[470px] lg:col-span-8 lg:min-h-[590px]"
          >
            <div className="absolute inset-0 z-[1]">
              {viewerVisible && (
                <Suspense
                  fallback={
                    <img
                      src={cockpitImage}
                      alt="Luxury car cockpit with leather seating and a driver-focused dashboard"
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  }
                >
                  <Car3D
                    fallbackSrc={cockpitImage}
                    mode="interior"
                    interiorMaterial={selectedMaterialId}
                    cabinLightColor={selectedLighting.color}
                  />
                </Suspense>
              )}
            </div>

            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-[2] transition-colors duration-700"
              style={{
                background: `linear-gradient(120deg, ${selectedLighting.color}10 0%, transparent 62%)`,
              }}
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[6] bg-gradient-to-t from-carbon-950/90 via-carbon-950/25 to-transparent px-6 pb-6 pt-24 sm:px-8 sm:pb-8">
              <span className="font-display text-[9px] uppercase tracking-[0.22em] text-graphite-300">
                In-cabin perspective · existing model geometry
              </span>
              <p className="mt-2 font-display text-xl uppercase tracking-[0.14em] text-silver sm:text-2xl">
                A cockpit built around the drive
              </p>
            </div>
            <div className="pointer-events-none absolute left-5 top-5 z-[6] flex items-center gap-2 border border-carbon-600 bg-carbon-950/70 px-3 py-2 backdrop-blur-sm">
              <span
                className="h-1.5 w-1.5 rounded-full transition-colors duration-500"
                style={{
                  backgroundColor: selectedLighting.color,
                  boxShadow: `0 0 12px ${selectedLighting.color}`,
                }}
              />
              <span className="font-display text-[9px] uppercase tracking-[0.18em] text-graphite-200">
                Cabin lighting · {selectedLighting.name}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-8 lg:col-span-4">
            <div
              data-interior-image
              data-interior-reference-image
              className="relative aspect-[16/10] overflow-hidden border border-carbon-700 bg-carbon-900"
              style={{ borderColor: `${selectedLighting.color}55` }}
            >
              <img
                key={referenceImage}
                src={referenceImage}
                alt={referenceAlt}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-1000"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-carbon-950/70 via-transparent to-transparent" />
              <span className="absolute bottom-4 left-4 font-display text-[9px] uppercase tracking-[0.2em] text-silver">
                Interior photography · reference
              </span>
            </div>

            <div className="border-t border-carbon-700 pt-6">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-[10px] uppercase tracking-widest2 text-graphite-300">
                  Material library
                </h3>
                <span className="font-display text-[9px] uppercase tracking-[0.16em] text-graphite-500">
                  {selectedMaterialNumber} / 04
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                {materials.map((material, index) => (
                  <button
                    key={material.id}
                    type="button"
                    onClick={() => setSelectedMaterialId(material.id)}
                    aria-label={`Select ${material.name}`}
                    aria-pressed={selectedMaterialId === material.id}
                    className={`group flex min-h-12 items-center gap-2 border px-2.5 text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-racing sm:gap-3 sm:px-3 ${
                      selectedMaterialId === material.id
                        ? 'border-silver/50 bg-silver/[0.04] text-silver'
                        : 'border-carbon-700 text-graphite-300 hover:border-carbon-500 hover:text-silver'
                    }`}
                  >
                    <span
                      aria-hidden
                      className="relative h-6 w-6 shrink-0 rounded-full border border-white/20 transition-transform duration-300 group-hover:scale-110"
                      style={{ background: material.swatch }}
                    >
                      {selectedMaterialId === material.id && (
                        <Check
                          size={12}
                          strokeWidth={2}
                          className={`absolute inset-0 m-auto ${
                            index === 1 || index === 3 ? 'text-carbon-950' : 'text-white'
                          }`}
                        />
                      )}
                    </span>
                    <span className="font-display text-[8px] uppercase leading-tight tracking-[0.08em] sm:text-[9px] sm:tracking-[0.1em]">
                      {material.name}
                    </span>
                  </button>
                ))}
              </div>

              <div aria-live="polite" className="mt-4 min-h-[72px]">
                <p className="font-display text-sm uppercase tracking-[0.12em] text-silver">
                  {selectedMaterial.name}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-graphite-300">
                  {selectedMaterial.description}
                </p>
              </div>
              <p className="mt-3 border-t border-carbon-800 pt-3 text-[10px] leading-relaxed text-graphite-500">
                Finish selections tint the mapped cabin materials. The supplied texture maps and mesh geometry remain unchanged.
              </p>
            </div>

            <div className="border-t border-carbon-700 pt-6">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-[10px] uppercase tracking-widest2 text-graphite-300">
                  Ambient lighting
                </h3>
                <span className="font-display text-[9px] uppercase tracking-[0.14em] text-silver">
                  {selectedLighting.name}
                </span>
              </div>
              <div className="mt-4 grid grid-cols-4 gap-1">
                {lightingThemes.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setSelectedLightingId(theme.id)}
                    aria-label={`Select ${theme.name} ambient lighting`}
                    aria-pressed={selectedLightingId === theme.id}
                    title={theme.name}
                    className={`group flex min-h-[58px] min-w-0 flex-col items-center justify-center gap-1 border transition-all duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-racing ${
                      selectedLightingId === theme.id
                        ? 'border-silver/70'
                        : 'border-transparent hover:border-carbon-600'
                    }`}
                  >
                    <span
                      aria-hidden
                      className="h-3.5 w-3.5 rounded-full transition-transform duration-300 group-hover:scale-125"
                      style={{
                        backgroundColor: theme.color,
                        boxShadow:
                          selectedLightingId === theme.id ? `0 0 12px ${theme.color}99` : 'none',
                      }}
                    />
                    <span className="whitespace-nowrap font-display text-[7px] uppercase tracking-[0.08em] text-graphite-300">
                      {theme.name}
                    </span>
                  </button>
                ))}
              </div>
              <div aria-live="polite" className="mt-4 border-t border-carbon-800 pt-4">
                <p className="font-display text-[9px] uppercase tracking-[0.18em] text-graphite-400">
                  Current cabin configuration
                </p>
                <p className="mt-2 font-display text-xs uppercase tracking-[0.12em] text-silver">
                  {selectedMaterial.name} · {selectedLighting.name}
                </p>
                <p className="mt-2 text-[10px] leading-relaxed text-graphite-400">
                  Finish updates tint mapped cabin materials; lighting updates the in-scene light and preview.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div
          data-interior-details
          className="mt-14 grid grid-cols-2 border-y border-carbon-700 md:mt-20 md:grid-cols-3"
        >
          {details.map((detail, index) => (
            <article
              key={detail.index}
              data-interior-detail
              className={`group py-6 pr-4 sm:py-8 sm:pr-8 ${
                index % 2 === 0 ? 'border-r border-carbon-700' : ''
              } ${
                index < 4 ? 'border-b border-carbon-700 md:border-b-0' : ''
              } ${
                index % 3 !== 2 ? 'md:border-r md:border-carbon-700' : 'md:border-r-0'
              } ${
                index < 3 ? 'md:border-b md:border-carbon-700' : ''
              }`}
            >
              <span className="font-display text-[9px] tracking-[0.24em] text-racing">
                {detail.index}
              </span>
              <h3 className="mt-3 font-display text-xs uppercase tracking-[0.1em] text-silver sm:text-sm">
                {detail.title}
              </h3>
              <p className="mt-2 max-w-xs text-[11px] leading-relaxed text-graphite-400 sm:text-xs">
                {detail.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
