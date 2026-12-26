# Project memory

## Product intent & audience

- **AUREX** — high-end luxury automotive brand website; tagline "BEYOND LIMITS."
- Audience: luxury/ultra-premium car buyers; site positions brand via cinematic storytelling, not commerce.
- Stack: React + TypeScript + Vite + Tailwind CSS; Three.js ecosystem (React Three Fiber + Drei) now added for the 3D hero.
- User mandate: preserve existing UI/layout/typography/colors/nav/sections; no redesigns or content removal.

## Brand personality & voice

- Premium, cinematic, exclusive — "private client" tone; evokes motorsport heritage with restraint.
- Editorial luxury rather than tech-startup; avoid generic SaaS/template feel.

## Visual design & UX direction

- Palette: black/graphite backgrounds, metallic silver typography, subtle racing-red accents.
- Display typography: Oswald; editorial magazine-style layouts with large imagery.
- 3D hero (new): metallic black car on reflective showroom floor with soft contact shadows; studio lighting (overhead key, faint red rear rim light, bright light formers); smooth idle turntable rotation; subtle mouse-parallax camera; scroll-driven camera rise/pull-back into Collection; responsive camera positioning.
- Loading indicator: minimal "Preparing your AUREX" progress bar in brand style.
- Fallbacks: original hero photo returns on WebGL unavailable, model load failure, or scene error.
- Performance patterns: Three.js code-split into a lazy background chunk; render paused when hero is off-screen; capped resolution (dpr limiting).
- Interactions: staggered entrances, scroll-reveal hook, count-up stats; transparent nav that solidifies on scroll; masonry gallery with hover overlays.
- Configurator: paint/wheel preview stage with turntable control (placeholder until real 3D model integration there).

## Decisions, constraints & rationale

- Lucide icons only; no extra UI/icon packages (per `.bolt/prompt` global rules; R3F/Drei installed as explicitly requested).
- `/models/car.glb` in the project was a 0-byte empty file; a real car model was generated into that exact path via a Node script (Three.js geometry → GLB, ~835 KB) — dark metallic paint, tinted glass canopy, chrome wheels with red calipers, full-width red taillight blade, rear wing. Swapping in a studio-grade GLB at the same path requires zero code changes.
- Node GLB export needed a FileReader shim under Node.
- Hero 3D scene is wired to `/models/car.glb` via GLTF loading; static hero image retained only as failure fallback, never as the primary visual.
- Enquiry form is front-end-only with client-side validation and confirmation state; backend deferred.
- Model data (GT-1, Shadow, Veloce with specs) in a shared data module; components under `src/` imported via `@/` alias.
- Build, typecheck, and lint verified passing; no console errors.

## Open questions & assumptions

- Enquiry form submission target (API/database) not yet defined.
- Configurator still uses a simple preview stage; whether to reuse the new 3D hero scene/model there is undecided.
- Placeholder-grade imagery acceptable until real brand assets arrive; provided GLB was empty so a generated model stands in until a studio-grade asset is supplied.
- No routing yet — single-page section scroll; scroll-driven camera animation depends on hero-to-Collection layout staying intact.