import { GAMEPLAY_SYMBOL_ARTWORK } from './gameplaySymbolArtwork.js';
// Semantic Gameplay Symbol Dictionary & Inline Mixed-Content Tokenizer
// Prepares Retrofit Studio for functional gameplay symbol artwork ingestion
// while providing accessible textual fallbacks and mixed text+icon measurement.

export const INITIAL_RETROFIT_SYMBOLS = [
  // === 36 Remedy Solution Tags ===
  { id: 'tag.draught-seal', token: '[Draught-Seal]', name: 'Draught-Seal', category: 'solution-tag', color: '#4a90e2', assetId: null, customSrc: null, fallbackText: '[Draught-Seal]' },
  { id: 'tag.smart-habit', token: '[Smart-Habit]', name: 'Smart-Habit', category: 'solution-tag', color: '#d4af37', assetId: null, customSrc: null, fallbackText: '[Smart-Habit]' },
  { id: 'tag.heat-reflect', token: '[Heat-Reflect]', name: 'Heat-Reflect', category: 'solution-tag', color: '#4a90e2', assetId: null, customSrc: null, fallbackText: '[Heat-Reflect]' },
  { id: 'tag.moisture-habit', token: '[Moisture-Habit]', name: 'Moisture-Habit', category: 'solution-tag', color: '#38b2ac', assetId: null, customSrc: null, fallbackText: '[Moisture-Habit]' },
  { id: 'tag.damp-routine', token: '[Damp-Routine]', name: 'Damp-Routine', category: 'solution-tag', color: '#38b2ac', assetId: null, customSrc: null, fallbackText: '[Damp-Routine]' },
  { id: 'tag.drain-prep', token: '[Drain-Prep]', name: 'Drain-Prep', category: 'solution-tag', color: '#38b2ac', assetId: null, customSrc: null, fallbackText: '[Drain-Prep]' },
  { id: 'tag.night-purge', token: '[Night-Purge]', name: 'Night-Purge', category: 'solution-tag', color: '#ed8936', assetId: null, customSrc: null, fallbackText: '[Night-Purge]' },
  { id: 'tag.solar-hack', token: '[Solar-Hack]', name: 'Solar-Hack', category: 'solution-tag', color: '#ed8936', assetId: null, customSrc: null, fallbackText: '[Solar-Hack]' },
  { id: 'tag.thermal-habit', token: '[Thermal-Habit]', name: 'Thermal-Habit', category: 'solution-tag', color: '#4a90e2', assetId: null, customSrc: null, fallbackText: '[Thermal-Habit]' },
  { id: 'tag.trickle-air', token: '[Trickle-Air]', name: 'Trickle-Air', category: 'solution-tag', color: '#9f7aea', assetId: null, customSrc: null, fallbackText: '[Trickle-Air]' },
  { id: 'tag.bio-filter', token: '[Bio-Filter]', name: 'Bio-Filter', category: 'solution-tag', color: '#9f7aea', assetId: null, customSrc: null, fallbackText: '[Bio-Filter]' },
  { id: 'tag.load-shift', token: '[Load-Shift]', name: 'Load-Shift', category: 'solution-tag', color: '#d4af37', assetId: null, customSrc: null, fallbackText: '[Load-Shift]' },
  { id: 'tag.perimeter-seal', token: '[Perimeter-Seal]', name: 'Perimeter-Seal', category: 'solution-tag', color: '#4a90e2', assetId: null, customSrc: null, fallbackText: '[Perimeter-Seal]' },
  { id: 'tag.bay-shield', token: '[Bay-Shield]', name: 'Bay-Shield', category: 'solution-tag', color: '#4a90e2', assetId: null, customSrc: null, fallbackText: '[Bay-Shield]' },
  { id: 'tag.zone-control', token: '[Zone-Control]', name: 'Zone-Control', category: 'solution-tag', color: '#4a90e2', assetId: null, customSrc: null, fallbackText: '[Zone-Control]' },
  { id: 'tag.active-extract', token: '[Active-Extract]', name: 'Active-Extract', category: 'solution-tag', color: '#38b2ac', assetId: null, customSrc: null, fallbackText: '[Active-Extract]' },
  { id: 'tag.breathable-wall', token: '[Breathable-Wall]', name: 'Breathable-Wall', category: 'solution-tag', color: '#38b2ac', assetId: null, customSrc: null, fallbackText: '[Breathable-Wall]' },
  { id: 'tag.front-drain', token: '[Front-Drain]', name: 'Front-Drain', category: 'solution-tag', color: '#38b2ac', assetId: null, customSrc: null, fallbackText: '[Front-Drain]' },
  { id: 'tag.solar-film', token: '[Solar-Film]', name: 'Solar-Film', category: 'solution-tag', color: '#ed8936', assetId: null, customSrc: null, fallbackText: '[Solar-Film]' },
  { id: 'tag.air-move', token: '[Air-Move]', name: 'Air-Move', category: 'solution-tag', color: '#ed8936', assetId: null, customSrc: null, fallbackText: '[Air-Move]' },
  { id: 'tag.green-facade', token: '[Green-Facade]', name: 'Green-Facade', category: 'solution-tag', color: '#ed8936', assetId: null, customSrc: null, fallbackText: '[Green-Facade]' },
  { id: 'tag.hepa-clean', token: '[HEPA-Clean]', name: 'HEPA-Clean', category: 'solution-tag', color: '#9f7aea', assetId: null, customSrc: null, fallbackText: '[HEPA-Clean]' },
  { id: 'tag.piv-pressure', token: '[PIV-Pressure]', name: 'PIV-Pressure', category: 'solution-tag', color: '#9f7aea', assetId: null, customSrc: null, fallbackText: '[PIV-Pressure]' },
  { id: 'tag.street-buffer', token: '[Street-Buffer]', name: 'Street-Buffer', category: 'solution-tag', color: '#9f7aea', assetId: null, customSrc: null, fallbackText: '[Street-Buffer]' },
  { id: 'tag.glazing-core', token: '[Glazing-Core]', name: 'Glazing-Core', category: 'solution-tag', color: '#4a90e2', assetId: null, customSrc: null, fallbackText: '[Glazing-Core]' },
  { id: 'tag.wall-core', token: '[Wall-Core]', name: 'Wall-Core', category: 'solution-tag', color: '#4a90e2', assetId: null, customSrc: null, fallbackText: '[Wall-Core]' },
  { id: 'tag.loft-core', token: '[Loft-Core]', name: 'Loft-Core', category: 'solution-tag', color: '#4a90e2', assetId: null, customSrc: null, fallbackText: '[Loft-Core]' },
  { id: 'tag.water-core', token: '[Water-Core]', name: 'Water-Core', category: 'solution-tag', color: '#38b2ac', assetId: null, customSrc: null, fallbackText: '[Water-Core]' },
  { id: 'tag.damp-core', token: '[Damp-Core]', name: 'Damp-Core', category: 'solution-tag', color: '#38b2ac', assetId: null, customSrc: null, fallbackText: '[Damp-Core]' },
  { id: 'tag.pipe-core', token: '[Pipe-Core]', name: 'Pipe-Core', category: 'solution-tag', color: '#4a90e2', assetId: null, customSrc: null, fallbackText: '[Pipe-Core]' },
  { id: 'tag.shade-core', token: '[Shade-Core]', name: 'Shade-Core', category: 'solution-tag', color: '#ed8936', assetId: null, customSrc: null, fallbackText: '[Shade-Core]' },
  { id: 'tag.roof-core', token: '[Roof-Core]', name: 'Roof-Core', category: 'solution-tag', color: '#ed8936', assetId: null, customSrc: null, fallbackText: '[Roof-Core]' },
  { id: 'tag.mass-core', token: '[Mass-Core]', name: 'Mass-Core', category: 'solution-tag', color: '#ed8936', assetId: null, customSrc: null, fallbackText: '[Mass-Core]' },
  { id: 'tag.mvhr-core', token: '[MVHR-Core]', name: 'MVHR-Core', category: 'solution-tag', color: '#9f7aea', assetId: null, customSrc: null, fallbackText: '[MVHR-Core]' },
  { id: 'tag.heat-core', token: '[Heat-Core]', name: 'Heat-Core', category: 'solution-tag', color: '#4a90e2', assetId: null, customSrc: null, fallbackText: '[Heat-Core]' },
  { id: 'tag.solar-core', token: '[Solar-Core]', name: 'Solar-Core', category: 'solution-tag', color: '#d4af37', assetId: null, customSrc: null, fallbackText: '[Solar-Core]' },

  // === 6 Player Roles ===
  { id: 'role.diy-champ', token: 'DIY Champ', name: 'DIY Champion', category: 'role', color: '#d6a44e', assetId: null, customSrc: null, fallbackText: 'DIY Champ' },
  { id: 'role.damp-spec', token: 'Damp Spec', name: 'Damp Specialist', category: 'role', color: '#38b2ac', assetId: null, customSrc: null, fallbackText: 'Damp Spec' },
  { id: 'role.energy-expert', token: 'Energy Expert', name: 'Energy Expert', category: 'role', color: '#4a90e2', assetId: null, customSrc: null, fallbackText: 'Energy Expert' },
  { id: 'role.env-designer', token: 'Env Designer', name: 'Environmental Designer', category: 'role', color: '#48bb78', assetId: null, customSrc: null, fallbackText: 'Env Designer' },
  { id: 'role.grant-coord', token: 'Grant Coord', name: 'Grant Coordinator', category: 'role', color: '#ecc94b', assetId: null, customSrc: null, fallbackText: 'Grant Coord' },
  { id: 'role.renewables-eng', token: 'Renewables Eng', name: 'Renewables Engineer', category: 'role', color: '#ed8936', assetId: null, customSrc: null, fallbackText: 'Renewables Eng' },

  // === 4 Hazards ===
  { id: 'hazard.blue', token: '[B]', name: 'Blue Hazard (Energy Loss)', category: 'hazard', color: '#2b6cb0', assetId: null, customSrc: null, fallbackText: '[B]' },
  { id: 'hazard.teal', token: '[T]', name: 'Teal Hazard (Moisture)', category: 'hazard', color: '#2c7a7b', assetId: null, customSrc: null, fallbackText: '[T]' },
  { id: 'hazard.orange', token: '[O]', name: 'Orange Hazard (Overheating)', category: 'hazard', color: '#dd6b20', assetId: null, customSrc: null, fallbackText: '[O]' },
  { id: 'hazard.purple', token: '[P]', name: 'Purple Hazard (Air Pollution)', category: 'hazard', color: '#6b46c1', assetId: null, customSrc: null, fallbackText: '[P]' },

  // === 4 Sliders ===
  { id: 'slider.carbon', token: 'C', name: 'Carbon Slider', category: 'slider', color: '#4a5568', assetId: null, customSrc: null, fallbackText: 'C', matchValuePair: true },
  { id: 'slider.energy', token: 'E', name: 'Energy Slider', category: 'slider', color: '#2b6cb0', assetId: null, customSrc: null, fallbackText: 'E', matchValuePair: true },
  { id: 'slider.comfort', token: 'Com', name: 'Comfort Slider', category: 'slider', color: '#38a169', assetId: null, customSrc: null, fallbackText: 'Com', matchValuePair: true },
  { id: 'slider.budget', token: '£', name: 'Household Budget', category: 'slider', color: '#d69e2e', assetId: null, customSrc: null, fallbackText: '£', matchValuePair: true },

  // === 1 Action-Point Symbol ===
  { id: 'resource.ap', token: 'AP', name: 'Action Point', category: 'resource', color: '#d4af37', assetId: null, customSrc: null, fallbackText: 'AP', matchPrecedingNumber: true },
];

const symbolDict = new Map();
export function resetSymbolDefinitionsToFactory() {
  symbolDict.clear();
  INITIAL_RETROFIT_SYMBOLS.forEach((s) => {
    const art = GAMEPLAY_SYMBOL_ARTWORK[s.id];
    symbolDict.set(s.id, {
      ...s,
      ...(art ? { assetId: art.tile, color: art.color, factoryTileAssetId: art.tile, factoryInkAssetId: art.ink, sourceArtworkId: art.sourceArtworkId } : {}),
      alternatives: art ? [{ assetId: art.ink, label: 'Dark ink' }] : [],
    });
  });
}
resetSymbolDefinitionsToFactory();

const symbolImageCache = new Map();

export function getAllSymbols() {
  return Array.from(symbolDict.values());
}

export function getSymbolById(id) {
  return symbolDict.get(id) || null;
}

export function updateSymbolDefinition(id, patch, onAssetLoad) {
  const existing = symbolDict.get(id);
  if (!existing) return null;
  const updated = { ...existing, ...patch };
  symbolDict.set(id, updated);
  if (updated.customSrc) preloadSymbolImage(updated.customSrc, onAssetLoad);
  return updated;
}

export function importSymbolDefinitions(list, onAssetLoad) {
  if (!Array.isArray(list)) return;
  list.forEach((item) => {
    if (!item || !item.id) return;
    const prev = symbolDict.get(item.id) || {};
    const merged = { ...prev, ...item };
    symbolDict.set(item.id, merged);
    if (merged.customSrc) preloadSymbolImage(merged.customSrc, onAssetLoad);
  });
}

export function exportSymbolDefinitions() {
  return getAllSymbols();
}

export function preloadSymbolImage(src, onLoad) {
  if (!src) return null;
  if (symbolImageCache.has(src)) {
    const img = symbolImageCache.get(src);
    return img.complete && img.naturalWidth > 0 ? img : null;
  }
  const img = new Image();
  img.decoding = 'sync';
  img.onload = () => {
    if (onLoad) onLoad();
  };
  img.src = src;
  if (typeof document !== 'undefined' && document.readyState !== 'complete') {
    let pool = document.getElementById('v1-preload-pool');
    if (!pool && document.body) {
      pool = document.createElement('div');
      pool.id = 'v1-preload-pool';
      pool.style.cssText = 'position:fixed;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;left:-9999px;top:-9999px;';
      document.body.appendChild(pool);
    }
    if (pool) pool.appendChild(img);
  }
  symbolImageCache.set(src, img);
  return img.complete && img.naturalWidth > 0 ? img : null;
}

export function getResolvedSymbolImage(sym, resolveAssetPath, onLoad, symbolVariant = 'tile') {
  if (!sym) return null;
  if (sym.customSrc) {
    return preloadSymbolImage(sym.customSrc, onLoad);
  }
  if (symbolVariant === 'pill') return null;
  const chosenAssetId =
    symbolVariant === 'ink' && sym.factoryInkAssetId
      ? sym.factoryInkAssetId
      : sym.assetId;
  const src = chosenAssetId
    ? (resolveAssetPath ? resolveAssetPath(chosenAssetId) : chosenAssetId)
    : null;
  if (!src) return null;
  return preloadSymbolImage(src, onLoad);
}

// Build regex once per dictionary state to tokenize mixed text + semantic symbols + indivisible value pairs
function buildTokenizerInfo() {
  const all = getAllSymbols();
  const byToken = new Map();
  all.forEach((s) => {
    if (s.token) byToken.set(s.token, s);
  });
  return { all, byToken };
}

/**
 * Tokenizes a paragraph into indivisible word/inline-unit clusters for line wrapping.
 * Preserves all original separators (/, +, |, ·, ;, ,) without inventing boolean rules.
 * Keeps resource/slider expressions (e.g. "E +1", "Com -1", "£ +£500", "1 AP") together.
 */
export function tokenizeMixedParagraph(para, options = {}) {
  if (!para) return [];
  const { byToken } = buildTokenizerInfo();

  let working = para;
  const units = [];

  // Extract leading structured field label (e.g. "Immediate:", "Escalation:", "Match:", "Reward:", "Trade-off:")
  const leadMatch = /^(Immediate:|Escalation:|Match:|Reward:|Trade-off:|Effect:|Hazard:|Shocks:)\s*/.exec(working);
  if (leadMatch) {
    units.push({ isSpace: false, atoms: [{ type: 'label', text: leadMatch[1] }] });
    working = working.slice(leadMatch[0].length);
    if (working.length > 0) {
      units.push({ isSpace: true, atoms: [{ type: 'text', text: ' ' }] });
    }
  }

  // Pattern matches:
  // 1. Explicit semantic symbol embed syntax {{sym:id}}
  // 2. Bracketed tags like [Draught-Seal] or [B]
  // 3. Slider + signed value pairs: (C|E|Com)\s+[+\-−]?\d+ or £\s+[+\-−]?£?[\d,]+
  // 4. Number + AP pairs: \d+\s+AP
  // 5. Inline pipe-separated field labels like "| Escalation:"
  // 6. Role names (DIY Champ, Damp Spec, Energy Expert, Env Designer, Grant Coord, Renewables Eng)
  const pattern = /(\{\{sym:[a-z0-9.\-_]+\}\}|\[[A-Za-z0-9\-]+\]|\b(?:Com|C|E)\s+[+\-−]?\d+|£\s+[+\-−]?£?[\d,]+|\b\d+\s+AP\b|\b(?:Escalation:|Immediate:|Reward:|Match:)|\b(?:DIY Champ|Damp Spec|Energy Expert|Env Designer|Grant Coord|Renewables Eng)\b)/g;

  const segments = [];
  let lastIdx = 0;
  let match;
  while ((match = pattern.exec(working)) !== null) {
    if (match.index > lastIdx) {
      segments.push({ raw: working.slice(lastIdx, match.index), special: false });
    }
    segments.push({ raw: match[0], special: true });
    lastIdx = pattern.lastIndex;
  }
  if (lastIdx < working.length) {
    segments.push({ raw: working.slice(lastIdx), special: false });
  }

  const pushTextWords = (str) => {
    const parts = str.split(/(\s+)/);
    parts.forEach((p) => {
      if (!p) return;
      if (/^\s+$/.test(p)) {
        units.push({ isSpace: true, atoms: [{ type: 'text', text: ' ' }] });
      } else {
        // Attach trailing punctuation (, ; : . )) to preceding special unit if directly adjacent without space
        if (units.length > 0 && !units[units.length - 1].isSpace && /^[,;:.!?)}\]]+$/.test(p)) {
          units[units.length - 1].atoms.push({ type: 'text', text: p });
        } else {
          units.push({ isSpace: false, atoms: [{ type: 'text', text: p }] });
        }
      }
    });
  };

  segments.forEach((seg) => {
    if (!seg.special) {
      pushTextWords(seg.raw);
      return;
    }
    const raw = seg.raw;
    // 0. Inline field label
    if (/^(Escalation:|Immediate:|Reward:|Match:)$/.test(raw)) {
      units.push({ isSpace: false, atoms: [{ type: 'label', text: raw }] });
      return;
    }
    // 1. Explicit {{sym:id}}
    if (raw.startsWith('{{sym:') && raw.endsWith('}}')) {
      const id = raw.slice(6, -2);
      const sym = symbolDict.get(id);
      if (sym) {
        units.push({ isSpace: false, atoms: [{ type: 'symbol', symbol: sym }] });
        return;
      }
    }
    // 2. Direct token match ([Draught-Seal], DIY Champ, etc.)
    if (byToken.has(raw)) {
      units.push({ isSpace: false, atoms: [{ type: 'symbol', symbol: byToken.get(raw) }] });
      return;
    }
    // 3. Slider + value pair (e.g. "E +1", "Com -1", "£ +£500")
    const sliderMatch = /^(Com|C|E|£)\s+(.+)$/.exec(raw);
    if (sliderMatch && byToken.has(sliderMatch[1])) {
      const sym = byToken.get(sliderMatch[1]);
      units.push({
        isSpace: false,
        atoms: [
          { type: 'symbol', symbol: sym, boldFallback: true },
          { type: 'value', text: `\u00A0${sliderMatch[2]}` },
        ],
      });
      return;
    }
    // 4. Number + AP pair (e.g. "1 AP")
    const apMatch = /^(\d+)\s+(AP)$/.exec(raw);
    if (apMatch && byToken.has('AP')) {
      units.push({
        isSpace: false,
        atoms: [
          { type: 'value', text: `${apMatch[1]}\u00A0` },
          { type: 'symbol', symbol: byToken.get('AP'), boldFallback: true },
        ],
      });
      return;
    }
    // Fallback
    units.push({ isSpace: false, atoms: [{ type: 'text', text: raw.replace(/\s+/g, '\u00A0') }] });
  });

  return units;
}
