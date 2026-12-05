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

export function normalizeManifestStyle(region) {
  if (!region) return { ...DEFAULT_CARD_STYLES.effect };
  return {
    font: (region.fontFamily || 'Libre Baskerville').split(',')[0].replace(/['"]/g, '').trim(),
    size: region.fontSize || 32,
    weight: String(region.weight || '700'),
    italic: Boolean(region.italic),
    underline: Boolean(region.underline),
    color: region.color || '#111827',
    align: region.align || 'center',
    vAlign: region.vAlign || 'top',
    lineHeight: region.lineHeight || 1.2,
    letterSpacing: region.letterSpacing || 0,
  };
}

export function renderV1Card(ctx, card, targetX, targetY, targetW, targetH, customImgObj, onAssetLoaded) {
  const family = card.template || 'opportunity';
  const m = manifests.get(family);
  if (!m) return { rendered: false, overflow: false };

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

  const userStyles = card.styles || {};
  let anyOverflow = false;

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
      const regions = m.textRegions || {};
      const hasChoices = Boolean(card.choiceA || card.choiceB);
      Object.entries(regions).forEach(([key, reg]) => {
        if (family === 'challenge' && !hasChoices && (key.startsWith('choice'))) return;
        let textVal = '';
        if (key === 'title') textVal = (card.title || '').toUpperCase();
        else if (key === 'cost') textVal = card.cost || '';
        else if (key === 'number') textVal = card.number || '';
        else if (key === 'effectHeading') textVal = card.effectHeading || (family === 'opportunity' ? 'PLAY FOR 0 AP:' : '');
        else if (key === 'effect') textVal = card.effect || '';
        else if (key === 'choiceLabelA') textVal = card.choiceLabelA || 'A';
        else if (key === 'choiceLabelB') textVal = card.choiceLabelB || 'B';
        else if (key === 'choiceA') textVal = card.choiceA || '';
        else if (key === 'choiceB') textVal = card.choiceB || '';

        if (!textVal) return;
        const baseStyle = normalizeManifestStyle(reg);
        const override = userStyles[key] || {};
        const resolvedStyle = { ...baseStyle, ...override };
        const res = drawFormattedText(ctx, textVal, { x: reg.x, y: reg.y, w: reg.width, h: reg.height }, resolvedStyle);
        if (res.overflow) anyOverflow = true;
      });
    }
  }

  ctx.restore();
  return { rendered: true, overflow: anyOverflow };
}
