export const SCENE_ASSETS = [
  { id: 'sofa', name: 'Victorian Sofa', category: 'furniture', src: 'assets/furniture/sofa.svg', w: 1.85, h: 0.9 },
  { id: 'armchair', name: 'Tufted Armchair', category: 'furniture', src: 'assets/furniture/armchair.svg', w: 0.9, h: 0.9 },
  { id: 'dining_set', name: 'Dining Set', category: 'furniture', src: 'assets/furniture/dining_set.svg', w: 1.5, h: 1.15 },
  { id: 'coffee_table', name: 'Coffee Table', category: 'furniture', src: 'assets/furniture/coffee_table.svg', w: 1.05, h: 0.65 },
  { id: 'rug', name: 'Art Deco Rug', category: 'furniture', src: 'assets/furniture/rug.svg', w: 2.3, h: 1.6 },
  { id: 'fireplace', name: 'Fireplace', category: 'furniture', src: 'assets/furniture/fireplace.svg', w: 1.15, h: 0.62 },
  { id: 'tree', name: 'Garden Tree', category: 'vegetation', src: 'assets/vegetation/tree.svg', w: 1.05, h: 1.05 },
  { id: 'hedge', name: 'Leafy Hedge', category: 'vegetation', src: 'assets/vegetation/hedge.svg', w: 1.25, h: 0.52 },
];

export const CARD_ART_ASSETS = [
  { id: 'radiator_window', name: 'Radiator & Window (WA0018)', src: 'assets/card-art/radiator_window.svg' },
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
