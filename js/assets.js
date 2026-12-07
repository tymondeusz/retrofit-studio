// Scene, architectural, surface, and card art registries.
// Provenance and licensing of existing bundled SVGs are explicitly marked 'unverified'
// until audited by the forthcoming Universal Asset Pack Manager.

export const SCENE_ASSETS = [
  {
    id: 'sofa',
    name: 'Victorian Sofa',
    category: 'furniture',
    catalogueCategory: 'furniture',
    src: 'assets/furniture/sofa.svg',
    w: 1.85,
    h: 0.9,
    snap: 'wall',
    rotStep: 45,
    anchor: { x: 0.5, y: 0.5, alignEdge: 'back' },
    placementConstraints: { minW: 0.8, minH: 0.45, maxW: 4.0, maxH: 2.5, allowResize: true },
    allowedRotations: { mode: 'continuous', step: 45, fineStep: 15 },
    attachment: 'wall-align',
    source: 'retrofit-studio-v1-local',
    provenance: 'unverified',
    licence: 'unverified',
  },
  {
    id: 'armchair',
    name: 'Tufted Armchair',
    category: 'furniture',
    catalogueCategory: 'furniture',
    src: 'assets/furniture/armchair.svg',
    w: 0.9,
    h: 0.9,
    snap: 'subtile',
    rotStep: 45,
    anchor: { x: 0.5, y: 0.5, alignEdge: 'center' },
    placementConstraints: { minW: 0.45, minH: 0.45, maxW: 2.5, maxH: 2.5, allowResize: true },
    allowedRotations: { mode: 'continuous', step: 45, fineStep: 15 },
    attachment: 'free',
    source: 'retrofit-studio-v1-local',
    provenance: 'unverified',
    licence: 'unverified',
  },
  {
    id: 'dining_set',
    name: 'Dining Set',
    category: 'furniture',
    catalogueCategory: 'furniture',
    src: 'assets/furniture/dining_set.svg',
    w: 1.5,
    h: 1.15,
    snap: 'subtile',
    rotStep: 45,
    anchor: { x: 0.5, y: 0.5, alignEdge: 'center' },
    placementConstraints: { minW: 0.7, minH: 0.6, maxW: 3.5, maxH: 3.0, allowResize: true },
    allowedRotations: { mode: 'continuous', step: 45, fineStep: 15 },
    attachment: 'free',
    source: 'retrofit-studio-v1-local',
    provenance: 'unverified',
    licence: 'unverified',
  },
  {
    id: 'coffee_table',
    name: 'Coffee Table',
    category: 'furniture',
    catalogueCategory: 'furniture',
    src: 'assets/furniture/coffee_table.svg',
    w: 1.05,
    h: 0.65,
    snap: 'subtile',
    rotStep: 45,
    anchor: { x: 0.5, y: 0.5, alignEdge: 'center' },
    placementConstraints: { minW: 0.4, minH: 0.35, maxW: 2.8, maxH: 2.0, allowResize: true },
    allowedRotations: { mode: 'continuous', step: 45, fineStep: 15 },
    attachment: 'free',
    source: 'retrofit-studio-v1-local',
    provenance: 'unverified',
    licence: 'unverified',
  },
  {
    id: 'rug',
    name: 'Art Deco Rug',
    category: 'furniture',
    catalogueCategory: 'furniture',
    src: 'assets/furniture/rug.svg',
    w: 2.3,
    h: 1.6,
    snap: 'subtile',
    rotStep: 45,
    defaultLayerRole: 'underlay',
    anchor: { x: 0.5, y: 0.5, alignEdge: 'center' },
    placementConstraints: { minW: 0.6, minH: 0.5, maxW: 6.0, maxH: 5.0, allowResize: true },
    allowedRotations: { mode: 'continuous', step: 45, fineStep: 15 },
    attachment: 'free',
    source: 'retrofit-studio-v1-local',
    provenance: 'unverified',
    licence: 'unverified',
  },
  {
    id: 'fireplace',
    name: 'Hearth & Fireplace',
    category: 'furniture',
    catalogueCategory: 'furniture',
    src: 'assets/furniture/fireplace.svg',
    w: 1.15,
    h: 0.62,
    snap: 'wall',
    rotStep: 45,
    anchor: { x: 0.5, y: 0.5, alignEdge: 'back' },
    placementConstraints: { minW: 0.6, minH: 0.35, maxW: 2.6, maxH: 1.4, allowResize: true },
    allowedRotations: { mode: 'continuous', step: 45, fineStep: 15 },
    attachment: 'wall-align',
    source: 'retrofit-studio-v1-local',
    provenance: 'unverified',
    licence: 'unverified',
  },
  {
    id: 'bed',
    name: 'Double Bed',
    category: 'furniture',
    catalogueCategory: 'furniture',
    src: 'assets/furniture/bed.svg',
    w: 1.25,
    h: 0.95,
    snap: 'wall',
    rotStep: 45,
    anchor: { x: 0.5, y: 0.5, alignEdge: 'back' },
    placementConstraints: { minW: 0.7, minH: 0.6, maxW: 2.8, maxH: 2.5, allowResize: true },
    allowedRotations: { mode: 'continuous', step: 45, fineStep: 15 },
    attachment: 'wall-align',
    source: 'retrofit-studio-v1-local',
    provenance: 'unverified',
    licence: 'unverified',
  },
  {
    id: 'kitchen_counter',
    name: 'Kitchen Counter & Sink',
    category: 'appliances',
    catalogueCategory: 'kitchen_bath',
    src: 'assets/appliances/kitchen_counter.svg',
    w: 1.4,
    h: 0.6,
    snap: 'wall',
    rotStep: 45,
    anchor: { x: 0.5, y: 0.5, alignEdge: 'back' },
    placementConstraints: { minW: 0.6, minH: 0.4, maxW: 4.0, maxH: 1.5, allowResize: true },
    allowedRotations: { mode: 'continuous', step: 45, fineStep: 15 },
    attachment: 'wall-align',
    source: 'retrofit-studio-v1-local',
    provenance: 'unverified',
    licence: 'unverified',
  },
  {
    id: 'boiler',
    name: 'Gas Boiler Unit',
    category: 'appliances',
    catalogueCategory: 'hvac',
    src: 'assets/appliances/boiler.svg',
    w: 0.6,
    h: 0.6,
    snap: 'wall',
    rotStep: 45,
    anchor: { x: 0.5, y: 0.5, alignEdge: 'back' },
    placementConstraints: { minW: 0.35, minH: 0.35, maxW: 1.6, maxH: 1.6, allowResize: true },
    allowedRotations: { mode: 'continuous', step: 45, fineStep: 15 },
    attachment: 'wall-align',
    source: 'retrofit-studio-v1-local',
    provenance: 'unverified',
    licence: 'unverified',
  },
  {
    id: 'stove',
    name: 'Cooking Range / Stove',
    category: 'appliances',
    catalogueCategory: 'appliances',
    src: 'assets/appliances/stove.svg',
    w: 0.7,
    h: 0.6,
    snap: 'wall',
    rotStep: 45,
    anchor: { x: 0.5, y: 0.5, alignEdge: 'back' },
    placementConstraints: { minW: 0.4, minH: 0.4, maxW: 2.0, maxH: 1.5, allowResize: true },
    allowedRotations: { mode: 'continuous', step: 45, fineStep: 15 },
    attachment: 'wall-align',
    source: 'retrofit-studio-v1-local',
    provenance: 'unverified',
    licence: 'unverified',
  },
  {
    id: 'stairs',
    name: 'Timber Staircase',
    category: 'architecture',
    catalogueCategory: 'architecture',
    src: 'assets/architecture/stairs.svg',
    w: 1.25,
    h: 0.75,
    snap: 'subtile',
    rotStep: 45,
    anchor: { x: 0.5, y: 0.5, alignEdge: 'center' },
    placementConstraints: { minW: 0.6, minH: 0.5, maxW: 3.5, maxH: 2.2, allowResize: true },
    allowedRotations: { mode: 'continuous', step: 45, fineStep: 15 },
    attachment: 'free',
    source: 'retrofit-studio-v1-local',
    provenance: 'unverified',
    licence: 'unverified',
  },
  {
    id: 'tree',
    name: 'Garden Canopy Tree',
    category: 'vegetation',
    catalogueCategory: 'exterior',
    src: 'assets/vegetation/tree.svg',
    w: 1.05,
    h: 1.05,
    snap: 'free',
    rotStep: 45,
    anchor: { x: 0.5, y: 0.5, alignEdge: 'center' },
    placementConstraints: { minW: 0.4, minH: 0.4, maxW: 3.5, maxH: 3.5, allowResize: true },
    allowedRotations: { mode: 'continuous', step: 45, fineStep: 15 },
    attachment: 'free',
    source: 'retrofit-studio-v1-local',
    provenance: 'unverified',
    licence: 'unverified',
  },
  {
    id: 'hedge',
    name: 'Trimmed Leafy Hedge',
    category: 'vegetation',
    catalogueCategory: 'exterior',
    src: 'assets/vegetation/hedge.svg',
    w: 1.25,
    h: 0.52,
    snap: 'free',
    rotStep: 45,
    anchor: { x: 0.5, y: 0.5, alignEdge: 'center' },
    placementConstraints: { minW: 0.4, minH: 0.3, maxW: 4.5, maxH: 1.8, allowResize: true },
    allowedRotations: { mode: 'continuous', step: 45, fineStep: 15 },
    attachment: 'free',
    source: 'retrofit-studio-v1-local',
    provenance: 'unverified',
    licence: 'unverified',
  },
];

export const SURFACE_MATERIALS = [
  { id: 'floor_neutral', name: 'Neutral Drafting Base', color: '#eee9dd', pattern: 'neutral' },
  { id: 'floor_wood', name: 'Parlour Timber', color: '#f4ebd9', pattern: 'wood' },
  { id: 'floor_hall', name: 'Encaustic Hall Tile', color: '#e6d8b5', pattern: 'hall' },
  { id: 'floor_kitchen', name: 'Kitchen Quarry Tile', color: '#ddeae4', pattern: 'kitchen' },
  { id: 'street', name: 'Paved Street / Path', color: '#d8dce0', pattern: 'street' },
  { id: 'hedge', name: 'Verge Greenery', color: '#b7d7a8', pattern: 'hedge' },
  { id: 'garden', name: 'Garden Lawn', color: '#cfe3c4', pattern: 'garden' },
  { id: 'garden_path', name: 'Stepping Path', color: '#dfd9c8', pattern: 'garden_path' },
  { id: 'roof', name: 'Extension Slate Roof', color: '#c8c2b4', pattern: 'roof' },
];

export const WALL_MATERIALS = [
  { id: 'wall', name: 'Standard Interior Wall', color: '#1b3650', thickness: 0.10, styleRef: 'masonry_solid' },
  { id: 'wall_exterior', name: 'Exterior Masonry Wall', color: '#132a40', thickness: 0.125, styleRef: 'exterior_masonry' },
  { id: 'wall_party', name: 'Party Wall (Double Leaf)', color: '#0f2336', accent: '#d4af37', thickness: 0.14, styleRef: 'party_wall_gold' },
  { id: 'wall_yard', name: 'Garden Boundary Wall', color: '#4a5568', thickness: 0.08, styleRef: 'yard_brick' },
  { id: 'wall_dashed', name: 'Glazed Partition / Line', color: '#2d6a8e', thickness: 0.06, dashed: true, styleRef: 'extension_dashed' },
];

export const GAMEPLAY_ELEMENTS = [
  { id: 'start', kind: 'start_pawn', name: 'Start Pawn', color: '#d4af37', badge: 'START' },
  { id: 'haz_blue', kind: 'hazard', hazardId: 'haz_blue', name: 'Blue: Energy Loss', color: '#2b6cb0', fill: 'rgba(43, 108, 176, 0.38)' },
  { id: 'haz_teal', kind: 'hazard', hazardId: 'haz_teal', name: 'Teal: Moisture & Damp', color: '#2c7a7b', fill: 'rgba(44, 122, 123, 0.38)' },
  { id: 'haz_orange', kind: 'hazard', hazardId: 'haz_orange', name: 'Orange: Overheating', color: '#dd6b20', fill: 'rgba(221, 107, 32, 0.38)' },
  { id: 'haz_purple', kind: 'hazard', hazardId: 'haz_purple', name: 'Purple: Air Pollution', color: '#6b46c1', fill: 'rgba(107, 70, 193, 0.38)' },
  { id: 'haz_clear', kind: 'hazard', hazardId: null, name: 'Clear Cell Hazard', color: '#334155', fill: 'transparent' },
  { id: 'room_label', kind: 'room_label', name: 'Room Label Stamp', color: '#f5f0e1', badge: 'Aa' },
];

export const CARD_ART_ASSETS = [
  { id: 'radiator_window', name: 'Radiator & Window (WA0018)', src: 'assets/card-art/radiator_window.svg' },
  { id: 'heat_pump', name: 'Air Source Heat Pump', src: 'assets/card-art/heat_pump.svg' },
  { id: 'solar_panels', name: 'Solar PV Panels', src: 'assets/card-art/solar_panels.svg' },
  { id: 'thermal_curtains', name: 'Thermal Curtains', src: 'assets/card-art/thermal_curtains.svg' },
  { id: 'storm_rain', name: 'Driving Atlantic Rain', src: 'assets/card-art/storm_rain.svg' },
  { id: 'grant_building', name: 'Warm Homes Grant', src: 'assets/card-art/grant_building.svg' },
];

const imageCache = new Map();

function ensurePreloadPool() {
  if (typeof document === 'undefined') return null;
  let pool = document.getElementById('v1-preload-pool');
  if (!pool && document.body) {
    pool = document.createElement('div');
    pool.id = 'v1-preload-pool';
    pool.setAttribute('aria-hidden', 'true');
    pool.style.cssText = 'position:fixed;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;left:-9999px;top:-9999px;';
    document.body.appendChild(pool);
  }
  return pool;
}

export function preloadAssets(onLoad) {
  const pool = ensurePreloadPool();
  [...SCENE_ASSETS, ...CARD_ART_ASSETS].forEach((asset) => {
    if (imageCache.has(asset.src)) {
      const existing = imageCache.get(asset.src);
      if (existing.complete && onLoad) onLoad();
      return;
    }
    const img = new Image();
    img.decoding = 'sync';
    img.onload = () => {
      if (onLoad) onLoad();
    };
    img.src = asset.src;
    if (pool) pool.appendChild(img);
    imageCache.set(asset.src, img);
  });
}

export function getAssetImage(src) {
  return imageCache.get(src) || null;
}

export function getSceneAssetById(id) {
  return SCENE_ASSETS.find((a) => a.id === id) || null;
}

export function getWallMaterial(type) {
  return WALL_MATERIALS.find((w) => w.id === type) || WALL_MATERIALS[0];
}
