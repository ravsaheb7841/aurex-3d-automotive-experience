import { writeFileSync } from 'node:fs';

// GLTFExporter's binary path uses FileReader, unavailable in Node — minimal shim.
class FileReaderShim {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then(
      (buf) => {
        this.result = buf;
        this.onloadend?.({ target: this });
        this.onload?.({ target: this });
      },
      (err) => this.onerror?.(err)
    );
  }
}
globalThis.FileReader = FileReaderShim;

import {
  Scene,
  Mesh,
  MeshStandardMaterial,
  CylinderGeometry,
  TorusGeometry,
  BoxGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

const PAINT = new MeshStandardMaterial({ color: 0x0b0b0e, metalness: 0.9, roughness: 0.32 });
const GLASS = new MeshStandardMaterial({ color: 0x07070a, metalness: 1.0, roughness: 0.08 });
const CHROME = new MeshStandardMaterial({ color: 0xd9dade, metalness: 1.0, roughness: 0.18 });
const DARK = new MeshStandardMaterial({ color: 0x08080a, metalness: 0.6, roughness: 0.55 });
const ACCENT = new MeshStandardMaterial({ color: 0x2a0306, emissive: 0xc41e2a, emissiveIntensity: 2.2, metalness: 0.4, roughness: 0.3 });

function mesh(geo, mat, x = 0, y = 0, z = 0, name) {
  const m = new Mesh(geo, mat);
  m.position.set(x, y, z);
  m.name = name;
  return m;
}

const car = new Scene();
car.name = 'AUREX_Shadow';

// Main body — long, low, rounded
car.add(mesh(new RoundedBoxGeometry(4.7, 0.62, 2.0, 6, 0.26), PAINT, 0, 0.62, 0, 'Body'));

// Cabin — tapered glass canopy
const cabin = mesh(new RoundedBoxGeometry(2.35, 0.52, 1.72, 6, 0.22), GLASS, -0.25, 1.08, 0, 'Cabin');
cabin.scale.z = 0.94;
car.add(cabin);

// Hood wedge and rear deck
car.add(mesh(new RoundedBoxGeometry(1.5, 0.34, 1.86, 4, 0.16), PAINT, 1.55, 0.9, 0, 'Hood'));
car.add(mesh(new RoundedBoxGeometry(1.15, 0.4, 1.9, 4, 0.16), PAINT, -1.72, 0.94, 0, 'RearDeck'));

// Front splitter + rear diffuser
car.add(mesh(new BoxGeometry(0.5, 0.1, 1.94), DARK, 2.28, 0.24, 0, 'Splitter'));
car.add(mesh(new BoxGeometry(0.45, 0.12, 1.9), DARK, -2.3, 0.26, 0, 'Diffuser'));

// Side skirts
for (const z of [1.02, -1.02]) {
  car.add(mesh(new BoxGeometry(3.0, 0.14, 0.1), DARK, 0, 0.3, z, 'SideSkirt'));
}

// Full-width taillight blade + headlight blades
car.add(mesh(new BoxGeometry(0.06, 0.09, 1.7), ACCENT, -2.42, 0.86, 0, 'TailLight'));
for (const z of [0.62, -0.62]) {
  car.add(mesh(new BoxGeometry(0.05, 0.06, 0.5), ACCENT, 2.4, 0.78, z, 'HeadLight'));
}

// Rear wing on twin struts
car.add(mesh(new BoxGeometry(0.42, 0.05, 1.78), DARK, -2.2, 1.32, 0, 'Wing'));
for (const z of [0.7, -0.7]) {
  car.add(mesh(new BoxGeometry(0.14, 0.3, 0.06), DARK, -2.2, 1.14, z, 'WingStrut'));
}

// Wheels — tyre torus + chrome rim + brake disc
const positions = [
  [1.55, 0.44, 0.98],
  [1.55, 0.44, -0.98],
  [-1.5, 0.44, 1.0],
  [-1.5, 0.44, -1.0],
];
positions.forEach(([x, y, z], i) => {
  const wheel = new Scene();
  wheel.name = `Wheel_${i}`;
  const tyre = mesh(new TorusGeometry(0.34, 0.12, 18, 40), DARK, 0, 0, 0, 'Tyre');
  tyre.rotation.y = Math.PI / 2;
  wheel.add(tyre);
  const rim = mesh(new CylinderGeometry(0.26, 0.26, 0.16, 24), CHROME, 0, 0, z > 0 ? 0.04 : -0.04, 'Rim');
  rim.rotation.x = Math.PI / 2;
  wheel.add(rim);
  const disc = mesh(new CylinderGeometry(0.2, 0.2, 0.06, 20), ACCENT, 0, 0, z > 0 ? 0.1 : -0.1, 'Disc');
  disc.rotation.x = Math.PI / 2;
  wheel.add(disc);
  wheel.position.set(x, y, z);
  car.add(wheel);
});

// Wheel arches
for (const [x, z] of [[1.55, 1.0], [1.55, -1.0], [-1.5, 1.0], [-1.5, -1.0]]) {
  const arch = mesh(new TorusGeometry(0.5, 0.05, 10, 24, Math.PI), PAINT, x, 0.44, z > 0 ? 1.0 : -1.0, 'Arch');
  arch.rotation.y = z > 0 ? 0 : Math.PI;
  car.add(arch);
}

new GLTFExporter().parse(
  car,
  (result) => {
    writeFileSync('public/models/car.glb', Buffer.from(result));
    console.log('car.glb written:', result.byteLength, 'bytes');
  },
  (error) => {
    console.error('Export failed:', error);
    process.exit(1);
  },
  { binary: true }
);
