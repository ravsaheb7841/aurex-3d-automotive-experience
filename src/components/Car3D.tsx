import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Html,
  Lightformer,
  OrbitControls,
  useGLTF,
  useProgress,
} from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  carHotspots,
  configWheels,
  type ConfigWheel,
  type CarHotspotId,
} from '@/data/content';
import { gsap, useReducedMotion } from '@/animations/gsap';
import { carScrollMotion } from '@/animations/carScrollMotion';

const MODEL_URL = '/models/car.glb';
const BODY_PAINT_MATERIAL =
  'merMercedesAMG_GTBlackSeriesRewardRecycled_2020Paint_Material1';
const STUDIO_LINE = 'Koregaon Park, Pune';

export type ConfiguratorCameraView =
  | 'front'
  | 'side'
  | 'rear'
  | 'threeQuarter'
  | 'leftSide'
  | 'rightSide'
  | 'top'
  | 'detail'
  | 'cockpit';

export type InteriorMaterialId =
  | 'obsidian'
  | 'cognac'
  | 'carbon'
  | 'aluminium'
  | 'jaipur'
  | 'kashmir';

type MutableRef<T> = { current: T };

type Car3DProps = {
  fallbackSrc?: string;
  mode?: 'hero' | 'configurator' | 'interior';
  paintHex?: string;
  paintFinish?: 'gloss' | 'satin' | 'matte';
  wheelFinish?: ConfigWheel;
  cameraView?: ConfiguratorCameraView;
  cameraDistance?: number;
  autoRotate?: boolean;
  cameraResetKey?: number;
  activeHotspot?: CarHotspotId | null;
  onHotspotSelect?: (hotspot: CarHotspotId) => void;
  interiorMaterial?: InteriorMaterialId;
  cabinLightColor?: string;
};

const resourceDisposeTimers = new WeakMap<object, number>();

function bindResourceCleanup(key: object, dispose: () => void) {
  const pending = resourceDisposeTimers.get(key);
  if (pending) {
    window.clearTimeout(pending);
    resourceDisposeTimers.delete(key);
  }
  return () => {
    const timeout = window.setTimeout(() => {
      resourceDisposeTimers.delete(key);
      dispose();
    }, 0);
    resourceDisposeTimers.set(key, timeout);
  };
}

function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function isPaintedExteriorPanel(name: string) {
  return name.includes('Paint_Geo_lodA_');
}

function getMaxDpr() {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const deviceDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  return Math.min(deviceDpr, isMobile ? 1.15 : 1.5);
}

const paintFinishValues = {
  gloss: { metalness: 0.78, roughness: 0.16 },
  satin: { metalness: 0.72, roughness: 0.3 },
  matte: { metalness: 0.42, roughness: 0.58 },
} as const;

const interiorFinishValues: Record<
  InteriorMaterialId,
  { primary: string; secondary: string; trim: string; metalness: number; roughness: number }
> = {
  obsidian: {
    primary: '#363533',
    secondary: '#282625',
    trim: '#171819',
    metalness: 0.58,
    roughness: 0.48,
  },
  cognac: {
    primary: '#86583e',
    secondary: '#69432f',
    trim: '#27201c',
    metalness: 0.42,
    roughness: 0.54,
  },
  carbon: {
    primary: '#34373a',
    secondary: '#242629',
    trim: '#151719',
    metalness: 0.62,
    roughness: 0.52,
  },
  aluminium: {
    primary: '#9a9da0',
    secondary: '#777c80',
    trim: '#383b3e',
    metalness: 0.82,
    roughness: 0.32,
  },
  jaipur: {
    primary: '#7a2e2a',
    secondary: '#5c221f',
    trim: '#1c1412',
    metalness: 0.38,
    roughness: 0.58,
  },
  kashmir: {
    primary: '#e4d8c4',
    secondary: '#cbbfa6',
    trim: '#2a2622',
    metalness: 0.28,
    roughness: 0.62,
  },
};

const hotspotEmissive: Record<CarHotspotId, number> = {
  'front-lighting': 0.28,
  'wheel-finish': 0.14,
  cockpit: 0.1,
  'side-profile': 0.035,
  'rear-aero': 0.035,
};

type ModelAnchors = Record<CarHotspotId, THREE.Vector3>;
type ModelFrame = {
  width: number;
  height: number;
  depth: number;
  center: THREE.Vector3;
  anchors: ModelAnchors;
};

const heroCameraKeyframes = [
  { angle: 0.52, distance: 0.88, height: 0.1, anchor: null, targetX: -0.48, targetZ: 0.04 },
  { angle: 1.4, distance: 0.94, height: 0.08, anchor: 'side-profile', targetX: 0, targetZ: 0 },
  { angle: 0.66, distance: 0.56, height: 0.04, anchor: 'wheel-finish', targetX: 0, targetZ: 0 },
  { angle: Math.PI, distance: 0.88, height: 0.1, anchor: 'rear-aero', targetX: 0, targetZ: 0 },
  { angle: -0.52, distance: 0.98, height: 0.14, anchor: null, targetX: 0, targetZ: 0 },
] as const;

function anchorFromBox(
  box: THREE.Box3,
  fallback: THREE.Vector3,
  pick: (box: THREE.Box3) => THREE.Vector3,
) {
  return box.isEmpty() ? fallback.clone() : pick(box);
}

function CarModel({
  mode,
  paintHex,
  paintFinish,
  wheelFinish,
  activeHotspot,
  onHotspotSelect,
  interiorMaterial,
  frameRef,
  publishFrame,
}: {
  mode: 'hero' | 'configurator' | 'interior';
  paintHex: string;
  paintFinish: 'gloss' | 'satin' | 'matte';
  wheelFinish: ConfigWheel;
  activeHotspot: CarHotspotId | null;
  onHotspotSelect?: (hotspot: CarHotspotId) => void;
  interiorMaterial: InteriorMaterialId;
  frameRef: MutableRef<ModelFrame>;
  publishFrame: () => void;
}) {
  const { scene } = useGLTF(MODEL_URL);
  const group = useRef<THREE.Group>(null);
  const width = useThree((state) => state.size.width);
  const invalidate = useThree((state) => state.invalidate);
  const isMobile = width < 768;
  const reducedMotion = useReducedMotion();
  const targetPaint = useRef(new THREE.Color(paintHex));
  const wheelTarget = useRef({
    color: new THREE.Color(wheelFinish.color),
    metalness: wheelFinish.metalness,
    roughness: wheelFinish.roughness,
  });

  useEffect(() => {
    targetPaint.current.set(paintHex);
  }, [paintHex]);

  useEffect(() => {
    wheelTarget.current.color.set(wheelFinish.color);
    wheelTarget.current.metalness = wheelFinish.metalness;
    wheelTarget.current.roughness = wheelFinish.roughness;
  }, [wheelFinish]);

  const {
    model,
    scale,
    position,
    anchors,
    frame,
    clonedMaterials,
    clonedGeometries,
    paintMaterials,
    wheelMaterials,
    interiorMaterials,
    highlightedMaterials,
  } = useMemo(() => {
    const model = scene.clone(true);
    const clonedMaterials: THREE.Material[] = [];
    const clonedGeometries: THREE.BufferGeometry[] = [];
    const paintMaterials: THREE.MeshStandardMaterial[] = [];
    const wheelMaterials: THREE.MeshStandardMaterial[] = [];
    const interiorMaterials: {
      material: THREE.MeshStandardMaterial;
      surface: 'primary' | 'secondary' | 'trim';
    }[] = [];
    const highlightedMaterials: Partial<Record<CarHotspotId, THREE.MeshStandardMaterial[]>> = {};
    const wheelBoxes: THREE.Box3[] = [];
    const paintBox = new THREE.Box3();
    const lightBox = new THREE.Box3();
    const interiorBox = new THREE.Box3();

    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.castShadow = true;

      const objectBox = new THREE.Box3().setFromObject(object);
      if (object.name.includes('Wheel1A_3D')) wheelBoxes.push(objectBox);
      if (isPaintedExteriorPanel(object.name)) paintBox.union(objectBox);
      if (object.name.includes('Light_Geo_lodA_')) lightBox.union(objectBox);
      if (object.name.includes('Interior_Geo_lodA_')) interiorBox.union(objectBox);

      const sourceMaterials = Array.isArray(object.material) ? object.material : [object.material];
      const materials = sourceMaterials.map((sourceMaterial) => {
        if (!(sourceMaterial instanceof THREE.MeshStandardMaterial)) return sourceMaterial;
        if (
          mode === 'configurator' &&
          sourceMaterial.name === BODY_PAINT_MATERIAL &&
          isPaintedExteriorPanel(object.name)
        ) {
          const material = sourceMaterial.clone();
          const finish = paintFinishValues[paintFinish];
          material.metalness = finish.metalness;
          material.roughness = finish.roughness;
          clonedMaterials.push(material);
          paintMaterials.push(material);
          (highlightedMaterials['side-profile'] ??= []).push(material);
          (highlightedMaterials['rear-aero'] ??= []).push(material);
          return material;
        }

        if (mode === 'configurator' && object.name.includes('Wheel1A_3D')) {
          const material = sourceMaterial.clone();
          clonedMaterials.push(material);
          wheelMaterials.push(material);
          (highlightedMaterials['wheel-finish'] ??= []).push(material);
          return material;
        }

        if (mode === 'configurator' && object.name.includes('Light_Geo_lodA_')) {
          const material = sourceMaterial.clone();
          clonedMaterials.push(material);
          (highlightedMaterials['front-lighting'] ??= []).push(material);
          return material;
        }

        if (mode === 'interior' && object.name.includes('Interior_Geo_lodA_')) {
          const material = sourceMaterial.clone();
          const surface =
            sourceMaterial.name === 'Int_color_2'
              ? 'secondary'
              : sourceMaterial.name === 'int_color_1'
                ? 'trim'
                : 'primary';
          const finish = interiorFinishValues[interiorMaterial];
          material.color.set(finish[surface]);
          material.metalness = finish.metalness;
          material.roughness = finish.roughness;
          clonedMaterials.push(material);
          interiorMaterials.push({ material, surface });
          (highlightedMaterials.cockpit ??= []).push(material);
          return material;
        }

        if (
          mode === 'configurator' &&
          sourceMaterial.name.includes('InteriorA_Material1') &&
          object.name.includes('Interior_Geo_lodA_')
        ) {
          const material = sourceMaterial.clone();
          clonedMaterials.push(material);
          (highlightedMaterials.cockpit ??= []).push(material);
          return material;
        }

        const textures = [
          sourceMaterial.map,
          sourceMaterial.alphaMap,
          sourceMaterial.aoMap,
          sourceMaterial.bumpMap,
          sourceMaterial.normalMap,
          sourceMaterial.displacementMap,
          sourceMaterial.emissiveMap,
          sourceMaterial.metalnessMap,
          sourceMaterial.roughnessMap,
          ...(sourceMaterial instanceof THREE.MeshPhysicalMaterial
            ? [
                sourceMaterial.clearcoatMap,
                sourceMaterial.clearcoatNormalMap,
                sourceMaterial.clearcoatRoughnessMap,
                sourceMaterial.iridescenceMap,
                sourceMaterial.iridescenceThicknessMap,
                sourceMaterial.sheenColorMap,
                sourceMaterial.sheenRoughnessMap,
                sourceMaterial.specularColorMap,
                sourceMaterial.specularIntensityMap,
                sourceMaterial.transmissionMap,
                sourceMaterial.thicknessMap,
              ]
            : []),
        ];
        const channels = [
          ...new Set(
            textures
              .filter(
                (texture): texture is THREE.Texture => texture != null && texture.channel > 3,
              )
              .map((texture) => texture.channel),
          ),
        ];
        if (channels.length === 0) return sourceMaterial;

        if (!object.userData.uvGeometryCloned) {
          object.geometry = object.geometry.clone();
          clonedGeometries.push(object.geometry);
          object.userData.uvGeometryCloned = true;
        }

        channels.forEach((channel) => {
          const fallbackUv =
            object.geometry.getAttribute('uv3') ??
            object.geometry.getAttribute('uv2') ??
            object.geometry.getAttribute('uv1') ??
            object.geometry.getAttribute('uv');
          const uv = object.geometry.getAttribute(`texcoord_${channel}`) ?? fallbackUv;
          if (uv) object.geometry.setAttribute(`uv${channel}`, uv);
        });

        const material = sourceMaterial.clone();
        clonedMaterials.push(material);
        const originalOnBeforeCompile = material.onBeforeCompile;
        const originalProgramCacheKey = material.customProgramCacheKey();
        material.onBeforeCompile = (shader, renderer) => {
          originalOnBeforeCompile.call(material, shader, renderer);
          const declarations = channels
            .map((channel) => `attribute vec2 uv${channel};`)
            .join('\n');
          shader.vertexShader = shader.vertexShader.replace(
            '#include <common>',
            `#include <common>\n${declarations}`,
          );
        };
        material.customProgramCacheKey = () =>
          `${originalProgramCacheKey}:gltf-extra-uv-${channels.join('-')}`;
        material.needsUpdate = true;
        return material;
      });

      object.material = Array.isArray(object.material) ? materials : materials[0];
    });

    const bounds = new THREE.Box3().setFromObject(model);
    const dimensions = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const wheelCenters = wheelBoxes
      .map((box) => box.getCenter(new THREE.Vector3()))
      .sort((a, b) => b.z - a.z);
    const frontWheel = wheelCenters.find((wheel) => wheel.x >= 0) ?? wheelCenters[0];
    const anchors: ModelAnchors = {
      'front-lighting': anchorFromBox(
        lightBox,
        center,
        (box) =>
          new THREE.Vector3((box.min.x + box.max.x) / 2, (box.min.y + box.max.y) / 2, box.max.z),
      ),
      'wheel-finish': frontWheel?.clone() ?? center.clone(),
      'side-profile': anchorFromBox(
        paintBox,
        center,
        (box) =>
          new THREE.Vector3(box.max.x, (box.min.y + box.max.y) / 2, (box.min.z + box.max.z) / 2),
      ),
      'rear-aero': anchorFromBox(
        paintBox,
        center,
        (box) => new THREE.Vector3((box.min.x + box.max.x) / 2, box.max.y, box.min.z),
      ),
      cockpit: anchorFromBox(
        interiorBox,
        center,
        (box) =>
          new THREE.Vector3((box.min.x + box.max.x) / 2, box.max.y, (box.min.z + box.max.z) / 2),
      ),
    };
    const targetWidth = mode === 'hero' ? (isMobile ? 3.3 : 5.2) : isMobile ? 4 : 6.4;
    const scale = targetWidth / Math.max(dimensions.x, dimensions.z, 0.001);
    const position = new THREE.Vector3(
      -center.x * scale + (isMobile || mode !== 'hero' ? 0 : 1.35),
      -bounds.min.y * scale,
      -center.z * scale,
    );
    const worldAnchors = Object.fromEntries(
      Object.entries(anchors).map(([id, anchor]) => [
        id,
        anchor.clone().multiplyScalar(scale).add(position),
      ]),
    ) as ModelAnchors;
    const frame: ModelFrame = {
      width: dimensions.x * scale,
      height: dimensions.y * scale,
      depth: dimensions.z * scale,
      center: center.clone().multiplyScalar(scale).add(position),
      anchors: worldAnchors,
    };

    return {
      model,
      scale,
      position,
      anchors,
      frame,
      clonedMaterials,
      clonedGeometries,
      paintMaterials,
      wheelMaterials,
      interiorMaterials,
      highlightedMaterials,
    };
    // Finish swaps update the cloned materials in place. Rebuilding the GLB
    // here restarts the studio camera and drops hotspot highlights.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobile, mode, scene]);

  useLayoutEffect(() => {
    frameRef.current = frame;
    if (mode === 'configurator') publishFrame();
  }, [frame, frameRef, mode, publishFrame]);

  useEffect(
    () =>
      bindResourceCleanup(clonedMaterials, () => {
        clonedMaterials.forEach((material) => material.dispose());
        clonedGeometries.forEach((geometry) => geometry.dispose());
      }),
    [clonedGeometries, clonedMaterials],
  );

  useLayoutEffect(() => {
    if (mode !== 'configurator') return;
    const finish = paintFinishValues[paintFinish];
    paintMaterials.forEach((material) => {
      material.metalness = finish.metalness;
      material.roughness = finish.roughness;
    });
    invalidate();
  }, [invalidate, mode, paintFinish, paintMaterials]);

  useLayoutEffect(() => {
    if (mode !== 'interior') return;
    const finish = interiorFinishValues[interiorMaterial];
    interiorMaterials.forEach(({ material, surface }) => {
      material.color.set(finish[surface]);
      material.metalness = finish.metalness;
      material.roughness = finish.roughness;
    });
    invalidate();
  }, [interiorMaterial, interiorMaterials, invalidate, mode]);

  useLayoutEffect(() => {
    Object.values(highlightedMaterials).forEach((materials) =>
      materials?.forEach((material) => {
        material.emissive.set('#000000');
        material.emissiveIntensity = 0;
      }),
    );
    if (activeHotspot) {
      highlightedMaterials[activeHotspot]?.forEach((material) => {
        material.emissive.set('#a91d2a');
        material.emissiveIntensity = hotspotEmissive[activeHotspot];
      });
    }
    invalidate();
  }, [activeHotspot, highlightedMaterials, invalidate]);

  useFrame((_, delta) => {
    if (group.current) {
      group.current.rotation.y =
        mode === 'hero' ? (reducedMotion ? 0 : carScrollMotion.yaw * carScrollMotion.progress) : 0;
    }
    if (mode !== 'configurator') return;
    const easing = 1 - Math.exp(-4 * delta);
    paintMaterials.forEach((material) => material.color.lerp(targetPaint.current, easing));
    wheelMaterials.forEach((material) => {
      material.color.lerp(wheelTarget.current.color, easing);
      material.metalness = THREE.MathUtils.damp(
        material.metalness,
        wheelTarget.current.metalness,
        4,
        delta,
      );
      material.roughness = THREE.MathUtils.damp(
        material.roughness,
        wheelTarget.current.roughness,
        4,
        delta,
      );
    });
  });

  return (
    <group ref={group}>
      <group scale={scale} position={position}>
        <primitive object={model} />
        {mode === 'configurator' &&
          carHotspots.map((hotspot) => (
            <Html
              key={hotspot.id}
              position={anchors[hotspot.id]}
              center
              distanceFactor={8}
              occlude
              zIndexRange={[30, 0]}
            >
              <button
                type="button"
                aria-label={`Inspect ${hotspot.label}`}
                aria-pressed={activeHotspot === hotspot.id}
                onClick={(event) => {
                  event.stopPropagation();
                  onHotspotSelect?.(hotspot.id);
                }}
                className={`group flex max-w-[190px] items-center gap-2 whitespace-nowrap border bg-carbon-950/90 px-2.5 py-2 font-display text-[10px] uppercase tracking-[0.14em] text-silver shadow-xl backdrop-blur transition-colors ${
                  activeHotspot === hotspot.id
                    ? 'border-racing text-white'
                    : 'border-carbon-500 hover:border-silver'
                }`}
              >
                <span
                  aria-hidden
                  className={`h-2 w-2 shrink-0 rounded-full border border-white/80 transition-all ${
                    activeHotspot === hotspot.id
                      ? 'bg-racing shadow-[0_0_12px_rgba(219,34,48,0.9)]'
                      : 'bg-racing/70 group-hover:scale-125'
                  }`}
                />
                {hotspot.shortLabel}
              </button>
            </Html>
          ))}
      </group>
    </group>
  );
}

function CameraRig({ modelFrame }: { modelFrame: MutableRef<ModelFrame> }) {
  const { camera, size } = useThree();
  const desired = useMemo(() => new THREE.Vector3(), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const isMobile = size.width < 768;
  const reducedMotion = useReducedMotion();

  useFrame((_, delta) => {
    const frame = modelFrame.current;
    const radius = Math.max(frame.width, frame.depth, frame.height, 1);
    const progress = reducedMotion ? 0 : carScrollMotion.storyProgress;
    const clampedProgress = THREE.MathUtils.clamp(progress, 0, heroCameraKeyframes.length - 1);
    const fromIndex = Math.min(Math.floor(clampedProgress), heroCameraKeyframes.length - 2);
    const blend = clampedProgress - fromIndex;
    const from = heroCameraKeyframes[fromIndex];
    const to = heroCameraKeyframes[fromIndex + 1];
    const angle =
      from.angle +
      Math.atan2(Math.sin(to.angle - from.angle), Math.cos(to.angle - from.angle)) * blend;
    const distance = THREE.MathUtils.lerp(from.distance, to.distance, blend) * radius;
    const heightFactor = THREE.MathUtils.lerp(from.height, to.height, blend);
    const anchorFrom = from.anchor ? frame.anchors[from.anchor] : frame.center;
    const anchorTo = to.anchor ? frame.anchors[to.anchor] : frame.center;
    target.lerpVectors(anchorFrom, anchorTo, blend);
    target.x += (isMobile ? 0 : THREE.MathUtils.lerp(from.targetX, to.targetX, blend)) * frame.width;
    target.z += THREE.MathUtils.lerp(from.targetZ, to.targetZ, blend) * frame.depth;

    desired.set(
      target.x + Math.sin(angle) * distance,
      target.y + heightFactor * radius,
      target.z + Math.cos(angle) * distance,
    );

    const easing = 1 - Math.exp(-3.2 * delta);
    camera.position.lerp(desired, easing);
    camera.lookAt(target);
  });

  return null;
}

function InteriorCameraRig() {
  const { camera, invalidate } = useThree();

  useEffect(() => {
    camera.position.set(-0.42, 0.98, 0.1);
    camera.lookAt(-0.3, 0.92, 2.4);
    invalidate();
  }, [camera, invalidate]);

  return null;
}

const cameraPresets: Record<
  ConfiguratorCameraView,
  { angle: number; polar: number; target: CarHotspotId | 'center' }
> = {
  front: { angle: 0, polar: Math.PI / 2 - 0.08, target: 'center' },
  side: { angle: Math.PI / 2, polar: Math.PI / 2 - 0.08, target: 'center' },
  rear: { angle: Math.PI, polar: Math.PI / 2 - 0.08, target: 'center' },
  threeQuarter: { angle: 0.62, polar: Math.PI / 2 - 0.08, target: 'center' },
  leftSide: { angle: -Math.PI / 2, polar: Math.PI / 2 - 0.08, target: 'center' },
  rightSide: { angle: Math.PI / 2, polar: Math.PI / 2 - 0.08, target: 'center' },
  top: { angle: 0.25, polar: 0.35, target: 'center' },
  detail: { angle: 0.62, polar: 1.15, target: 'wheel-finish' },
  cockpit: { angle: 0, polar: 1.12, target: 'cockpit' },
};

function ConfiguratorOrbitControls({
  interacting,
  modelFrame,
  frameSerial,
  view,
  distance,
  autoRotate,
  resetKey,
}: {
  interacting: MutableRef<boolean>;
  modelFrame: MutableRef<ModelFrame>;
  frameSerial: number;
  view: ConfiguratorCameraView;
  distance: number;
  autoRotate: boolean;
  resetKey: number;
}) {
  const controls = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const tween = useRef<gsap.core.Tween | null>(null);
  const offset = useMemo(() => new THREE.Vector3(), []);
  const reducedMotion = useReducedMotion();
  const position = useMemo(
    () => ({
      angle: cameraPresets.threeQuarter.angle,
      polar: cameraPresets.threeQuarter.polar,
      distance: 7.6,
      targetX: 0,
      targetY: 0.82,
      targetZ: 0,
    }),
    [],
  );

  useEffect(() => {
    const instance = controls.current;
    if (!instance || frameSerial === 0) return;

    tween.current?.kill();
    const preset = cameraPresets[view];
    const frame = modelFrame.current;
    const nextTarget = preset.target === 'center' ? frame.center : frame.anchors[preset.target];
    const nextAngle =
      position.angle +
      Math.atan2(Math.sin(preset.angle - position.angle), Math.cos(preset.angle - position.angle));
    tween.current = gsap.to(position, {
      angle: nextAngle,
      polar: preset.polar,
      distance,
      targetX: nextTarget.x,
      targetY: nextTarget.y,
      targetZ: nextTarget.z,
      duration: reducedMotion ? 0 : 0.85,
      ease: 'power2.inOut',
      onUpdate: () => {
        instance.target.set(position.targetX, position.targetY, position.targetZ);
        offset
          .set(
            Math.sin(position.angle) * Math.sin(position.polar),
            Math.cos(position.polar),
            Math.cos(position.angle) * Math.sin(position.polar),
          )
          .multiplyScalar(position.distance);
        camera.position.copy(instance.target).add(offset);
        instance.update();
      },
    });

    return () => {
      tween.current?.kill();
    };
  }, [camera, distance, frameSerial, modelFrame, offset, position, reducedMotion, resetKey, view]);

  const preset = cameraPresets[view];

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping={false}
      enablePan={false}
      minDistance={4}
      maxDistance={11}
      minPolarAngle={Math.max(0.08, preset.polar - 0.55)}
      maxPolarAngle={Math.min(Math.PI - 0.08, preset.polar + 0.55)}
      minAzimuthAngle={-Infinity}
      maxAzimuthAngle={Infinity}
      autoRotate={autoRotate}
      autoRotateSpeed={0.45}
      onStart={() => {
        tween.current?.kill();
        interacting.current = true;
      }}
      onEnd={() => {
        interacting.current = false;
        const instance = controls.current;
        if (!instance) return;
        position.angle = instance.getAzimuthalAngle();
        position.distance = instance.getDistance();
        position.polar = instance.getPolarAngle();
        position.targetX = instance.target.x;
        position.targetY = instance.target.y;
        position.targetZ = instance.target.z;
      }}
    />
  );
}

function StudioEnvironment() {
  const compact = useThree((state) => state.size.width < 768);
  return (
    <Environment resolution={compact ? 64 : 128}>
      <group rotation={[-Math.PI / 3, 0, 1]}>
        <Lightformer form="rect" intensity={3} position={[6, 2, 4]} scale={[6, 1.2, 1]} />
        <Lightformer form="rect" intensity={2.5} position={[-6, 2, 4]} scale={[6, 1.2, 1]} />
        <Lightformer form="rect" intensity={2} position={[0, 6, 2]} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[0, 1, 9]} scale={[7, 1, 1]} />
      </group>
    </Environment>
  );
}

function Scene({
  interacting,
  mode,
  paintHex,
  paintFinish,
  wheelFinish,
  cameraView,
  cameraDistance,
  autoRotate,
  cameraResetKey,
  activeHotspot,
  onHotspotSelect,
  interiorMaterial,
  cabinLightColor,
}: {
  interacting: MutableRef<boolean>;
  mode: 'hero' | 'configurator' | 'interior';
  paintHex: string;
  paintFinish: 'gloss' | 'satin' | 'matte';
  wheelFinish: ConfigWheel;
  cameraView: ConfiguratorCameraView;
  cameraDistance: number;
  autoRotate: boolean;
  cameraResetKey: number;
  activeHotspot: CarHotspotId | null;
  onHotspotSelect?: (hotspot: CarHotspotId) => void;
  interiorMaterial: InteriorMaterialId;
  cabinLightColor: string;
}) {
  const modelFrame = useRef<ModelFrame>({
    width: 6.4,
    height: 2,
    depth: 9,
    center: new THREE.Vector3(0, 0.82, 0),
    anchors: {
      'front-lighting': new THREE.Vector3(0, 0.82, 1),
      'wheel-finish': new THREE.Vector3(0, 0.82, 1),
      'side-profile': new THREE.Vector3(0, 0.82, 0),
      'rear-aero': new THREE.Vector3(0, 0.82, -1),
      cockpit: new THREE.Vector3(0, 1.2, 0),
    },
  });
  const [frameSerial, setFrameSerial] = useState(0);
  const publishFrame = useCallback(() => {
    setFrameSerial((serial) => serial + 1);
  }, []);
  const reducedMotion = useReducedMotion();
  const compact = useThree((state) => state.size.width < 768);

  return (
    <>
      <fog attach="fog" args={['#08090b', 16, 36]} />
      {mode === 'hero' ? (
        <CameraRig modelFrame={modelFrame} />
      ) : mode === 'configurator' ? (
        <ConfiguratorOrbitControls
          interacting={interacting}
          modelFrame={modelFrame}
          frameSerial={frameSerial}
          view={cameraView}
          distance={cameraDistance}
          autoRotate={autoRotate && !reducedMotion}
          resetKey={cameraResetKey}
        />
      ) : (
        <InteriorCameraRig />
      )}

      <ambientLight intensity={mode === 'interior' ? 0.9 : 0.65} />
      <directionalLight position={[4, 7, 5]} intensity={mode === 'interior' ? 2 : 3.2} />
      <spotLight
        position={[-6, 5, -4]}
        angle={0.55}
        penumbra={1}
        intensity={mode === 'interior' ? 18 : 75}
        color={mode === 'interior' ? cabinLightColor : '#bd8a45'}
      />
      <StudioEnvironment />
      <CarModel
        mode={mode}
        paintHex={paintHex}
        paintFinish={paintFinish}
        wheelFinish={wheelFinish}
        activeHotspot={activeHotspot}
        onHotspotSelect={onHotspotSelect}
        interiorMaterial={interiorMaterial}
        frameRef={modelFrame}
        publishFrame={publishFrame}
      />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.025, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#08090b" roughness={0.94} metalness={0.08} />
      </mesh>
      <ContactShadows
        position={[0, 0.005, 0]}
        opacity={0.65}
        scale={12}
        blur={2.5}
        far={2.5}
        resolution={compact ? 128 : 256}
        color="#000000"
      />
    </>
  );
}

class CanvasErrorBoundary extends Component<
  { children?: ReactNode; fallback: ReactNode; onFail: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFail();
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function FallbackImage({
  src,
  alt = 'AUREX hyper grand tourer at the Koregaon Park studio, Pune',
}: {
  src?: string;
  alt?: string;
}) {
  return (
    <div className="absolute inset-0">
      {src ? (
        <img src={src} alt={alt} className="h-full w-full animate-slow-zoom object-cover" />
      ) : (
        <p className="sr-only">{alt}</p>
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-carbon-950 via-carbon-950/70 to-carbon-950/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-carbon-950 via-transparent to-carbon-950/60" />
    </div>
  );
}

function LoadingOverlay({ progress, hidden }: { progress: number; hidden: boolean }) {
  const percentage = Math.round(progress);

  return (
    <div
      role="status"
      aria-hidden={hidden}
      aria-live={hidden ? 'off' : 'polite'}
      className={`pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center bg-carbon-950/55 transition-opacity duration-700 ${
        hidden ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <span className="font-display text-[11px] font-medium uppercase tracking-widest2 text-graphite-200">
        Preparing the Pune studio
      </span>
      <div className="mt-6 h-px w-44 overflow-hidden bg-carbon-700">
        <div
          className="h-full bg-racing transition-[width] duration-300 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="mt-3 font-display text-[10px] tracking-widest text-graphite-300">
        {percentage}%
      </span>
      <span className="mt-2 font-display text-[9px] uppercase tracking-[0.22em] text-graphite-300">
        {STUDIO_LINE}
      </span>
    </div>
  );
}

export default function Car3D({
  fallbackSrc,
  mode = 'hero',
  paintHex = '#111318',
  paintFinish = 'gloss',
  wheelFinish = configWheels[0],
  cameraView = 'threeQuarter',
  cameraDistance = 7.6,
  autoRotate = false,
  cameraResetKey = 0,
  activeHotspot = null,
  onHotspotSelect,
  interiorMaterial = 'obsidian',
  cabinLightColor = '#d9e3ed',
}: Car3DProps) {
  const [webGLAvailable, setWebGLAvailable] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [inView, setInView] = useState(true);
  const wrapper = useRef<HTMLDivElement>(null);
  const interacting = useRef(false);
  const { progress, errors } = useProgress();
  const [maxDpr, setMaxDpr] = useState(getMaxDpr);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    setWebGLAvailable(isWebGLAvailable());
  }, []);

  useEffect(() => {
    if (errors.length > 0) setFailed(true);
  }, [errors]);

  useEffect(() => {
    const element = wrapper.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: '240px',
      threshold: 0,
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateDpr = () => setMaxDpr(getMaxDpr());
    window.addEventListener('resize', updateDpr, { passive: true });
    return () => window.removeEventListener('resize', updateDpr);
  }, []);

  useEffect(() => {
    if (!inView) setCanvasReady(false);
  }, [inView]);

  const showCanvas = webGLAvailable === true && !failed;
  const renderCanvas = showCanvas && inView;
  const ready = canvasReady && progress >= 100 && !failed;
  const fallbackAlt =
    mode === 'interior'
      ? `AUREX cockpit in ${interiorMaterial} trim, appointed in Pune`
      : 'AUREX hyper grand tourer at the Koregaon Park studio, Pune';

  return (
    <div ref={wrapper} className="absolute inset-0" aria-busy={renderCanvas && !ready}>
      <FallbackImage src={fallbackSrc} alt={fallbackAlt} />
      {renderCanvas && (
        <CanvasErrorBoundary
          fallback={<FallbackImage src={fallbackSrc} alt={fallbackAlt} />}
          onFail={() => setFailed(true)}
        >
          <Canvas
            frameloop={
              inView ? (mode === 'interior' || reducedMotion ? 'demand' : 'always') : 'never'
            }
            dpr={[1, maxDpr]}
            camera={{
              fov: mode === 'interior' ? 58 : 40,
              near: 0.1,
              far: 100,
              position:
                mode === 'configurator'
                  ? [4.2, 1.8, 7.7]
                  : mode === 'interior'
                    ? [-0.42, 0.98, 0.1]
                    : [4.1, 1.65, 7],
            }}
            gl={{
              antialias: maxDpr > 1.2,
              alpha: true,
              powerPreference: 'high-performance',
            }}
            onCreated={({ gl }) => {
              gl.domElement.style.touchAction = mode === 'configurator' ? 'none' : 'pan-y';
              setCanvasReady(true);
            }}
          >
            <Suspense fallback={null}>
              <Scene
                interacting={interacting}
                mode={mode}
                paintHex={paintHex}
                paintFinish={paintFinish}
                wheelFinish={wheelFinish}
                cameraView={cameraView}
                cameraDistance={cameraDistance}
                autoRotate={autoRotate}
                cameraResetKey={cameraResetKey}
                activeHotspot={activeHotspot}
                onHotspotSelect={onHotspotSelect}
                interiorMaterial={interiorMaterial}
                cabinLightColor={cabinLightColor}
              />
            </Suspense>
          </Canvas>
        </CanvasErrorBoundary>
      )}
      {renderCanvas && (
        <>
          <LoadingOverlay progress={progress} hidden={ready} />
          {mode === 'hero' && (
            <>
              <div className="pointer-events-none absolute inset-0 z-[5] bg-gradient-to-r from-carbon-950 via-carbon-950/60 to-carbon-950/10" />
              <div className="pointer-events-none absolute inset-0 z-[5] bg-gradient-to-t from-carbon-950 via-transparent to-carbon-950/60" />
            </>
          )}
        </>
      )}
    </div>
  );
}

useGLTF.preload(MODEL_URL);