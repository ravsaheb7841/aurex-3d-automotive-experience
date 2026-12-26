export interface VehicleSpec {
  power: string;
  zeroToSixty: string;
  topSpeed: string;
  production: string;
}

export interface Vehicle {
  id: string;
  name: string;
  series: string;
  tagline: string;
  description: string;
  image: string;
  spec: VehicleSpec;
}

export const vehicles: Vehicle[] = [
  {
    id: 'aurex-gt1',
    name: 'AUREX GT-1',
    series: 'Series I — Grand Tourer',
    tagline: 'The definitive statement',
    description:
      'A front-mid V8 grand tourer dressed in hand-finished obsidian aluminium. Conceived for continental distances, executed with track-honed precision.',
    image:
      'https://images.pexels.com/photos/261985/pexels-photo-261985.jpeg?auto=compress&cs=tinysrgb&w=1600',
    spec: {
      power: '789 HP',
      zeroToSixty: '3.1 s',
      topSpeed: '322 km/h',
      production: '199 units',
    },
  },
  {
    id: 'aurex-shadow',
    name: 'AUREX SHADOW',
    series: 'Series II — Hyper Coupé',
    tagline: 'Darkness, engineered',
    description:
      'Our mid-engined hyper coupé. Full carbon monocoque, active aero and a naturally aspirated V12 that revs beyond nine thousand. Built without compromise.',
    image:
      'https://images.pexels.com/photos/94272/sports-car-pkw-auto-vehicle-94272.jpeg?auto=compress&cs=tinysrgb&w=1600',
    spec: {
      power: '1,012 HP',
      zeroToSixty: '2.4 s',
      topSpeed: '367 km/h',
      production: '88 units',
    },
  },
  {
    id: 'aurex-veloce',
    name: 'AUREX VELOCE',
    series: 'Series III — Open Barchetta',
    tagline: 'Nothing between you and the machine',
    description:
      'A roofless speedster with no compromise to comfort or electronics. The purest expression of the AUREX philosophy — mechanical, elemental, eternal.',
    image:
      'https://images.pexels.com/photos/38570/lamborghini-car-speed-prestige-38570.jpeg?auto=compress&cs=tinysrgb&w=1600',
    spec: {
      power: '864 HP',
      zeroToSixty: '2.8 s',
      topSpeed: '341 km/h',
      production: '60 units',
    },
  },
];

export interface ConfigPaint {
  id: string;
  name: string;
  hex: string;
}

export const configPaints: ConfigPaint[] = [
  { id: 'obsidian', name: 'Obsidian Black', hex: '#111318' },
  { id: 'arctic', name: 'Arctic Silver', hex: '#aeb8c2' },
  { id: 'racing', name: 'Racing Red', hex: '#c21e31' },
  { id: 'pearl', name: 'Pearl White', hex: '#f1f0eb' },
  { id: 'midnight', name: 'Midnight Blue', hex: '#152c52' },
  { id: 'heritage', name: 'Heritage Green', hex: '#18392f' },
];

export interface ConfigWheel {
  id: string;
  name: string;
  description: string;
  color: string;
  metalness: number;
  roughness: number;
}

export const configWheels: ConfigWheel[] = [
  {
    id: 'sport',
    name: 'AUREX Sport',
    description: 'Satin alloy finish',
    color: '#b2b5b8',
    metalness: 0.86,
    roughness: 0.3,
  },
  {
    id: 'performance',
    name: 'AUREX Performance',
    description: 'Graphite metallic finish',
    color: '#4b5057',
    metalness: 0.84,
    roughness: 0.38,
  },
  {
    id: 'carbon',
    name: 'AUREX Carbon',
    description: 'Smoked dark finish',
    color: '#222529',
    metalness: 0.56,
    roughness: 0.48,
  },
  {
    id: 'forged',
    name: 'AUREX Forged',
    description: 'Polished silver finish',
    color: '#d1d2d0',
    metalness: 0.94,
    roughness: 0.2,
  },
];

export type CarHotspotId =
  | 'front-lighting'
  | 'wheel-finish'
  | 'side-profile'
  | 'rear-aero'
  | 'cockpit';

export interface CarHotspot {
  id: CarHotspotId;
  label: string;
  shortLabel: string;
  title: string;
  description: string;
}

export const carHotspots: CarHotspot[] = [
  {
    id: 'front-lighting',
    label: 'Front lighting',
    shortLabel: 'Front lighting',
    title: 'Light signature',
    description:
      'Inspect the forward lighting region. The supplied model combines its light geometry into one mesh, so this point identifies the forward end rather than a replaceable lamp component.',
  },
  {
    id: 'wheel-finish',
    label: 'Wheel finish',
    shortLabel: 'Wheel finish',
    title: 'Forged wheel finish',
    description:
      'Choose a material finish for the model’s existing wheel design. The supplied GLB contains one wheel geometry, shared across all four corners.',
  },
  {
    id: 'side-profile',
    label: 'Side profile',
    shortLabel: 'Side profile',
    title: 'Sculpted body shell',
    description:
      'The exterior paint shell is a mapped model surface. Paint colour and finish choices update that surface without replacing its geometry.',
  },
  {
    id: 'rear-aero',
    label: 'Rear aero surface',
    shortLabel: 'Rear aero',
    title: 'Integrated rear aero',
    description:
      'The supplied GLB has no separately addressable spoiler mesh. This marker identifies the rear body-shell region; no independent spoiler part is being represented.',
  },
  {
    id: 'cockpit',
    label: 'Driver cockpit',
    shortLabel: 'Cockpit',
    title: 'Driver-focused cockpit',
    description:
      'Cabin finish selections tint the model’s mapped interior materials. Their underlying geometry and texture maps remain those in the supplied GLB.',
  },
];

export interface GalleryImage {
  src: string;
  alt: string;
  tall?: boolean;
}

export const galleryImages: GalleryImage[] = [
  {
    src: 'https://images.pexels.com/photos/33345482/pexels-photo-33345482.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Sleek sports car with open vertical doors in a dark setting',
    tall: true,
  },
  {
    src: 'https://images.pexels.com/photos/30706152/pexels-photo-30706152.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Close-up of a hypercar with carbon fiber details at dusk',
  },
  {
    src: 'https://images.pexels.com/photos/35319488/pexels-photo-35319488.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Black sports car at speed through a city at night',
  },
  {
    src: 'https://images.pexels.com/photos/8359715/pexels-photo-8359715.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Classic sports car with open gullwing doors under studio lighting',
    tall: true,
  },
  {
    src: 'https://images.pexels.com/photos/30685298/pexels-photo-30685298.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Silver hypercar with elegant curves and streamlined design',
  },
  {
    src: 'https://images.pexels.com/photos/4777370/pexels-photo-4777370.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Detailed close-up of a luxury wheel rim and brake system',
  },
];
