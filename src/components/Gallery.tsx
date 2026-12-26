import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, X } from 'lucide-react';
import SectionHeading from '@/components/ui/SectionHeading';
import { galleryImages } from '@/data/content';
import {
  createGsapContext,
  gsap,
  revealOnScroll,
  scheduleScrollTriggerRefresh,
} from '@/animations/gsap';

export default function Gallery() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const lightboxOpen = activeImageIndex !== null;

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const context = createGsapContext(section, () => {
      const heading = section.querySelector('[data-gallery-heading]');
      if (heading) revealOnScroll(heading, heading, { y: 22 });

      const grid = section.querySelector('[data-gallery-grid]');
      const figures = Array.from(section.querySelectorAll('[data-gallery-item]'));
      if (grid && figures.length > 0) {
        revealOnScroll(figures, grid, { y: 28, stagger: 0.1, start: 'top 82%' });

        figures.forEach((figure) => {
          const image = figure.querySelector('[data-gallery-image]');
          if (!image) return;

          gsap.fromTo(
            image,
            { scale: 1.055 },
            {
              scale: 1,
              duration: 1.1,
              ease: 'power2.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: figure,
                start: 'top 84%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        });
      }
    });

    scheduleScrollTriggerRefresh();
    return () => context.revert();
  }, []);

  useEffect(() => {
    if (!lightboxOpen) return;

    previouslyFocusedRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    closeButtonRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setActiveImageIndex(null);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setActiveImageIndex((index) =>
          index === null ? null : (index - 1 + galleryImages.length) % galleryImages.length
        );
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setActiveImageIndex((index) =>
          index === null ? null : (index + 1) % galleryImages.length
        );
      } else if (event.key === 'Tab') {
        const dialog = sectionRef.current?.querySelector<HTMLElement>('[data-gallery-dialog]');
        if (!dialog) return;
        const controls = Array.from(
          dialog.querySelectorAll<HTMLElement>('button:not([disabled])')
        );
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.documentElement.style.overflow = previousOverflow;
      previouslyFocusedRef.current?.focus({ preventScroll: true });
    };
  }, [lightboxOpen]);

  const changeImage = (direction: -1 | 1) => {
    setActiveImageIndex((index) =>
      index === null ? null : (index + direction + galleryImages.length) % galleryImages.length
    );
  };

  return (
    <section
      ref={sectionRef}
      id="gallery"
      className="relative bg-carbon-950 py-28 md:py-36"
    >
      <div className="container-x">
        <div data-gallery-heading>
          <SectionHeading
            label="Through the Lens"
            title="Gallery"
            description="AUREX as seen by the world's finest automotive photographers — in studios, on mountain roads, under city lights."
            align="center"
          />
        </div>

        <div
          data-gallery-grid
          className="mt-16 grid grid-cols-2 gap-4 md:grid-cols-4 md:grid-rows-2"
        >
          {galleryImages.map((image, index) => (
            <figure
              key={image.src}
              data-gallery-item
              className={`group relative overflow-hidden ${
                image.tall ? 'row-span-2' : ''
              }`}
            >
              <button
                type="button"
                data-lightbox-item
                onClick={() => setActiveImageIndex(index)}
                aria-label={`Open image ${index + 1} of ${galleryImages.length}: ${image.alt}`}
                className="group relative block w-full cursor-zoom-in overflow-hidden text-left focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-racing"
              >
                <img
                  src={image.src}
                  alt={image.alt}
                  loading="lazy"
                  data-gallery-image
                  className={`w-full object-cover transition-transform duration-[1500ms] group-hover:scale-105 ${
                    image.tall ? 'h-full min-h-[300px]' : 'aspect-[4/3]'
                  }`}
                />
                <span className="absolute inset-0 bg-carbon-950/30 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
                <span className="absolute inset-x-0 bottom-0 flex items-center gap-2 p-4 opacity-0 transition-all duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <Camera size={13} strokeWidth={1.5} className="text-silver" />
                  <span className="text-[10px] uppercase tracking-[0.2em] text-silver">
                    View image
                  </span>
                </span>
              </button>
            </figure>
          ))}
        </div>
      </div>

      {activeImageIndex !== null && (
        <div
          data-gallery-dialog
          role="dialog"
          aria-modal="true"
          aria-label="AUREX image gallery"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-carbon-950/95 p-4 backdrop-blur-md animate-fade-in-up sm:p-8"
          onClick={(event) => {
            if (event.target === event.currentTarget) setActiveImageIndex(null);
          }}
        >
          <button
            ref={closeButtonRef}
            type="button"
            onClick={() => setActiveImageIndex(null)}
            aria-label="Close image gallery"
            className="absolute right-4 top-4 z-10 flex h-12 w-12 items-center justify-center border border-carbon-600 bg-carbon-900/80 text-silver transition-colors hover:border-silver hover:bg-carbon-800 sm:right-8 sm:top-8"
          >
            <X size={20} strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={() => changeImage(-1)}
            aria-label="Previous image"
            className="absolute left-2 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center border border-carbon-600 bg-carbon-900/80 text-silver transition-colors hover:border-silver hover:bg-carbon-800 sm:left-8 sm:h-14 sm:w-14"
          >
            <ChevronLeft size={24} strokeWidth={1.25} />
          </button>

          <figure className="flex max-h-full max-w-6xl flex-col items-center justify-center">
            <img
              key={galleryImages[activeImageIndex].src}
              src={galleryImages[activeImageIndex].src}
              alt={galleryImages[activeImageIndex].alt}
              className="max-h-[78vh] max-w-full object-contain shadow-2xl"
            />
            <figcaption aria-live="polite" className="mt-5 text-center">
              <p className="text-xs uppercase tracking-[0.18em] text-graphite-200">
                {galleryImages[activeImageIndex].alt}
              </p>
              <p className="mt-2 font-display text-[9px] uppercase tracking-[0.2em] text-graphite-400">
                {String(activeImageIndex + 1).padStart(2, '0')} / {String(galleryImages.length).padStart(2, '0')}
              </p>
            </figcaption>
          </figure>

          <button
            type="button"
            onClick={() => changeImage(1)}
            aria-label="Next image"
            className="absolute right-2 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center border border-carbon-600 bg-carbon-900/80 text-silver transition-colors hover:border-silver hover:bg-carbon-800 sm:right-8 sm:h-14 sm:w-14"
          >
            <ChevronRight size={24} strokeWidth={1.25} />
          </button>
        </div>
      )}
    </section>
  );
}
