import { BUILTIN_CARDS } from './cardPresets.js';
import { exportSymbolDefinitions, importSymbolDefinitions, resetSymbolDefinitionsToFactory } from './symbols.js';

const STORAGE_KEY = 'retrofitStudio.phase2.v2';
const V1_BASE = 'assets/retrofit-artwork/v1';

// Deterministic fast hash for asset deduplication
function hashString(str) {
  let h1 = 0xdeadbeef ^ str.length;
  let h2 = 0x41c6ce57 ^ str.length;
  for (let i = 0, ch; i < str.length; i++) {
    ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

/**
 * Validates and sanitises an SVG string.
 * Rejects executable scripts, event handlers, foreignObject, and external URLs.
 */
export function sanitizeSvgMarkup(svgText, fallbackWidth = 1440, fallbackHeight = 1080) {
  if (typeof svgText !== 'string' || !svgText.includes('<svg')) {
    throw new Error('Invalid SVG: missing <svg> root element.');
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgText, 'image/svg+xml');
  if (doc.querySelector('parsererror')) {
    throw new Error('Invalid SVG: XML parser error.');
  }
  const root = doc.documentElement;
  if (!root || root.tagName.toLowerCase() !== 'svg') {
    throw new Error('Invalid SVG: root element is not <svg>.');
  }

  const forbiddenTags = ['script', 'foreignobject', 'iframe', 'object', 'embed'];
  for (const tag of forbiddenTags) {
    if (root.querySelector(tag)) {
      throw new Error(`Unsafe SVG rejected: <${tag}> elements are not permitted.`);
    }
  }

  const allElements = [root, ...Array.from(root.querySelectorAll('*'))];
  for (const el of allElements) {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim();
      if (name.startsWith('on')) {
        throw new Error(`Unsafe SVG rejected: event attribute "${attr.name}" is not permitted.`);
      }
      if (name === 'href' || name === 'xlink:href' || name === 'src') {
        if (/^javascript:/i.test(val) || /^https?:/i.test(val) || /^\/\//.test(val)) {
          throw new Error(`Unsafe SVG rejected: external or executable reference "${val}".`);
        }
      }
      if (name === 'style' && (/javascript:/i.test(val) || /url\(\s*['"]?https?:/i.test(val))) {
        throw new Error('Unsafe SVG rejected: external URL or script in style attribute.');
      }
    }
  }

  if (!root.getAttribute('xmlns')) {
    root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  }
  // Ensure explicit width/height so Firefox/Canvas drawImage always has intrinsic dimensions
  const vb = root.getAttribute('viewBox');
  if (!root.getAttribute('width') || !root.getAttribute('height')) {
    if (vb) {
      const parts = vb.trim().split(/[\s,]+/).map(Number);
      if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
        if (!root.getAttribute('width')) root.setAttribute('width', String(parts[2]));
        if (!root.getAttribute('height')) root.setAttribute('height', String(parts[3]));
      }
    }
    if (!root.getAttribute('width')) root.setAttribute('width', String(fallbackWidth));
    if (!root.getAttribute('height')) root.setAttribute('height', String(fallbackHeight));
  }

  const serializer = new XMLSerializer();
  return {
    sanitizedSvg: serializer.serializeToString(root),
    width: parseFloat(root.getAttribute('width')) || fallbackWidth,
    height: parseFloat(root.getAttribute('height')) || fallbackHeight,
  };
}

function createEmptyPreset(slotReplacements = {}) {
  return {
    layerOverrides: {}, // { [layerId]: { enabled, assetId, customSrc, x, y, width, height, fit, rotation, mirrorX, mirrorY } }
    addedLayers: [],    // [{ id, label, kind, assetId, customSrc, placementRect, fit, rotation, mirrorX, mirrorY, enabled, insertBeforeText }]
    layerOrder: null,   // optional array of layer IDs
    slotReplacements: { ...slotReplacements },
    variantSelections: {},
    paletteOverrides: {},
    apertureOverride: null,
    prePromptOverride: null,
    cardBack: { bgColor: '#091c2a', assetId: null, customSrc: null },
    regionOverrides: {}, // { [regionKey]: { enabled, x, y, width, height, binding, label, padding, paragraphSpacing, style: {} } }
    customRegions: {},   // { [regionKey]: { x, y, width, height, binding, label, fontFamily, fontSize, weight, align, vAlign, color, fitMode, minSize } }
    deletedRegions: [],
  };
}

function buildInitialRetrofitDecksAndCards(sourceCards) {
  const decks = [
    // 8 Landscape Event Category Subdecks (96 cards total — category-matched medallions)
    { id: 'deck-evt-1', name: '1. Insulation & Thermal Envelope', group: 'Landscape Events', sourceCategory: 'Insulation & Thermal Envelope', sourceTable: 'events', masterTemplateId: 'challenge-red-deco-v1', archived: false, designPreset: createEmptyPreset({ hazardBadge: 'raster.challenge.medallion-cold' }) },
    { id: 'deck-evt-2', name: '2. Ventilation & Indoor Air Quality', group: 'Landscape Events', sourceCategory: 'Ventilation & Indoor Air Quality', sourceTable: 'events', masterTemplateId: 'challenge-red-deco-v1', archived: false, designPreset: createEmptyPreset({ hazardBadge: 'raster.challenge.medallion-wind' }) },
    { id: 'deck-evt-3', name: '3. Moisture, Damp & Drainage', group: 'Landscape Events', sourceCategory: 'Moisture, Damp & Drainage', sourceTable: 'events', masterTemplateId: 'challenge-red-deco-v1', archived: false, designPreset: createEmptyPreset({ hazardBadge: 'raster.challenge.medallion-moisture' }) },
    { id: 'deck-evt-4', name: '4. Overheating & Solar Gain', group: 'Landscape Events', sourceCategory: 'Overheating & Solar Gain', sourceTable: 'events', masterTemplateId: 'challenge-red-deco-v1', archived: false, designPreset: createEmptyPreset({ hazardBadge: 'raster.challenge.medallion-heat' }) },
    { id: 'deck-evt-5', name: '5. Heating & Renewable Systems', group: 'Landscape Events', sourceCategory: 'Heating & Renewable Systems', sourceTable: 'events', masterTemplateId: 'challenge-red-deco-v1', archived: false, designPreset: createEmptyPreset({ hazardBadge: 'raster.challenge.medallion-cracked-wall' }) },
    { id: 'deck-evt-6', name: '6. Energy Tariffs & Smart Controls', group: 'Landscape Events', sourceCategory: 'Energy Tariffs & Smart Controls', sourceTable: 'events', masterTemplateId: 'opportunity-green-deco-v1', archived: false, designPreset: createEmptyPreset({ categoryBadge: 'raster.opportunity.medallion-coins' }) },
    { id: 'deck-evt-7', name: '7. Grants, Loans & Household Budget', group: 'Landscape Events', sourceCategory: 'Grants, Loans & Household Budget', sourceTable: 'events', masterTemplateId: 'opportunity-green-deco-v1', archived: false, designPreset: createEmptyPreset({ categoryBadge: 'raster.opportunity.medallion-grant' }) },
    { id: 'deck-evt-8', name: '8. Community, Neighbours & Co-op Action', group: 'Landscape Events', sourceCategory: 'Community, Neighbours & Co-op Action', sourceTable: 'events', masterTemplateId: 'opportunity-green-deco-v1', archived: false, designPreset: createEmptyPreset({ categoryBadge: 'raster.opportunity.medallion-house' }) },

    // 3 Remedy Tier Subdecks (36 cards total — sharing remedy-tier1-deco-v1)
    { id: 'deck-rem-t1', name: 'Tier 1: General Hacks & Habits', group: 'Remedies', remedyTier: 1, sourceTable: 'remedies', masterTemplateId: 'remedy-tier1-deco-v1', archived: false, designPreset: createEmptyPreset() },
    { id: 'deck-rem-t2', name: 'Tier 2: Practical Room Remedies', group: 'Remedies', remedyTier: 2, sourceTable: 'remedies', masterTemplateId: 'remedy-tier1-deco-v1', archived: false, designPreset: createEmptyPreset() },
    { id: 'deck-rem-t3', name: 'Tier 3: Coordinated System Upgrades', group: 'Remedies', remedyTier: 3, sourceTable: 'remedies', masterTemplateId: 'remedy-tier1-deco-v1', archived: false, designPreset: createEmptyPreset() },

    // 4 Seasonal Weather Subdecks (20 cards total — sharing weather-seasonal-deco-v1)
    { id: 'deck-sea-winter', name: 'Winter Weather Deck', group: 'Seasonal Weather', season: 'Winter', sourceTable: 'seasons', masterTemplateId: 'weather-seasonal-deco-v1', archived: false, designPreset: createEmptyPreset() },
    { id: 'deck-sea-spring', name: 'Spring Weather Deck', group: 'Seasonal Weather', season: 'Spring', sourceTable: 'seasons', masterTemplateId: 'weather-seasonal-deco-v1', archived: false, designPreset: createEmptyPreset() },
    { id: 'deck-sea-summer', name: 'Summer Weather Deck', group: 'Seasonal Weather', season: 'Summer', sourceTable: 'seasons', masterTemplateId: 'weather-seasonal-deco-v1', archived: false, designPreset: createEmptyPreset() },
    { id: 'deck-sea-autumn', name: 'Autumn Weather Deck', group: 'Seasonal Weather', season: 'Autumn', sourceTable: 'seasons', masterTemplateId: 'weather-seasonal-deco-v1', archived: false, designPreset: createEmptyPreset() },

    // 1 Lightning Surge Deck (8 cards total)
    { id: 'deck-surge', name: 'Lightning Surges', group: 'Lightning Surges', sourceTable: 'surges', masterTemplateId: 'surge-deco-v1', archived: false, designPreset: createEmptyPreset() },
  ];

  const cards = sourceCards.filter(Boolean).map((raw) => {
    const s = raw.sourceData || {};
    let deckId = 'deck-evt-1';
    if (raw.sourceTable === 'events') {
      const catNum = String(s.Card_ID || '1.1').split('.')[0];
      deckId = `deck-evt-${catNum}`;
    } else if (raw.sourceTable === 'remedies') {
      const tierStr = String(s.Card_ID || 'T1.1');
      if (tierStr.startsWith('T2')) deckId = 'deck-rem-t2';
      else if (tierStr.startsWith('T3')) deckId = 'deck-rem-t3';
      else deckId = 'deck-rem-t1';
    } else if (raw.sourceTable === 'seasons') {
      const sea = (s.Season || 'Winter').toLowerCase();
      deckId = `deck-sea-${sea}`;
    } else if (raw.sourceTable === 'surges') {
      deckId = 'deck-surge';
    }

    return {
      id: raw.id,
      sourceId: s.Card_ID || raw.number || raw.id,
      deckId,
      displayNumber: raw.number || s.Card_ID || '',
      title: raw.title || s.Title || '',
      quantity: raw.quantity || 1,
      theme: raw.theme || 'blue',
      sourceTable: raw.sourceTable || null,
      sourceData: raw.sourceData ? { ...raw.sourceData } : null,
      fieldOverrides: {},
      customFields: {},
      artDataUrl: raw.artDataUrl || null,
      artAssetId: raw.artAssetId || null,
      artProvenance: raw.artProvenance || null,
      // Explicit card-level design overrides ONLY (empty by default so card inherits from Deck -> Master)
      overrides: {
        templateId: null,
        slotReplacements: raw.slotReplacements ? { ...raw.slotReplacements } : {},
        variantSelections: {},
        regionOverrides: {},
        styles: raw.styles ? JSON.parse(JSON.stringify(raw.styles)) : {},
      },
    };
  });

  return { decks, cards };
}

export function createDeckStore() {
  const masterTemplates = new Map(); // templateId -> manifest object
  const familyToTemplateId = new Map();
  const customAssets = new Map();    // assetId -> { id, label, format, mime, dataUrl, width, height, sha256 }

  const initial = buildInitialRetrofitDecksAndCards(BUILTIN_CARDS);
  let decks = initial.decks;
  let cards = initial.cards;

  function registerFactoryTemplates(manifestsByFamily) {
    for (const [fam, m] of manifestsByFamily.entries()) {
      const copy = JSON.parse(JSON.stringify(m));
      copy.isFactory = true;
      copy.basePath = `${V1_BASE}/templates/${fam}`;
      masterTemplates.set(copy.templateId, copy);
      familyToTemplateId.set(fam, copy.templateId);
    }
  }

  function getMasterTemplate(idOrFamily) {
    if (!idOrFamily) return null;
    if (masterTemplates.has(idOrFamily)) return masterTemplates.get(idOrFamily);
    const mapped = familyToTemplateId.get(idOrFamily);
    return mapped ? masterTemplates.get(mapped) || null : null;
  }

  function getAllMasterTemplates() {
    return Array.from(masterTemplates.values());
  }

  function duplicateMasterTemplate(sourceId, newName) {
    const src = getMasterTemplate(sourceId);
    if (!src) throw new Error(`Master template "${sourceId}" not found.`);
    const clone = JSON.parse(JSON.stringify(src));
    const slug = (newName || `${src.family}-custom`).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    clone.templateId = `custom.${slug}-${Date.now().toString(36).slice(-4)}`;
    clone.name = newName || `${src.templateId} (Copy)`;
    clone.isFactory = false;
    masterTemplates.set(clone.templateId, clone);
    saveState();
    return clone;
  }

  function createBlankMasterTemplate({ name = 'Blank Custom Template', width = 1440, height = 1080 } = {}) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const templateId = `custom.${slug}-${Date.now().toString(36).slice(-4)}`;
    const isPortrait = height > width;
    const tpl = {
      schemaVersion: 1,
      templateId,
      name,
      family: isPortrait ? 'remedy' : 'custom',
      version: '1.0.0',
      isFactory: false,
      basePath: '',
      designUnits: {
        width: Number(width) || 1440,
        height: Number(height) || 1080,
        aspectRatio: `${width}:${height}`,
      },
      palette: {
        background: '#0b1e30',
        antiqueGold: '#d4af37',
        ivory: '#f5f0e1',
        rulesInk: '#111827',
      },
      illustration: {
        defaultAsset: null,
        aperture: {
          x: Math.round(width * 0.07),
          y: Math.round(height * 0.18),
          width: Math.round(width * 0.86),
          height: Math.round(height * 0.48),
        },
        fit: 'cover',
        generation: {
          prePrompt: `Create a standalone illustration (${Math.round(width * 0.86)}x${Math.round(height * 0.48)}). Do not include frames, borders, badges or text.\n\nIllustration subject:\n`,
        },
      },
      layers: [
        { id: 'illustration', kind: 'artwork', placement: 'illustration.aperture' },
        { id: 'text', kind: 'editableText' },
      ],
      textRegions: {
        title: {
          x: Math.round(width * 0.08),
          y: Math.round(height * 0.05),
          width: Math.round(width * 0.84),
          height: Math.round(height * 0.1),
          fontFamily: 'Libre Baskerville',
          fontSize: Math.round(height * 0.052),
          weight: 700,
          align: 'center',
          vAlign: 'middle',
          lineHeight: 1.12,
          color: '#fae9c3',
        },
        effect: {
          x: Math.round(width * 0.08),
          y: Math.round(height * 0.7),
          width: Math.round(width * 0.84),
          height: Math.round(height * 0.22),
          fontFamily: 'Libre Baskerville',
          fontSize: Math.round(height * 0.036),
          weight: 400,
          align: 'center',
          vAlign: 'top',
          lineHeight: 1.16,
          color: '#fae9c3',
        },
      },
      sharedAssetSlots: [],
    };
    masterTemplates.set(templateId, tpl);
    saveState();
    return tpl;
  }

  async function registerCustomAssetFromFile(file) {
    if (!file) throw new Error('No file supplied.');
    const name = file.name || 'custom-asset';
    const lower = name.toLowerCase();
    const isSvg = file.type === 'image/svg+xml' || lower.endsWith('.svg');
    const isPng = file.type === 'image/png' || lower.endsWith('.png');
    const isWebp = file.type === 'image/webp' || lower.endsWith('.webp');
    const isJpg = file.type === 'image/jpeg' || lower.endsWith('.jpg') || lower.endsWith('.jpeg');

    if (!isSvg && !isPng && !isWebp && !isJpg) {
      throw new Error('Unsupported asset format. Use SVG, PNG, WebP or JPEG.');
    }

    if (isSvg) {
      const rawText = await file.text();
      const { sanitizedSvg, width, height } = sanitizeSvgMarkup(rawText);
      const hash = hashString(sanitizedSvg);
      const id = `custom.svg.${hash}`;
      if (customAssets.has(id)) return customAssets.get(id);
      const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sanitizedSvg)}`;
      const entry = { id, label: name, format: 'svg', mime: 'image/svg+xml', dataUrl, width, height, hash };
      customAssets.set(id, entry);
      saveState();
      return entry;
    }

    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Failed reading image file.'));
      reader.readAsDataURL(file);
    });

    const dims = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = () => reject(new Error('Invalid raster image file.'));
      img.src = dataUrl;
    });

    const hash = hashString(dataUrl);
    const ext = isWebp ? 'webp' : isPng ? 'png' : 'jpg';
    const id = `custom.${ext}.${hash}`;
    if (customAssets.has(id)) return customAssets.get(id);
    const entry = { id, label: name, format: ext, mime: file.type, dataUrl, width: dims.width, height: dims.height, hash };
    customAssets.set(id, entry);
    saveState();
    return entry;
  }

  function registerCustomSvgString(svgText, label = 'Custom SVG Frame') {
    const { sanitizedSvg, width, height } = sanitizeSvgMarkup(svgText);
    const hash = hashString(sanitizedSvg);
    const id = `custom.svg.${hash}`;
    if (customAssets.has(id)) return customAssets.get(id);
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sanitizedSvg)}`;
    const entry = { id, label, format: 'svg', mime: 'image/svg+xml', dataUrl, width, height, hash };
    customAssets.set(id, entry);
    saveState();
    return entry;
  }

  function getCustomAsset(assetId) {
    return customAssets.get(assetId) || null;
  }

  function getAllCustomAssets() {
    return Array.from(customAssets.values());
  }

  function resolveAssetUrl(assetId, v1Registry) {
    if (!assetId) return null;
    if (customAssets.has(assetId)) return customAssets.get(assetId).dataUrl;
    const regAsset = v1Registry?.assets?.find((a) => a.id === assetId);
    if (regAsset) return `${V1_BASE}/${regAsset.path}`;
    if (assetId.startsWith('assets/') || assetId.startsWith('data:')) return assetId;
    return null;
  }

  // === Deck CRUD ===
  function getDecks({ includeArchived = false } = {}) {
    return includeArchived ? [...decks] : decks.filter((d) => !d.archived);
  }

  function getDeckById(deckId) {
    return decks.find((d) => d.id === deckId) || null;
  }

  function createDeck({ name = 'New Custom Deck', group = 'Custom Decks', masterTemplateId = 'opportunity-green-deco-v1', sourceTable = 'custom' } = {}) {
    const id = `deck-custom-${Date.now().toString(36)}`;
    const deck = {
      id,
      name,
      group,
      sourceTable,
      masterTemplateId,
      archived: false,
      designPreset: createEmptyPreset(),
    };
    decks.push(deck);
    saveState();
    return deck;
  }

  function duplicateDeck(deckId, { includeCards = false } = {}) {
    const src = getDeckById(deckId);
    if (!src) return null;
    const copyId = `deck-copy-${Date.now().toString(36)}`;
    const copy = JSON.parse(JSON.stringify(src));
    copy.id = copyId;
    copy.name = `${src.name} (Copy)`;
    copy.archived = false;
    decks.push(copy);

    if (includeCards) {
      const srcCards = getCardsByDeck(deckId);
      srcCards.forEach((c, idx) => {
        const cCopy = JSON.parse(JSON.stringify(c));
        cCopy.id = `${copyId}-card-${idx + 1}`;
        cCopy.deckId = copyId;
        cards.push(cCopy);
      });
    }
    saveState();
    return copy;
  }

  function updateDeck(deckId, patch) {
    const idx = decks.findIndex((d) => d.id === deckId);
    if (idx < 0) return null;
    decks[idx] = { ...decks[idx], ...patch };
    saveState();
    return decks[idx];
  }

  function mutateDeckPreset(deckId, mutatorFn) {
    const deck = getDeckById(deckId);
    if (!deck) return null;
    if (!deck.designPreset) deck.designPreset = createEmptyPreset();
    mutatorFn(deck.designPreset, deck);
    saveState();
    return deck;
  }

  // === Card CRUD ===
  function getAllCards() {
    return cards;
  }

  function getCardsByDeck(deckId) {
    return cards.filter((c) => c.deckId === deckId);
  }

  function getCardById(cardId) {
    return cards.find((c) => c.id === cardId) || null;
  }

  function createCardInDeck(deckId, initialData = {}) {
    const deck = getDeckById(deckId) || decks[0];
    const id = initialData.id || `CARD-${Date.now().toString(36).toUpperCase()}`;
    const card = {
      id,
      sourceId: initialData.sourceId || id,
      deckId: deck.id,
      displayNumber: initialData.displayNumber ?? '',
      title: initialData.title || 'NEW CARD',
      quantity: initialData.quantity || 1,
      theme: initialData.theme || 'gold',
      sourceTable: deck.sourceTable || 'custom',
      sourceData: null,
      fieldOverrides: initialData.fieldOverrides || {},
      customFields: initialData.customFields || {
        Subtitle: '',
        CostText: '',
        RulesText: 'Enter gameplay instructions...',
      },
      artDataUrl: initialData.artDataUrl || null,
      artAssetId: initialData.artAssetId || null,
      artProvenance: 'user-created',
      overrides: {
        templateId: null,
        slotReplacements: {},
        variantSelections: {},
        regionOverrides: {},
        styles: {},
      },
    };
    cards.unshift(card);
    saveState();
    return card;
  }

  function updateCard(cardId, patch) {
    const idx = cards.findIndex((c) => c.id === cardId);
    if (idx < 0) return null;
    cards[idx] = { ...cards[idx], ...patch };
    saveState();
    return cards[idx];
  }

  function deleteUserCard(cardId) {
    const card = getCardById(cardId);
    if (!card) return false;
    if (card.sourceData) {
      throw new Error('Built-in reconciled source cards cannot be permanently deleted.');
    }
    cards = cards.filter((c) => c.id !== cardId);
    saveState();
    return true;
  }

  /**
   * Canonical Three-Tier Inheritance Resolver:
   * Card explicit override -> Deck designPreset -> Master template defaults
   */
  function resolveEffectiveCardSpec(cardOrId, v1Registry) {
    const card = typeof cardOrId === 'string' ? getCardById(cardOrId) : cardOrId;
    if (!card) return null;

    const deck = getDeckById(card.deckId) || null;
    const preset = deck?.designPreset || createEmptyPreset();
    const cardOv = card.overrides || {};

    // Support legacy card.template string if card isn't bound to a deck (e.g. Master Demo cards)
    const effectiveTemplateKey = cardOv.templateId || deck?.masterTemplateId || card.template || 'opportunity-green-deco-v1';
    const master = getMasterTemplate(effectiveTemplateKey);
    if (!master) return null;

    const dw = master.designUnits.width;
    const dh = master.designUnits.height;

    const palette = {
      ...(master.palette || {}),
      ...(preset.paletteOverrides || {}),
      ...(cardOv.paletteOverrides || {}),
    };

    const baseAperture = master.illustration?.aperture || { x: 0, y: 0, width: dw, height: dh };
    const aperture = {
      ...baseAperture,
      ...(preset.apertureOverride || {}),
      ...(cardOv.apertureOverride || {}),
      fit: cardOv.apertureOverride?.fit || preset.apertureOverride?.fit || master.illustration?.fit || 'cover',
    };

    const prePrompt = cardOv.prePrompt
      ?? preset.prePromptOverride
      ?? master.illustration?.generation?.prePrompt
      ?? '';

    // Merge slot replacements: Deck -> Card (also check legacy card.slotReplacements)
    const slotReplacements = {
      ...(preset.slotReplacements || {}),
      ...(card.slotReplacements || {}),
      ...(cardOv.slotReplacements || {}),
    };

    // Surge automatic hazard emblem from sourceData unless overridden
    const autoVariants = {};
    if (master.family === 'surge' && master.variants?.hazardEmblem) {
      const hCol = (card.fieldOverrides?.Hazard_Colour || card.sourceData?.Hazard_Colour || '').toLowerCase();
      if (hCol.includes('orange')) autoVariants.hazardEmblem = 'heat';
      else if (hCol.includes('teal')) autoVariants.hazardEmblem = 'moisture';
      else if (hCol.includes('purple')) autoVariants.hazardEmblem = 'air';
      else autoVariants.hazardEmblem = 'cold';
    }
    const variantSelections = {
      ...autoVariants,
      ...(preset.variantSelections || {}),
      ...(cardOv.variantSelections || {}),
    };

    // Build ordered layer stack
    let rawLayers = (master.layers || []).map((l) => ({ ...l, source: 'master' }));

    // Insert deck addedLayers before 'text' layer (or at end)
    if (Array.isArray(preset.addedLayers) && preset.addedLayers.length > 0) {
      const textIdx = rawLayers.findIndex((l) => l.kind === 'editableText');
      const insertAt = textIdx >= 0 ? textIdx : rawLayers.length;
      const extras = preset.addedLayers.map((al) => ({ ...al, source: 'deck' }));
      rawLayers.splice(insertAt, 0, ...extras);
    }

    if (Array.isArray(preset.layerOrder) && preset.layerOrder.length > 0) {
      const orderMap = new Map(preset.layerOrder.map((id, i) => [id, i]));
      rawLayers.sort((a, b) => {
        const ia = orderMap.has(a.id) ? orderMap.get(a.id) : 999;
        const ib = orderMap.has(b.id) ? orderMap.get(b.id) : 999;
        return ia - ib;
      });
    }

    const resolvedLayers = rawLayers.map((layer) => {
      const dOv = preset.layerOverrides?.[layer.id] || {};
      const cOv = cardOv.layerOverrides?.[layer.id] || {};
      const mergedRect = {
        ...(layer.placementRect || { x: 0, y: 0, width: dw, height: dh }),
        ...(dOv.placementRect || {}),
        ...(cOv.placementRect || {}),
      };
      if (dOv.x !== undefined) mergedRect.x = dOv.x;
      if (dOv.y !== undefined) mergedRect.y = dOv.y;
      if (dOv.width !== undefined) mergedRect.width = dOv.width;
      if (dOv.height !== undefined) mergedRect.height = dOv.height;
      if (cOv.x !== undefined) mergedRect.x = cOv.x;
      if (cOv.y !== undefined) mergedRect.y = cOv.y;
      if (cOv.width !== undefined) mergedRect.width = cOv.width;
      if (cOv.height !== undefined) mergedRect.height = cOv.height;

      // Resolve layer source URL (including variants like Surge hazardEmblem)
      let srcUrl = layer.src ? (master.basePath ? `${master.basePath}/${layer.src}` : layer.src) : null;
      if (master.variants) {
        Object.entries(master.variants).forEach(([vKey, vDef]) => {
          if (vDef.layerId === layer.id) {
            const chosen = variantSelections[vKey] || vDef.default;
            if (vDef.options?.[chosen]) {
              srcUrl = `${master.basePath}/${vDef.options[chosen]}`;
            }
          }
        });
      }

      const customSrc = cOv.customSrc || dOv.customSrc || layer.customSrc || null;
      const assetId = cOv.assetId || dOv.assetId || layer.assetId || null;
      if (customSrc) {
        srcUrl = customSrc;
      } else if ((cOv.assetId || dOv.assetId || layer.source === 'deck') && assetId) {
        const resolved = resolveAssetUrl(assetId, v1Registry);
        if (resolved) srcUrl = resolved;
      }

      const enabled = cOv.enabled !== undefined
        ? cOv.enabled
        : (dOv.enabled !== undefined ? dOv.enabled : (layer.enabled !== false));

      const inheritance = (Object.keys(cOv).length > 0)
        ? 'card'
        : ((Object.keys(dOv).length > 0 || layer.source === 'deck') ? 'deck' : 'template');

      return {
        ...layer,
        enabled,
        resolvedSrc: srcUrl,
        placementRect: mergedRect,
        fit: cOv.fit || dOv.fit || layer.fit || 'template',
        rotation: cOv.rotation ?? dOv.rotation ?? layer.rotation ?? 0,
        mirrorX: Boolean(cOv.mirrorX ?? dOv.mirrorX ?? layer.mirrorX),
        mirrorY: Boolean(cOv.mirrorY ?? dOv.mirrorY ?? layer.mirrorY),
        inheritance,
      };
    });

    // Build regions map: Master textRegions + Deck customRegions - Deck deletedRegions -> Deck regionOverrides -> Card overrides
    const deletedSet = new Set(preset.deletedRegions || []);
    const baseRegions = {
      ...(master.textRegions || {}),
      ...(preset.customRegions || {}),
    };

    const resolvedRegions = {};
    Object.entries(baseRegions).forEach(([rKey, rDef]) => {
      if (deletedSet.has(rKey)) return;
      const dReg = preset.regionOverrides?.[rKey] || {};
      const cReg = cardOv.regionOverrides?.[rKey] || {};
      const cStyleLegacy = cardOv.styles?.[rKey] || card.styles?.[rKey] || {};

      const hasCardOverride = Object.keys(cReg).length > 0 || Object.keys(cStyleLegacy).length > 0;
      const hasDeckOverride = Object.keys(dReg).length > 0 || Boolean(preset.customRegions?.[rKey]);

      resolvedRegions[rKey] = {
        id: rKey,
        label: cReg.label || dReg.label || rDef.label || rKey,
        enabled: cReg.enabled !== undefined ? cReg.enabled : (dReg.enabled !== undefined ? dReg.enabled : true),
        binding: cReg.binding || dReg.binding || rDef.binding || 'auto',
        x: cReg.x ?? dReg.x ?? rDef.x ?? 100,
        y: cReg.y ?? dReg.y ?? rDef.y ?? 100,
        width: cReg.width ?? dReg.width ?? rDef.width ?? 400,
        height: cReg.height ?? dReg.height ?? rDef.height ?? 120,
        baseDef: rDef,
        deckStyle: dReg.style || {},
        cardStyle: { ...(cReg.style || {}), ...cStyleLegacy },
        padding: cReg.padding ?? dReg.padding ?? rDef.padding ?? 0,
        paragraphSpacing: cReg.paragraphSpacing ?? dReg.paragraphSpacing ?? rDef.paragraphSpacing ?? 0,
        inheritance: hasCardOverride ? 'card' : (hasDeckOverride ? 'deck' : 'template'),
      };
    });

    // Resolve illustration URL
    let illustrationSrc = card.artDataUrl || null;
    if (!illustrationSrc && card.artAssetId) {
      illustrationSrc = resolveAssetUrl(card.artAssetId, v1Registry);
    }

    return {
      card,
      deck,
      master,
      designUnits: { width: dw, height: dh },
      palette,
      aperture,
      prePrompt,
      slotReplacements,
      variantSelections,
      layers: resolvedLayers,
      regions: resolvedRegions,
      illustrationSrc,
    };
  }

  // === Portable Deck & Design Preset Export / Import ===
  function exportDeckPackage(deckId) {
    const deck = getDeckById(deckId);
    if (!deck) throw new Error('Deck not found.');
    const deckCards = getCardsByDeck(deckId);
    const master = getMasterTemplate(deck.masterTemplateId);

    // Collect referenced custom assets
    const referencedAssets = {};
    const checkId = (aid) => {
      if (aid && customAssets.has(aid)) referencedAssets[aid] = customAssets.get(aid);
    };
    Object.values(deck.designPreset?.layerOverrides || {}).forEach((o) => checkId(o.assetId));
    (deck.designPreset?.addedLayers || []).forEach((l) => checkId(l.assetId));
    deckCards.forEach((c) => {
      checkId(c.artAssetId);
      Object.values(c.overrides?.layerOverrides || {}).forEach((o) => checkId(o.assetId));
    });

    return {
      packageType: 'retrofit-deck-package',
      schemaVersion: 2,
      exportedAt: new Date().toISOString(),
      deck,
      cards: deckCards,
      customTemplate: master && !master.isFactory ? master : null,
      customAssets: Object.values(referencedAssets),
      symbols: exportSymbolDefinitions().filter((s) => s.customSrc || (s.assetId !== s.factoryTileAssetId && (s.assetId || s.factoryTileAssetId))),
    };
  }

  function importDeckPackage(pkg, { conflictMode = 'duplicate' } = {}) {
    if (!pkg || pkg.packageType !== 'retrofit-deck-package' || !pkg.deck) {
      throw new Error('Invalid portable deck package.');
    }

    // 1. Reuse/register custom assets by ID/hash
    (pkg.customAssets || []).forEach((a) => {
      if (a && a.id && !customAssets.has(a.id)) {
        customAssets.set(a.id, a);
      }
    });

    // 2. Register custom template if bundled
    if (pkg.customTemplate && pkg.customTemplate.templateId) {
      if (!masterTemplates.has(pkg.customTemplate.templateId) || conflictMode === 'overwrite') {
        masterTemplates.set(pkg.customTemplate.templateId, pkg.customTemplate);
      }
    }

    // 3. Merge symbol customizations
    if (Array.isArray(pkg.symbols)) {
      importSymbolDefinitions(pkg.symbols);
    }

    // 4. Handle deck ID conflict
    const incomingDeck = JSON.parse(JSON.stringify(pkg.deck));
    const incomingCards = JSON.parse(JSON.stringify(pkg.cards || []));
    const existingDeckIdx = decks.findIndex((d) => d.id === incomingDeck.id);

    if (existingDeckIdx >= 0) {
      if (conflictMode === 'keep-existing') {
        return decks[existingDeckIdx];
      }
      if (conflictMode === 'overwrite') {
        decks[existingDeckIdx] = incomingDeck;
        const incomingIds = new Set(incomingCards.map((c) => c.id));
        cards = cards.filter((c) => c.deckId !== incomingDeck.id && !incomingIds.has(c.id));
        cards.push(...incomingCards);
        saveState();
        return incomingDeck;
      }
      // 'duplicate': mint new deck ID and remap cards
      const newDeckId = `${incomingDeck.id}-imp-${Date.now().toString(36).slice(-4)}`;
      incomingDeck.id = newDeckId;
      incomingDeck.name = `${incomingDeck.name} (Imported)`;
      incomingCards.forEach((c, idx) => {
        if (cards.some((ec) => ec.id === c.id)) {
          c.id = `${c.id}-imp-${idx + 1}`;
        }
        c.deckId = newDeckId;
      });
    }

    decks.push(incomingDeck);
    incomingCards.forEach((c) => {
      const existingCardIdx = cards.findIndex((ec) => ec.id === c.id);
      if (existingCardIdx >= 0) {
        if (conflictMode === 'overwrite') cards[existingCardIdx] = c;
        else {
          c.id = `${c.id}-${Date.now().toString(36).slice(-3)}`;
          cards.push(c);
        }
      } else {
        cards.push(c);
      }
    });

    saveState();
    return incomingDeck;
  }

  function exportDesignPreset(deckId) {
    const deck = getDeckById(deckId);
    if (!deck) throw new Error('Deck not found.');
    const master = getMasterTemplate(deck.masterTemplateId);
    const referencedAssets = [];
    const checkId = (aid) => {
      if (aid && customAssets.has(aid)) referencedAssets.push(customAssets.get(aid));
    };
    Object.values(deck.designPreset?.layerOverrides || {}).forEach((o) => checkId(o.assetId));
    (deck.designPreset?.addedLayers || []).forEach((l) => checkId(l.assetId));
    return {
      packageType: 'retrofit-design-preset',
      schemaVersion: 2,
      name: `${deck.name} Preset`,
      masterTemplateId: deck.masterTemplateId,
      customTemplate: master && !master.isFactory ? master : null,
      designPreset: deck.designPreset,
      customAssets: referencedAssets,
    };
  }

  function applyDesignPresetToDeck(deckId, presetPkg) {
    if (!presetPkg || presetPkg.packageType !== 'retrofit-design-preset') {
      throw new Error('Invalid design preset file.');
    }
    (presetPkg.customAssets || []).forEach((a) => {
      if (a && a.id && !customAssets.has(a.id)) customAssets.set(a.id, a);
    });
    if (presetPkg.customTemplate?.templateId && !masterTemplates.has(presetPkg.customTemplate.templateId)) {
      masterTemplates.set(presetPkg.customTemplate.templateId, presetPkg.customTemplate);
    }
    const deck = getDeckById(deckId);
    if (!deck) throw new Error('Target deck not found.');
    if (presetPkg.masterTemplateId && getMasterTemplate(presetPkg.masterTemplateId)) {
      deck.masterTemplateId = presetPkg.masterTemplateId;
    }
    deck.designPreset = JSON.parse(JSON.stringify(presetPkg.designPreset || createEmptyPreset()));
    saveState();
    return deck;
  }

  // === LocalStorage Persistence ===
  function saveState() {
    try {
      const nonFactoryTemplates = Array.from(masterTemplates.values()).filter((t) => !t.isFactory);
      const payload = {
        schemaVersion: 2,
        customAssets: Array.from(customAssets.values()),
        customTemplates: nonFactoryTemplates,
        decks,
        cards,
        symbols: exportSymbolDefinitions().filter((s) => s.customSrc || (s.assetId !== s.factoryTileAssetId && (s.assetId || s.factoryTileAssetId))),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (err) {
      console.warn('Retrofit Studio localStorage save warning:', err);
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.schemaVersion !== 2) return false;

      (parsed.customAssets || []).forEach((a) => {
        if (a && a.id) customAssets.set(a.id, a);
      });
      (parsed.customTemplates || []).forEach((t) => {
        if (t && t.templateId) masterTemplates.set(t.templateId, t);
      });
      if (Array.isArray(parsed.symbols)) {
        importSymbolDefinitions(parsed.symbols);
      }
      if (Array.isArray(parsed.decks) && parsed.decks.length > 0) {
        decks = parsed.decks;
      }
      if (Array.isArray(parsed.cards) && parsed.cards.length >= 160) {
        cards = parsed.cards;
      }
      return true;
    } catch (err) {
      console.warn('Retrofit Studio localStorage restore warning:', err);
      return false;
    }
  }

  function resetAllToFactory() {
    localStorage.removeItem(STORAGE_KEY);
    resetSymbolDefinitionsToFactory();
    customAssets.clear();
    for (const [k, v] of masterTemplates.entries()) {
      if (!v.isFactory) masterTemplates.delete(k);
    }
    const fresh = buildInitialRetrofitDecksAndCards(BUILTIN_CARDS);
    decks = fresh.decks;
    cards = fresh.cards;
  }

  return {
    registerFactoryTemplates,
    getMasterTemplate,
    getAllMasterTemplates,
    duplicateMasterTemplate,
    createBlankMasterTemplate,
    registerCustomAssetFromFile,
    registerCustomSvgString,
    getCustomAsset,
    getAllCustomAssets,
    resolveAssetUrl,
    getDecks,
    getDeckById,
    createDeck,
    duplicateDeck,
    updateDeck,
    mutateDeckPreset,
    getAllCards,
    getCardsByDeck,
    getCardById,
    createCardInDeck,
    updateCard,
    deleteUserCard,
    resolveEffectiveCardSpec,
    exportDeckPackage,
    importDeckPackage,
    exportDesignPreset,
    applyDesignPresetToDeck,
    saveState,
    loadState,
    resetAllToFactory,
  };
}
