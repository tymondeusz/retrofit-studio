import { drawFormattedText, DEFAULT_CARD_STYLES } from './typography.js';

const V1_BASE = 'assets/retrofit-artwork/v1';
const FAMILIES = ['remedy', 'opportunity', 'challenge', 'weather', 'surge'];

let registry = null;
const manifests = new Map();
const imageCache = new Map();

export async function initV1ArtworkSystem(onAssetLoaded) {
  const regRes = await fetch(`${V1_BASE}/asset-registry.json`);
  registry = await regRes.json();

  await Promise.all(
    FAMILIES.map(async (fam) => {
      const res = await fetch(`${V1_BASE}/templates/${fam}/template.json`);
      const data = await res.json();
      manifests.set(fam, data);
    })
  );

  // Preload default template layers
  for (const [fam, m] of manifests.entries()) {
    const base = `${V1_BASE}/templates/${fam}`;
    for (const layer of m.layers || []) {
      if (layer.src) loadCachedImage(`${base}/${layer.src}`, onAssetLoaded);
    }
    if (m.illustration?.defaultAsset) {
      loadCachedImage(`${base}/${m.illustration.defaultAsset}`, onAssetLoaded);
    }
  }
}

export function getV1Registry() {
  return registry;
}

export function getV1Manifest(family) {
  return manifests.get(family) || null;
}

export function loadCachedImage(src, onLoad) {
  if (!src) return null;
  if (imageCache.has(src)) {
    const existing = imageCache.get(src);
    return existing.complete && existing.naturalWidth > 0 ? existing : null;
  }
  const img = new Image();
  img.onload = () => {
    if (onLoad) onLoad();
  };
  img.src = src;
  imageCache.set(src, img);
  return null;
}

function drawCover(ctx, img, x, y, w, h) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0, sy = 0, sw = img.width, sh = img.height;
  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

export function renderV1Card(ctx, card, targetX, targetY, targetW, targetH, customImgObj, onAssetLoaded) {
  const family = card.template || 'opportunity';
  const m = manifests.get(family);
  if (!m) return false;

  const dw = m.designUnits.width;
  const dh = m.designUnits.height;
  const base = `${V1_BASE}/templates/${family}`;

  ctx.save();
  ctx.translate(targetX, targetY);
  ctx.scale(targetW / dw, targetH / dh);

  // Determine suppressed layers from sharedAssetSlots
  const suppressedIds = new Set();
  const slotReplacements = card.slotReplacements || {};
  (m.sharedAssetSlots || []).forEach((slot) => {
    const sel = slotReplacements[slot.id];
    if (sel && sel !== 'original-layers') {
      (slot.replacesLayerIds || []).forEach((id) => suppressedIds.add(id));
    }
  });

  const st = card.styles || DEFAULT_CARD_STYLES;
  const scaleFactor = dw / (family === 'remedy' ? 400 : 600);

  for (const layer of m.layers || []) {
    if (suppressedIds.has(layer.id)) {
      // Check if a slot inserts at this layer
      (m.sharedAssetSlots || []).forEach((slot) => {
        if (slot.insertAtLayerId === layer.id && slotReplacements[slot.id] && slotReplacements[slot.id] !== 'original-layers') {
          const assetId = slotReplacements[slot.id];
          const asset = registry?.assets?.find((a) => a.id === assetId);
          if (asset) {
            const img = loadCachedImage(`${V1_BASE}/${asset.path}`, onAssetLoaded);
            const r = slot.placementRect;
            if (img && r) ctx.drawImage(img, r.x, r.y, r.width, r.height);
          }
        }
      });
      continue;
    }

    if (layer.kind === 'svg' || layer.kind === 'png') {
      const img = loadCachedImage(`${base}/${layer.src}`, onAssetLoaded);
      const r = layer.placementRect || { x: 0, y: 0, width: dw, height: dh };
      if (img) ctx.drawImage(img, r.x, r.y, r.width, r.height);
    } else if (layer.kind === 'artwork') {
      const ap = m.illustration.aperture;
      ctx.save();
      ctx.beginPath();
      ctx.rect(ap.x, ap.y, ap.width, ap.height);
      ctx.clip();
      const artSrc = card.artDataUrl || null;
      const img = customImgObj || (artSrc ? loadCachedImage(artSrc.startsWith('assets/') || artSrc.startsWith('data:') ? artSrc : `${base}/${artSrc}`, onAssetLoaded) : null);
      if (img && img.complete && img.naturalWidth > 0) {
        drawCover(ctx, img, ap.x, ap.y, ap.width, ap.height);
      } else {
        ctx.fillStyle = '#091c2a';
        ctx.fillRect(ap.x, ap.y, ap.width, ap.height);
        ctx.fillStyle = 'rgba(244, 213, 140, 0.35)';
        ctx.font = `600 ${Math.round(32)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('AWAITING ILLUSTRATION', ap.x + ap.width / 2, ap.y + ap.height / 2);
      }
      ctx.restore();
    } else if (layer.kind === 'editableText') {
      const r = layer.placementRect || layer.box;
      if (!r) continue;
      let textVal = '';
      let styleObj = st.effect;
      if (layer.id.includes('title')) {
        textVal = (card.title || '').toUpperCase();
        styleObj = { ...st.title, size: Math.round((st.title?.size || 22) * scaleFactor) };
      } else if (layer.id.includes('cost') || layer.id.includes('slider')) {
        textVal = card.cost || '';
        styleObj = { ...st.cost, size: Math.round((st.cost?.size || 16) * scaleFactor) };
      } else if (layer.id.includes('number') || layer.id.includes('badge')) {
        textVal = card.number || '';
        styleObj = { ...st.number, size: Math.round((st.number?.size || 20) * scaleFactor) };
      } else {
        textVal = card.effect || '';
        styleObj = { ...st.effect, size: Math.round((st.effect?.size || 17) * scaleFactor) };
      }
      if (textVal) {
        drawFormattedText(ctx, textVal, { x: r.x, y: r.y, w: r.width, h: r.height }, styleObj);
      }
    }
  }

  ctx.restore();
  return true;
}
