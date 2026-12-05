export const SCENE_ASSETS = [
  { id: 'sofa', name: 'Victorian Sofa', category: 'furniture', src: 'assets/furniture/sofa.svg', w: 1.85, h: 0.9, snap: 'wall', rotStep: 45 },
  { id: 'armchair', name: 'Tufted Armchair', category: 'furniture', src: 'assets/furniture/armchair.svg', w: 0.9, h: 0.9, snap: 'subtile', rotStep: 45 },
  { id: 'dining_set', name: 'Dining Set', category: 'furniture', src: 'assets/furniture/dining_set.svg', w: 1.5, h: 1.15, snap: 'subtile', rotStep: 45 },
  { id: 'coffee_table', name: 'Coffee Table', category: 'furniture', src: 'assets/furniture/coffee_table.svg', w: 1.05, h: 0.65, snap: 'subtile', rotStep: 45 },
  { id: 'rug', name: 'Art Deco Rug', category: 'furniture', src: 'assets/furniture/rug.svg', w: 2.3, h: 1.6, snap: 'subtile', rotStep: 45 },
  { id: 'fireplace', name: 'Fireplace', category: 'furniture', src: 'assets/furniture/fireplace.svg', w: 1.15, h: 0.62, snap: 'wall', rotStep: 90 },
  { id: 'bed', name: 'Double Bed', category: 'furniture', src: 'assets/furniture/bed.svg', w: 1.25, h: 0.95, snap: 'wall', rotStep: 90 },
  { id: 'kitchen_counter', name: 'Kitchen Counter', category: 'appliances', src: 'assets/appliances/kitchen_counter.svg', w: 1.4, h: 0.6, snap: 'wall', rotStep: 90 },
  { id: 'boiler', name: 'Gas Boiler', category: 'appliances', src: 'assets/appliances/boiler.svg', w: 0.6, h: 0.6, snap: 'wall', rotStep: 90 },
  { id: 'stove', name: 'Cooking Stove', category: 'appliances', src: 'assets/appliances/stove.svg', w: 0.7, h: 0.6, snap: 'wall', rotStep: 90 },
  { id: 'stairs', name: 'Staircase', category: 'architecture', src: 'assets/architecture/stairs.svg', w: 1.25, h: 0.75, snap: 'subtile', rotStep: 90 },
  { id: 'tree', name: 'Garden Tree', category: 'vegetation', src: 'assets/vegetation/tree.svg', w: 1.05, h: 1.05, snap: 'free', rotStep: 45 },
  { id: 'hedge', name: 'Leafy Hedge', category: 'vegetation', src: 'assets/vegetation/hedge.svg', w: 1.25, h: 0.52, snap: 'free', rotStep: 45 },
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

export function preloadAssets(onLoad) {
  [...SCENE_ASSETS, ...CARD_ART_ASSETS].forEach((asset) => {
    if (imageCache.has(asset.src)) return;
    const img = new Image();
    img.onload = () => {
      if (onLoad) onLoad();
    };
    img.src = asset.src;
    imageCache.set(asset.src, img);
  });
}

export function getAssetImage(src) {
  return imageCache.get(src) || null;
}
