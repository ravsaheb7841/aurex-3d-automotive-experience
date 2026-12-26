import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Check, RotateCcw, RotateCw, ZoomIn, ZoomOut } from 'lucide-react';
import SectionHeading from '@/components/ui/SectionHeading';
import { carHotspots, configPaints, configWheels } from '@/data/content';
import type { ConfiguratorCameraView } from '@/components/Car3D';
import { useReducedMotion } from '@/animations/gsap';

const Car3D = lazy(() => import('@/components/Car3D'));

const fallbackImage =
  'https://images.pexels.com/photos/11822720/pexels-photo-11822720.jpeg?auto=compress&cs=tinysrgb&w=1600';

const cameraViews: { id: ConfiguratorCameraView; label: string }[] = [
  { id: 'front', label: 'Front' },
  { id: 'threeQuarter', label: 'Three-quarter' },
  { id: 'leftSide', label: 'Left side' },
  { id: 'rightSide', label: 'Right side' },
  { id: 'rear', label: 'Rear' },
  { id: 'top', label: 'Top' },
  { id: 'detail', label: 'Detail' },
  { id: 'cockpit', label: 'Cockpit' },
];

const paintFinishes = [
  { id: 'gloss', label: 'Gloss' },
  { id: 'satin', label: 'Satin' },
  { id: 'matte', label: 'Matte' },
] as const;

const hotspotCamera: Partial<
  Record<(typeof carHotspots)[number]['id'], ConfiguratorCameraView>
> = {
  'front-lighting': 'front',
  'wheel-finish': 'detail',
  'side-profile': 'leftSide',
  'rear-aero': 'rear',
  cockpit: 'cockpit',
};

type HotspotId = (typeof carHotspots)[number]['id'];

function isLightHex(hex: string) {
  const match = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(hex.trim());
  if (!match) return false;
  const raw =
    match[1].length === 3
      ? match[1]
          .split('')
          .map((channel) => channel + channel)
          .join('')
      : match[1];
  const red = parseInt(raw.slice(0, 2), 16);
  const green = parseInt(raw.slice(2, 4), 16);
  const blue = parseInt(raw.slice(4, 6), 16);
  return (red * 299 + green * 587 + blue * 114) / 1000 > 160;
}

function paintGlow(hex: string) {
  const match = /^#[\da-f]{6}$/i.exec(hex.trim());
  return match ? `${match[0]}35` : 'transparent';
}

export default function Configurator() {
  const [paint, setPaint] = useState(configPaints[0]);
  const [paintFinish, setPaintFinish] = useState<(typeof paintFinishes)[number]['id']>('gloss');
  const [wheelFinish, setWheelFinish] = useState(configWheels[0]);
  const [cameraView, setCameraView] = useState<ConfiguratorCameraView>('threeQuarter');
  const [cameraDistance, setCameraDistance] = useState(7.6);
  const [autoRotate, setAutoRotate] = useState(false);
  const [cameraResetKey, setCameraResetKey] = useState(0);
  const [activeHotspot, setActiveHotspot] = useState<HotspotId | null>(null);
  const [viewerVisible, setViewerVisible] = useState(false);
  const viewerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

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
      { rootMargin: '240px', threshold: 0 },
    );
    observer.observe(viewer);
    return () => observer.disconnect();
  }, []);

  const resetConfiguration = () => {
    if (configPaints[0]) setPaint(configPaints[0]);
    if (configWheels[0]) setWheelFinish(configWheels[0]);
    setPaintFinish('gloss');
    setCameraView('threeQuarter');
    setCameraDistance(7.6);
    setAutoRotate(false);
    setActiveHotspot(null);
    setCameraResetKey((key) => key + 1);
  };

  const selectHotspot = (id: HotspotId) => {
    if (activeHotspot === id) {
      setActiveHotspot(null);
      return;
    }
    setActiveHotspot(id);
    const view = hotspotCamera[id];
    if (view) setCameraView(view);
  };

  const zoomBy = (delta: number) => {
    setCameraDistance((current) => {
      const next = Math.round((current + delta) * 10) / 10;
      return Math.min(11, Math.max(4, next));
    });
  };

  if (!paint || !wheelFinish) return null;

  const selectedHotspot = carHotspots.find((hotspot) => hotspot.id === activeHotspot);
  const activeView = cameraViews.find((view) => view.id === cameraView);

  return (
    <section id="configurator" className="relative overflow-hidden bg-carbon-900 py-28 md:py-36">
      <div className="container-x">
        <SectionHeading
          label="Pune studio"
          title="Configure your AUREX"
          description="Set the paint and wheels. The specification goes to Koregaon Park, Pune, and is confirmed for handover in Bandra West, Indiranagar, or Jubilee Hills."
        />

        <div className="mt-14 grid gap-6 lg:mt-16 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-8">
            <div
              ref={viewerRef}
              className="card-frame relative h-[350px] overflow-hidden bg-[#08090b] sm:h-[440px] lg:h-[560px]"
            >
              <div
                className="pointer-events-none absolute inset-0 z-[1] transition-colors duration-700"
                style={{
                  background: `radial-gradient(ellipse at 50% 78%, ${paintGlow(paint.hex)} 0%, transparent 58%), linear-gradient(180deg, #101012 0%, #050505 100%)`,
                }}
              />
              {viewerVisible && (
                <div className="absolute inset-0 z-[2]">
                  <Suspense
                    fallback={
                      <div
                        role="status"
                        className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-carbon-800 to-carbon-950"
                      >
                        <span className="font-display text-[10px] uppercase tracking-[0.24em] text-graphite-300">
                          Opening the Pune studio
                        </span>
                        <span className="aurex-loader-line mt-5 w-16" />
                      </div>
                    }
                  >
                    <Car3D
                      fallbackSrc={fallbackImage}
                      mode="configurator"
                      paintHex={paint.hex}
                      paintFinish={paintFinish}
                      wheelFinish={wheelFinish}
                      cameraView={cameraView}
                      cameraDistance={cameraDistance}
                      autoRotate={autoRotate}
                      cameraResetKey={cameraResetKey}
                      activeHotspot={activeHotspot}
                      onHotspotSelect={selectHotspot}
                    />
                  </Suspense>
                </div>
              )}

              <div className="pointer-events-none absolute inset-x-0 top-0 z-[6] flex items-center justify-between gap-3 p-4 sm:p-6">
                <span className="border border-carbon-600 bg-carbon-950/70 px-3 py-2 font-display text-[9px] uppercase tracking-[0.2em] text-graphite-200 backdrop-blur sm:text-[10px]">
                  AUREX · Pune studio
                </span>
                <span className="font-display text-[9px] uppercase tracking-[0.2em] text-graphite-300 sm:text-[10px]">
                  Koregaon Park
                </span>
              </div>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[6] flex items-end justify-between bg-gradient-to-t from-carbon-950/90 via-carbon-950/25 to-transparent px-5 pb-5 pt-16 sm:px-7 sm:pb-7">
                <div>
                  <p className="font-display text-[9px] uppercase tracking-[0.2em] text-graphite-300">
                    Selected exterior
                  </p>
                  <p
                    aria-live="polite"
                    className="mt-2 font-display text-lg font-light uppercase tracking-widest text-silver sm:text-2xl"
                  >
                    {paint.name}
                  </p>
                </div>
                <p className="font-display text-[9px] uppercase tracking-[0.18em] text-graphite-300 sm:text-[10px]">
                  Drag or swipe
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[10px] uppercase tracking-[0.16em] text-graphite-300">
              <span>
                Specification:{' '}
                <span className="text-silver">
                  {paint.name} · {paintFinish} · {wheelFinish.name}
                </span>
              </span>
              <span>
                View: <span className="text-silver">{activeView?.label}</span>
              </span>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {carHotspots.map((hotspot) => (
                <button
                  key={hotspot.id}
                  type="button"
                  onClick={() => selectHotspot(hotspot.id)}
                  aria-pressed={activeHotspot === hotspot.id}
                  className={`min-h-11 border px-3 text-left font-display text-[9px] uppercase tracking-[0.12em] transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-racing ${
                    activeHotspot === hotspot.id
                      ? 'border-racing/70 bg-racing/10 text-silver'
                      : 'border-carbon-700 text-graphite-300 hover:border-carbon-500 hover:text-silver'
                  }`}
                >
                  {hotspot.label}
                </button>
              ))}
            </div>
            {selectedHotspot && (
              <div
                role="status"
                aria-live="polite"
                className="card-frame mt-3 border-l-2 border-l-racing p-4 sm:p-5"
              >
                <p className="font-display text-[9px] uppercase tracking-[0.2em] text-racing-bright">
                  Studio note · {selectedHotspot.label}
                </p>
                <h3 className="mt-2 font-display text-sm uppercase tracking-[0.12em] text-silver">
                  {selectedHotspot.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-graphite-300">
                  {selectedHotspot.description}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-5 lg:col-span-4">
            <div className="card-frame p-5 sm:p-7">
              <h3 className="font-display text-[10px] font-medium uppercase tracking-widest2 text-graphite-300">
                01 — Exterior paint
              </h3>
              <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {configPaints.map((option) => {
                  const selected = paint.id === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setPaint(option)}
                      aria-label={`Select ${option.name} paint`}
                      aria-pressed={selected}
                      title={option.name}
                      className={`group flex min-w-0 flex-col items-center gap-2 rounded-sm p-1 transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-racing ${
                        selected ? 'text-silver' : 'text-graphite-400 hover:text-graphite-200'
                      }`}
                    >
                      <span
                        className={`relative h-9 w-9 rounded-full border transition-all duration-300 sm:h-11 sm:w-11 ${
                          selected
                            ? 'scale-110 border-silver shadow-[0_0_16px_rgba(210,30,45,0.22)]'
                            : 'border-carbon-500 group-hover:scale-105 group-hover:border-graphite-300'
                        }`}
                        style={{ backgroundColor: option.hex }}
                      >
                        {selected && (
                          <Check
                            size={14}
                            strokeWidth={2}
                            className={`absolute inset-0 m-auto ${
                              isLightHex(option.hex) ? 'text-carbon-900' : 'text-white'
                            }`}
                          />
                        )}
                      </span>
                      <span className="line-clamp-2 w-full text-center text-[8px] uppercase leading-tight tracking-[0.08em] sm:text-[9px]">
                        {option.name}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 border-t border-carbon-700 pt-3 font-display text-xs uppercase tracking-wide text-silver">
                {paint.name}
              </p>
              <div className="mt-4 border-t border-carbon-700 pt-4">
                <p className="font-display text-[9px] uppercase tracking-[0.18em] text-graphite-400">
                  Paint finish
                </p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {paintFinishes.map((finish) => (
                    <button
                      key={finish.id}
                      type="button"
                      onClick={() => setPaintFinish(finish.id)}
                      aria-pressed={paintFinish === finish.id}
                      className={`min-h-11 border px-2 font-display text-[9px] uppercase tracking-[0.14em] transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-racing ${
                        paintFinish === finish.id
                          ? 'border-racing/60 bg-racing/10 text-silver'
                          : 'border-carbon-700 text-graphite-300 hover:border-carbon-500 hover:text-silver'
                      }`}
                    >
                      {finish.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="card-frame p-5 sm:p-7">
              <h3 className="font-display text-[10px] font-medium uppercase tracking-widest2 text-graphite-300">
                02 — Wheel finish
              </h3>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {configWheels.map((option) => {
                  const selected = wheelFinish.id === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setWheelFinish(option)}
                      aria-label={`Select ${option.name} wheel finish`}
                      aria-pressed={selected}
                      className={`flex min-h-[72px] items-center gap-3 border p-3 text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-racing ${
                        selected
                          ? 'border-racing/60 bg-racing/[0.06]'
                          : 'border-carbon-700 hover:border-carbon-500'
                      }`}
                    >
                      <span
                        aria-hidden
                        className="h-7 w-7 shrink-0 rounded-full border border-white/30 shadow-inner"
                        style={{
                          background: `linear-gradient(145deg, #f1f1ef, ${option.color} 48%, #161719)`,
                        }}
                      />
                      <span>
                        <span className="block font-display text-[9px] uppercase tracking-[0.1em] text-silver">
                          {option.name}
                        </span>
                        <span className="mt-1 block text-[9px] text-graphite-400">
                          {option.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 border-t border-carbon-700 pt-3 text-[10px] leading-relaxed text-graphite-400">
                One forged wheel, finished to match the car at the Koregaon Park studio.
              </p>
            </div>

            <div className="card-frame p-5 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-[10px] font-medium uppercase tracking-widest2 text-graphite-300">
                  03 — Camera
                </h3>
                <button
                  type="button"
                  onClick={() => setAutoRotate((rotating) => !rotating)}
                  aria-pressed={autoRotate && !reducedMotion}
                  disabled={reducedMotion}
                  aria-label={
                    reducedMotion
                      ? 'Automatic rotation is off because reduced motion is on'
                      : autoRotate
                        ? 'Pause automatic rotation'
                        : 'Start automatic rotation'
                  }
                  className={`flex min-h-11 items-center gap-2 border px-3 text-[9px] uppercase tracking-[0.12em] transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-racing ${
                    reducedMotion
                      ? 'cursor-not-allowed border-carbon-700 text-graphite-500'
                      : autoRotate
                        ? 'border-racing/70 bg-racing/10 text-silver'
                        : 'border-carbon-600 text-graphite-300 hover:border-graphite-400 hover:text-silver'
                  }`}
                >
                  <RotateCw
                    size={13}
                    className={
                      autoRotate && !reducedMotion ? 'animate-spin [animation-duration:5s]' : ''
                    }
                  />
                  {reducedMotion ? 'Motion limited' : autoRotate ? 'Pause' : 'Auto rotate'}
                </button>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2">
                {cameraViews.map((view) => (
                  <button
                    key={view.id}
                    type="button"
                    onClick={() => setCameraView(view.id)}
                    aria-pressed={cameraView === view.id}
                    className={`min-h-11 border px-3 text-left font-display text-[10px] uppercase tracking-[0.14em] transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-racing ${
                      cameraView === view.id
                        ? 'border-racing/60 bg-racing/10 text-silver'
                        : 'border-carbon-700 text-graphite-300 hover:border-carbon-500 hover:text-silver'
                    }`}
                  >
                    {view.label}
                  </button>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-carbon-700 pt-4">
                <span className="font-display text-[9px] uppercase tracking-[0.18em] text-graphite-300">
                  Zoom
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => zoomBy(0.8)}
                    disabled={cameraDistance >= 11}
                    aria-label="Zoom out"
                    className="flex h-11 w-11 items-center justify-center border border-carbon-600 text-silver transition-colors hover:border-graphite-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-racing disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ZoomOut size={16} strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => zoomBy(-0.8)}
                    disabled={cameraDistance <= 4}
                    aria-label="Zoom in"
                    className="flex h-11 w-11 items-center justify-center border border-carbon-600 text-silver transition-colors hover:border-graphite-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-racing disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ZoomIn size={16} strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>

            <button type="button" onClick={resetConfiguration} className="btn-ghost min-h-12 w-full">
              <RotateCcw size={14} strokeWidth={1.5} />
              Reset specification
            </button>

            <a href="#enquiry" className="btn-primary min-h-12 w-full">
              Enquire with the studio
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}