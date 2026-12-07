import { drawFormattedText, drawBadgeText, DEFAULT_CARD_STYLES } from './typography.js';
import { resolveCardDisplayContent, resolveRegionBoundText } from './cardContent.js';
import { V1_ASSET_REGISTRY, V1_TEMPLATE_MANIFESTS } from './v1ManifestData.js';

const V1_BASE = 'assets/retrofit-artwork/v1';
const FAMILIES = ['remedy', 'opportunity', 'challenge', 'weather', 'surge'];

let registry = V1_ASSET_REGISTRY;
const manifests = new Map(Object.entries(V1_TEMPLATE_MANIFESTS));
const imageCache = new Map();

function getPreloadContainer() {
  let el = document.getElementById('v1-preload-pool');
  if (!el && document.body) {
    el = document.createElement('div');
    el.id = 'v1-preload-pool';
    el.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;opacity:0;';
    document.body.appendChild(el);
  }
  return el;
}

export function loadCachedImage(src, onLoad) {
  if (!src) return null;
  if (imageCache.has(src)) {
    const existing = imageCache.get(src);
    return existing.complete && (existing.naturalWidth > 0 || existing.width > 0) ? existing : null;
  }
  const img = new Image();
  img.onload = () => {
    if (onLoad) onLoad();
  };
  img.onerror = () => {
    console.warn(`Failed to load artwork asset: ${src}`);
  };
  img.src = src;
  // Attach to hidden DOM pool before window.onload so browser load event waits for SVG/PNG assets
  const pool = getPreloadContainer();
  if (pool && document.readyState !== 'complete') {
    pool.appendChild(img);
  }
  imageCache.set(src, img);
  return img.complete && (img.naturalWidth > 0 || img.width > 0) ? img : null;
}

export function initV1ArtworkSystem(onAssetLoaded) {
  for (const [fam, m] of manifests.entries()) {
    const base = `${V1_BASE}/templates/${fam}`;
    for (const layer of m.layers || []) {
      if (layer.src) loadCachedImage(`${base}/${layer.src}`, onAssetLoaded);
    }
    if (m.illustration?.defaultAsset) {
      loadCachedImage(`${base}/${m.illustration.defaultAsset}`, onAssetLoaded);
    }
  }
  // Preload category & hazard medallions used by subdeck presets
  const presetMedallions = [
    'shared/raster/challenge/medallion-cold.png',
    'shared/raster/challenge/medallion-wind.png',
    'shared/raster/challenge/medallion-moisture.png',
    'shared/raster/challenge/medallion-heat.png',
    'shared/raster/challenge/medallion-cracked-wall.png',
    'shared/raster/opportunity/medallion-coins.png',
    'shared/raster/opportunity/medallion-grant.png',
    'shared/raster/opportunity/medallion-house.png',
  ];
  presetMedallions.forEach((p) => loadCachedImage(`${V1_BASE}/${p}`, onAssetLoaded));

  if (onAssetLoaded) onAssetLoaded();
  return { registry, manifests };
}

export function getV1Registry() {
  return registry;
}

export function getV1Manifest(family) {
  return manifests.get(family) || null;
}

export function getAllFactoryManifestsMap() {
  return manifests;
}

function drawFitImage(ctx, img, x, y, w, h, fit = 'template') {
  const iw = img.naturalWidth || img.width || w;
  const ih = img.naturalHeight || img.height || h;
  if (!iw || !ih || fit === 'template' || fit === 'stretch') {
    ctx.drawImage(img, x, y, w, h);
    return;
  }
  const imgRatio = iw / ih;
  const boxRatio = w / h;
  if (fit === 'contain') {
    let dw = w, dh = h;
    if (imgRatio > boxRatio) dh = w / imgRatio;
    else dw = h * imgRatio;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    return;
  }
  // 'cover'
  let sx = 0, sy = 0, sw = iw, sh = ih;
  if (imgRatio > boxRatio) {
    sw = ih * boxRatio;
    sx = (iw - sw) / 2;
  } else {
    sh = iw / boxRatio;
    sy = (ih - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawTransformedLayerImage(ctx, img, rect, layer) {
  const { x, y, width, height } = rect;
  const rot = Number(layer.rotation) || 0;
  const mx = layer.mirrorX ? -1 : 1;
  const my = layer.mirrorY ? -1 : 1;
  const fit = layer.fit || 'template';

  ctx.save();
  if (fit === 'cover') {
    ctx.beginPath();
    ctx.rect(x, y, width, height);
    ctx.clip();
  }
  if (rot !== 0 || mx !== 1 || my !== 1) {
    ctx.translate(x + width / 2, y + height / 2);
    if (rot !== 0) ctx.rotate((rot * Math.PI) / 180);
    if (mx !== 1 || my !== 1) ctx.scale(mx, my);
    drawFitImage(ctx, img, -width / 2, -height / 2, width, height, fit);
  } else {
    drawFitImage(ctx, img, x, y, width, height, fit);
  }
  ctx.restore();
}

export function normalizeManifestStyle(region, regionKey = '', family = '') {
  if (!region) return { ...DEFAULT_CARD_STYLES.effect };
  const isEffect = regionKey === 'effect';
  const defaultFitMode = (regionKey === 'title' && family !== 'remedy')
    ? 'single-line-autofit'
    : (regionKey === 'number' ? 'single-line-autofit' : 'multiline-autofit');
  const defaultMinSize = regionKey === 'title' ? 24 : 20;
  return {
    font: (region.fontFamily || 'Libre Baskerville').split(',')[0].replace(/['"]/g, '').trim(),
    size: region.fontSize || 32,
    weight: String(region.weight || '700'),
    italic: Boolean(region.italic),
    underline: Boolean(region.underline),
    color: region.color || '#111827',
    align: region.align || 'center',
    vAlign: region.vAlign || 'middle',
    lineHeight: region.lineHeight || (isEffect ? 1.24 : 1.15),
    letterSpacing: region.letterSpacing || 0,
    fitMode: region.fitMode || defaultFitMode,
    minSize: region.minSize || defaultMinSize,
    padding: region.padding || 0,
    paddingX: region.paddingX ?? (isEffect ? 24 : (region.padding || 0)),
    paddingY: region.paddingY ?? (isEffect ? 8 : (region.padding || 0)),
    paragraphSpacing: region.paragraphSpacing || 0,
    richHierarchy: region.richHierarchy ?? isEffect,
    inlinePills: region.inlinePills ?? isEffect,
    textTransform: region.textTransform || ((regionKey === 'title' && family !== 'remedy') ? 'uppercase' : 'none'),
  };
}

/**
 * Canonical Three-Tier Spec Renderer:
 * Renders a resolved card specification (Card -> Deck -> Master Template)
 * identically across editor previews, thumbnails, print sheets, and PNG exports.
 */
export function renderResolvedCardSpec(ctx, spec, targetX, targetY, targetW, targetH, options = {}) {
  if (!spec || !spec.master) return { rendered: false, overflow: false, overflowRegions: [] };

  const {
    customImgObj = null,
    onAssetLoaded = null,
    resolveAssetUrl = null,
    showRegionHandles = false,
    selectedRegionId = null,
  } = options;

  const { card, master, theme, designUnits, palette, aperture, slotReplacements, layers, regions, illustrationSrc } = spec;
  const dw = designUnits.width;
  const dh = designUnits.height;
  const family = master.family || 'custom';
  const treatment = theme?.cardTreatment || {};

  ctx.save();
  ctx.translate(targetX, targetY);
  ctx.scale(targetW / dw, targetH / dh);

  // Base fallback fill (useful for custom blank templates or while layers load)
  ctx.fillStyle = palette?.background || palette?.navy || '#091c2a';
  ctx.fillRect(0, 0, dw, dh);

  // Determine suppressed layers from sharedAssetSlots
  const suppressedIds = new Set();
  (master.sharedAssetSlots || []).forEach((slot) => {
    const sel = slotReplacements?.[slot.id];
    if (sel && sel !== 'original-layers') {
      (slot.replacesLayerIds || []).forEach((id) => suppressedIds.add(id));
    }
  });

  const hasChoices = Boolean(card?.choiceA || card?.choiceB);
  const resolvedDisplay = resolveCardDisplayContent(card);
  let anyOverflow = false;
  const overflowRegions = [];

  const hasEffectHeadingText = Boolean(
    regions?.effectHeading &&
    regions.effectHeading.enabled !== false &&
    resolveRegionBoundText('effectHeading', regions.effectHeading.binding, card, resolvedDisplay)
  );

  const getEffectiveRegionBox = (key, reg) => {
    if (family === 'opportunity' && key === 'effect' && !hasEffectHeadingText && reg.inheritance === 'template') {
      return { x: reg.x, y: 786, w: reg.width, h: 198 };
    }
    return { x: reg.x, y: reg.y, w: reg.width, h: reg.height };
  };

  const drawEditableRegions = () => {
    Object.entries(regions || {}).forEach(([key, reg]) => {
      if (reg.enabled === false) return;
      if (family === 'challenge' && !hasChoices && (key.startsWith('choice') || key === 'effectHeading')) return;

      const textVal = resolveRegionBoundText(key, reg.binding, card, resolvedDisplay);
      if (!textVal) return;

      const baseStyle = normalizeManifestStyle(reg.baseDef, key, family);
      const hasExplicitWeight = Boolean(
        reg.themeStyle?.weight !== undefined ||
        reg.deckStyle?.weight !== undefined ||
        reg.cardStyle?.weight !== undefined
      );
      const resolvedStyle = {
        ...baseStyle,
        ...(reg.themeStyle || {}),
        ...(reg.deckStyle || {}),
        ...(reg.cardStyle || {}),
        _explicitWeight: hasExplicitWeight,
        symbolVariant: theme?.symbolVariant || 'tile',
        dividerColor: treatment.dividerColor || null,
        padding: reg.padding ?? baseStyle.padding ?? 0,
        paragraphSpacing: reg.paragraphSpacing ?? baseStyle.paragraphSpacing ?? 0,
      };
      if (reg.padding !== undefined && reg.padding > 0) {
        resolvedStyle.paddingX = reg.padding;
        resolvedStyle.paddingY = reg.padding;
      }
      const box = getEffectiveRegionBox(key, reg);
      if (key === 'effect' && treatment.infoPanelTint) {
        ctx.save();
        ctx.fillStyle = treatment.infoPanelTint;
        ctx.fillRect(box.x, box.y, box.w, box.h);
        ctx.restore();
      }
      const res = key === 'number' && (reg.binding === 'auto' || !reg.binding)
        ? drawBadgeText(ctx, textVal, box, resolvedStyle)
        : drawFormattedText(ctx, textVal, box, resolvedStyle, {
            resolveAssetPath: resolveAssetUrl,
            onAssetLoad: onAssetLoaded,
          });
      if (res.overflow) {
        anyOverflow = true;
        overflowRegions.push(key);
      }
    });
  };

  let textLayerRendered = false;

  for (const layer of layers || []) {
    if (layer.enabled === false) continue;
    if (layer.enabledWhen === 'rulesLayout == choices' && !hasChoices) continue;

    if (suppressedIds.has(layer.id)) {
      (master.sharedAssetSlots || []).forEach((slot) => {
        if (slot.insertAtLayerId === layer.id && slotReplacements?.[slot.id] && slotReplacements[slot.id] !== 'original-layers') {
          const assetId = slotReplacements[slot.id];
          const url = resolveAssetUrl
            ? resolveAssetUrl(assetId, registry)
            : (() => {
                const a = registry?.assets?.find((x) => x.id === assetId);
                return a ? `${V1_BASE}/${a.path}` : null;
              })();
          const img = loadCachedImage(url, onAssetLoaded);
          const r = slot.placementRect;
          if (img && r) drawFitImage(ctx, img, r.x, r.y, r.width, r.height, slot.fit || 'contain');
        }
      });
      continue;
    }

    if (layer.kind === 'svg' || layer.kind === 'png' || layer.kind === 'customLayer') {
      const img = loadCachedImage(layer.resolvedSrc, onAssetLoaded);
      const r = layer.placementRect || { x: 0, y: 0, width: dw, height: dh };
      if (img) drawTransformedLayerImage(ctx, img, r, layer);
    } else if (layer.kind === 'artwork') {
      ctx.save();
      ctx.beginPath();
      ctx.rect(aperture.x, aperture.y, aperture.width, aperture.height);
      ctx.clip();
      const img = customImgObj || (illustrationSrc ? loadCachedImage(illustrationSrc, onAssetLoaded) : null);
      if (img && img.complete && (img.naturalWidth > 0 || img.width > 0)) {
        drawFitImage(ctx, img, aperture.x, aperture.y, aperture.width, aperture.height, aperture.fit || 'cover');
      } else {
        ctx.fillStyle = palette?.navy || '#091c2a';
        ctx.fillRect(aperture.x, aperture.y, aperture.width, aperture.height);
        ctx.fillStyle = 'rgba(244, 213, 140, 0.38)';
        ctx.font = '600 34px "Barlow Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('AWAITING ILLUSTRATION', aperture.x + aperture.width / 2, aperture.y + aperture.height / 2);
      }
      ctx.restore();
      if (treatment.illustrationBorder) {
        ctx.save();
        ctx.strokeStyle = treatment.illustrationBorder.color || '#d4af37';
        ctx.lineWidth = treatment.illustrationBorder.width || 4;
        ctx.strokeRect(aperture.x, aperture.y, aperture.width, aperture.height);
        ctx.restore();
      }
    } else if (layer.kind === 'editableText') {
      if (treatment.tintOverlay) {
        ctx.save();
        ctx.fillStyle = treatment.tintOverlay;
        ctx.fillRect(0, 0, dw, dh);
        ctx.restore();
      }
      drawEditableRegions();
      textLayerRendered = true;
    }
  }

  if (!textLayerRendered) {
    if (treatment.tintOverlay) {
      ctx.save();
      ctx.fillStyle = treatment.tintOverlay;
      ctx.fillRect(0, 0, dw, dh);
      ctx.restore();
    }
    drawEditableRegions();
  }

  if (treatment.borderAccent) {
    const ba = treatment.borderAccent;
    const ins = ba.inset || 22;
    ctx.save();
    ctx.strokeStyle = ba.color || '#d4af37';
    ctx.lineWidth = ba.width || 3;
    ctx.strokeRect(ins, ins, dw - ins * 2, dh - ins * 2);
    if (ba.doubleRule) {
      ctx.lineWidth = Math.max(1.5, (ba.width || 3) * 0.45);
      ctx.strokeRect(ins + 10, ins + 10, dw - (ins + 10) * 2, dh - (ins + 10) * 2);
    }
    if (ba.technicalTicks) {
      const tick = 26;
      ctx.lineWidth = (ba.width || 3) * 1.4;
      [[ins, ins, 1, 1], [dw - ins, ins, -1, 1], [dw - ins, dh - ins, -1, -1], [ins, dh - ins, 1, -1]].forEach(([cx, cy, sx, sy]) => {
        ctx.beginPath();
        ctx.moveTo(cx, cy + sy * tick);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx + sx * tick, cy);
        ctx.stroke();
      });
    }
    ctx.restore();
  }

  // Optional editor-only Visual Region Handles (NEVER active on thumbnails, sheets, or exports)
  if (showRegionHandles) {
    Object.entries(regions || {}).forEach(([key, reg]) => {
      if (reg.enabled === false) return;
      if (family === 'challenge' && !hasChoices && (key.startsWith('choice') || key === 'effectHeading')) return;
      const isSel = key === selectedRegionId;
      ctx.save();
      ctx.strokeStyle = isSel ? '#00e5ff' : 'rgba(240, 215, 122, 0.72)';
      ctx.lineWidth = isSel ? 4 : 2;
      ctx.setLineDash(isSel ? [] : [10, 6]);
      ctx.strokeRect(reg.x, reg.y, reg.width, reg.height);

      // Label tag
      ctx.setLineDash([]);
      ctx.fillStyle = isSel ? '#00e5ff' : 'rgba(13, 31, 48, 0.88)';
      const tagText = `${reg.label || key} [${reg.binding || 'auto'}]`;
      ctx.font = '700 22px "Barlow Condensed", sans-serif';
      const tw = ctx.measureText(tagText).width + 16;
      ctx.fillRect(reg.x, Math.max(0, reg.y - 28), tw, 28);
      ctx.fillStyle = isSel ? '#081019' : '#f0d77a';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(tagText, reg.x + 8, Math.max(14, reg.y - 14));

      // Resize handles when selected
      if (isSel) {
        const hs = 18;
        ctx.fillStyle = '#00e5ff';
        ctx.strokeStyle = '#081019';
        ctx.lineWidth = 2;
        const handles = [
          [reg.x - hs / 2, reg.y - hs / 2],
          [reg.x + reg.width - hs / 2, reg.y - hs / 2],
          [reg.x - hs / 2, reg.y + reg.height - hs / 2],
          [reg.x + reg.width - hs / 2, reg.y + reg.height - hs / 2],
        ];
        handles.forEach(([hx, hy]) => {
          ctx.fillRect(hx, hy, hs, hs);
          ctx.strokeRect(hx, hy, hs, hs);
        });
      }
      ctx.restore();
    });
  }

  ctx.restore();
  return { rendered: true, overflow: anyOverflow, overflowRegions };
}

// Legacy direct card render wrapper (used for standalone master demo cards or direct calls)
export function renderV1Card(ctx, card, targetX, targetY, targetW, targetH, customImgObj, onAssetLoaded) {
  const family = card.template || 'opportunity';
  const m = manifests.get(family);
  if (!m) return { rendered: false, overflow: false };

  const base = `${V1_BASE}/templates/${family}`;
  const layers = (m.layers || []).map((l) => ({
    ...l,
    enabled: true,
    resolvedSrc: l.src ? `${base}/${l.src}` : null,
    placementRect: l.placementRect || { x: 0, y: 0, width: m.designUnits.width, height: m.designUnits.height },
  }));
  const regions = {};
  Object.entries(m.textRegions || {}).forEach(([k, r]) => {
    regions[k] = {
      id: k,
      label: k,
      enabled: true,
      binding: 'auto',
      x: r.x,
      y: r.y,
      width: r.width,
      height: r.height,
      baseDef: r,
      deckStyle: {},
      cardStyle: card.styles?.[k] || {},
    };
  });
  const artSrc = card.artDataUrl
    ? (card.artDataUrl.startsWith('assets/') || card.artDataUrl.startsWith('data:') ? card.artDataUrl : `${base}/${card.artDataUrl}`)
    : null;

  return renderResolvedCardSpec(
    ctx,
    {
      card,
      deck: null,
      master: { ...m, basePath: base },
      designUnits: m.designUnits,
      palette: m.palette,
      aperture: m.illustration.aperture,
      prePrompt: m.illustration?.generation?.prePrompt || '',
      slotReplacements: card.slotReplacements || {},
      variantSelections: {},
      layers,
      regions,
      illustrationSrc: artSrc,
    },
    targetX,
    targetY,
    targetW,
    targetH,
    { customImgObj, onAssetLoaded }
  );
}
