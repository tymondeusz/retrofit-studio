import { platformStorage, assertNoCredentialsInObject } from './platformStorage.js';
import { assetRegistry } from './assetRegistry.js';

export const THEME_FORMAT_VERSION = 'retrofit-theme/v1';
export const THEME_SCHEMA_VERSION = 1;
const THEME_STORAGE_KEY = 'retrofitStudio.themeRegistry.v1';

/**
 * Built-in Map Drawing Styles & Card Visual Themes (Phase 3.3 Stage E, Sections 17–20).
 * Preserves the Studio Art Deco visual identity as the default built-in theme while providing
 * genuinely distinct Architect's Collection (Technical Blueprint/Spec) and Heritage Collection
 * (Period Engraving / Parchment) themes, plus prepared reference presets for Original Collection.
 */
const BUILTIN_THEMES = [
  // ==================== MAP DRAWING STYLES ====================
  {
    id: 'theme.map.studio-deco',
    name: 'Studio Art Deco',
    collection: 'Studio Art Deco',
    componentFamily: 'map',
    version: '1.0.0',
    isBuiltin: true,
    provisional: false,
    description: 'Canonical Retrofit Studio navy, antique brass, and warm ivory board presentation.',
    compatibility: { components: ['map'], aspectRatios: ['any'] },
    preferredDrawingStyle: 'studio-deco',
    representations: {},
    palette: {
      canvasBackdrop: '#070e17',
      boardBackground: '#0d1f30',
      framePrimary: '#d4af37',
      frameSecondary: '#f0d77a',
      titleColor: '#f0d77a',
      plaqueFill: '#f5f0e1',
      plaqueStroke: '#d4af37',
      plaqueInk: '#0d1f30',
      gridLine: 'rgba(27, 54, 80, 0.25)',
      roomLabelFill: 'rgba(245, 240, 225, 0.90)',
      roomLabelInk: '#0d1f30',
      startPawnFill: '#d4af37',
      startPawnInk: '#081019',
    },
    typography: {
      titleFont: 'Cinzel, Georgia, serif',
      labelFont: 'Inter, system-ui, sans-serif',
      coordFont: 'Inter, system-ui, sans-serif',
    },
    architectureStyle: {
      wallMode: 'solid', // 'solid' | 'cad-double' | 'engraved-masonry'
      wallPrimary: '#1b3650',
      wallExterior: '#132a40',
      wallParty: '#0f2336',
      wallPartyCore: '#d4af37',
      wallYard: '#4a5568',
      wallGlazed: '#2d6a8e',
      windowGlass: 'rgba(179, 224, 252, 0.88)',
      windowFrame: '#14293d',
      windowSill: '#e2dfd7',
      doorLeaf: '#8c6239',
      doorSwing: 'rgba(140, 98, 57, 0.75)',
    },
    surfaceOverrides: {},
    boardDecoration: {
      frameStyle: 'art-deco-sunburst', // 'art-deco-sunburst' | 'architect-titleblock' | 'heritage-fleuron' | 'minimal'
      cornerOrnaments: true,
      hazardOpacity: 0.38,
    },
  },
  {
    id: 'theme.map.architect-plan',
    name: "Architect's Collection — Technical Blueprint",
    collection: "Architect's Collection",
    componentFamily: 'map',
    version: '1.0.0',
    isBuiltin: true,
    provisional: true,
    description: 'Technical floorplan drawing style with hollow double-line CAD walls, schematic furniture symbols, and blueprint drafting grid.',
    compatibility: { components: ['map'], aspectRatios: ['any'] },
    preferredDrawingStyle: 'architect-schematic',
    representations: {},
    palette: {
      canvasBackdrop: '#091929',
      boardBackground: '#dceaf6',
      framePrimary: '#0f3558',
      frameSecondary: '#2b6cb0',
      titleColor: '#0f3558',
      plaqueFill: '#ffffff',
      plaqueStroke: '#0f3558',
      plaqueInk: '#0f3558',
      gridLine: 'rgba(15, 53, 88, 0.22)',
      roomLabelFill: 'rgba(255, 255, 255, 0.94)',
      roomLabelInk: '#0f3558',
      startPawnFill: '#0f3558',
      startPawnInk: '#ffffff',
    },
    typography: {
      titleFont: '"Barlow Condensed", system-ui, sans-serif',
      labelFont: '"Barlow Condensed", monospace, sans-serif',
      coordFont: 'ui-monospace, monospace',
    },
    architectureStyle: {
      wallMode: 'cad-double',
      wallPrimary: '#0f3558',
      wallExterior: '#0a2540',
      wallParty: '#0a2540',
      wallPartyCore: '#3182ce',
      wallYard: '#2c5282',
      wallGlazed: '#2b6cb0',
      windowGlass: 'rgba(255, 255, 255, 0.95)',
      windowFrame: '#0f3558',
      windowSill: '#ebf4fc',
      doorLeaf: '#0f3558',
      doorSwing: 'rgba(15, 53, 88, 0.65)',
    },
    surfaceOverrides: {
      floor_neutral: '#f5f9fc',
      floor_wood: '#f2f7fb',
      floor_hall: '#e8f1f8',
      floor_kitchen: '#e3eff8',
      street: '#d5e3ef',
      hedge: '#d7ebe2',
      garden: '#e0f0e8',
      garden_path: '#dce8f2',
      roof: '#cfddea',
    },
    boardDecoration: {
      frameStyle: 'architect-titleblock',
      cornerOrnaments: false,
      hazardOpacity: 0.26,
    },
  },
  {
    id: 'theme.map.heritage-engraving',
    name: 'Heritage Collection — Period Engraved',
    collection: 'Heritage Collection',
    componentFamily: 'map',
    version: '0.9.0',
    isBuiltin: true,
    provisional: true,
    description: 'Warm aged vellum floorplan treatment with sepia inked masonry, engraved period furniture illustrations, and classic serif cartouches.',
    compatibility: { components: ['map'], aspectRatios: ['any'] },
    preferredDrawingStyle: 'heritage-engraved',
    representations: {},
    palette: {
      canvasBackdrop: '#1a120b',
      boardBackground: '#2c1d12',
      framePrimary: '#b88b4a',
      frameSecondary: '#e6c88c',
      titleColor: '#f3DFB6',
      plaqueFill: '#f5ebd6',
      plaqueStroke: '#7c582b',
      plaqueInk: '#2c1d12',
      gridLine: 'rgba(84, 56, 32, 0.24)',
      roomLabelFill: 'rgba(247, 237, 217, 0.92)',
      roomLabelInk: '#2c1d12',
      startPawnFill: '#8b3a2b',
      startPawnInk: '#fbf4e4',
    },
    typography: {
      titleFont: '"Libre Baskerville", Georgia, serif',
      labelFont: '"Libre Baskerville", Georgia, serif',
      coordFont: '"Libre Baskerville", Georgia, serif',
    },
    architectureStyle: {
      wallMode: 'engraved-masonry',
      wallPrimary: '#3a2516',
      wallExterior: '#29190e',
      wallParty: '#23140a',
      wallPartyCore: '#b88b4a',
      wallYard: '#5c4430',
      wallGlazed: '#6b533b',
      windowGlass: 'rgba(219, 232, 235, 0.85)',
      windowFrame: '#3a2516',
      windowSill: '#efe2c8',
      doorLeaf: '#6e4526',
      doorSwing: 'rgba(92, 58, 33, 0.72)',
    },
    surfaceOverrides: {
      floor_neutral: '#efe4ce',
      floor_wood: '#eadbc0',
      floor_hall: '#e0cca9',
      floor_kitchen: '#ded9c8',
      street: '#d5cdbf',
      hedge: '#b9c49e',
      garden: '#cad3b2',
      garden_path: '#d8ccb6',
      roof: '#c4baa8',
    },
    boardDecoration: {
      frameStyle: 'heritage-fleuron',
      cornerOrnaments: true,
      hazardOpacity: 0.32,
    },
  },
  {
    id: 'theme.map.original-collection',
    name: 'Original Collection (Reference Slot — Provisional)',
    collection: 'Original Collection',
    componentFamily: 'map',
    version: '0.1.0',
    isBuiltin: true,
    provisional: true,
    description: 'Prepared theme slot for the reconstructed original floorplan artwork collection. Currently falls back to Studio Art Deco assets until reference artwork ingestion.',
    compatibility: { components: ['map'], aspectRatios: ['any'] },
    preferredDrawingStyle: 'studio-deco',
    representations: {},
    palette: {
      canvasBackdrop: '#0c1620',
      boardBackground: '#142636',
      framePrimary: '#c9a24d',
      frameSecondary: '#ebd28e',
      titleColor: '#f5e2a8',
      plaqueFill: '#f4efe2',
      plaqueStroke: '#c9a24d',
      plaqueInk: '#142636',
      gridLine: 'rgba(27, 54, 80, 0.25)',
      roomLabelFill: 'rgba(245, 240, 225, 0.9)',
      roomLabelInk: '#142636',
      startPawnFill: '#c9a24d',
      startPawnInk: '#142636',
    },
    typography: {
      titleFont: 'Cinzel, Georgia, serif',
      labelFont: 'Inter, system-ui, sans-serif',
      coordFont: 'Inter, system-ui, sans-serif',
    },
    architectureStyle: {
      wallMode: 'solid',
      wallPrimary: '#1b3650',
      wallExterior: '#132a40',
      wallParty: '#0f2336',
      wallPartyCore: '#c9a24d',
      wallYard: '#4a5568',
      wallGlazed: '#2d6a8e',
      windowGlass: 'rgba(179, 224, 252, 0.88)',
      windowFrame: '#14293d',
      windowSill: '#e2dfd7',
      doorLeaf: '#8c6239',
      doorSwing: 'rgba(140, 98, 57, 0.75)',
    },
    surfaceOverrides: {},
    boardDecoration: {
      frameStyle: 'art-deco-sunburst',
      cornerOrnaments: true,
      hazardOpacity: 0.38,
    },
  },

  // ==================== CARD VISUAL THEMES ====================
  {
    id: 'theme.card.studio-deco',
    name: 'Studio Art Deco (Factory Card Style)',
    collection: 'Studio Art Deco',
    componentFamily: 'card',
    version: '1.0.0',
    isBuiltin: true,
    provisional: false,
    description: 'Approved Phase 1/2 Art Deco card presentation with antique gold typography, emerald/crimson/navy frames, and colour-tile gameplay symbols.',
    compatibility: {
      components: ['card'],
      templateFamilies: ['remedy', 'opportunity', 'challenge', 'weather', 'surge', 'custom'],
    },
    preferredDrawingStyle: 'studio-deco',
    symbolVariant: 'tile', // 'tile' | 'ink' | 'pill'
    representations: {},
    paletteOverrides: {},
    typographyOverrides: {},
    slotReplacements: {},
    cardTreatment: {
      tintOverlay: null,
      borderAccent: null,
      infoPanelTint: null,
      dividerColor: null,
      illustrationBorder: null,
    },
  },
  {
    id: 'theme.card.heritage-parchment',
    name: 'Heritage Collection — Vellum & Sepia Ink',
    collection: 'Heritage Collection',
    componentFamily: 'card',
    version: '0.9.0',
    isBuiltin: true,
    provisional: true,
    description: 'Period bookplate card theme pairing Libre Baskerville serif headers with warm parchment washes and Dark Ink gameplay symbols while preserving card illustrations and gameplay text.',
    compatibility: {
      components: ['card'],
      templateFamilies: ['remedy', 'opportunity', 'challenge', 'weather', 'surge', 'custom'],
    },
    preferredDrawingStyle: 'heritage-engraved',
    symbolVariant: 'ink',
    representations: {},
    paletteOverrides: {
      background: '#2c1d13',
      navy: '#2c1d13',
      antiqueGold: '#d8b46a',
      ivory: '#f7eedb',
      rulesInk: '#2a1a0e',
    },
    typographyOverrides: {
      title: { font: 'Libre Baskerville', color: '#f9e7be' },
      cost: { font: 'Libre Baskerville', color: '#f4d99b' },
      effectHeading: { font: 'Libre Baskerville', color: '#5c2418' },
      effect: { font: 'Libre Baskerville', color: '#28190e' },
    },
    slotReplacements: {},
    cardTreatment: {
      tintOverlay: 'rgba(138, 92, 42, 0.16)',
      borderAccent: { color: '#d8b46a', inset: 24, width: 4, doubleRule: true },
      infoPanelTint: 'rgba(247, 236, 212, 0.24)',
      dividerColor: '#8c5a2b',
      illustrationBorder: { color: '#7c5329', width: 5 },
    },
  },
  {
    id: 'theme.card.architect-spec',
    name: "Architect's Collection — Technical Specification",
    collection: "Architect's Collection",
    componentFamily: 'card',
    version: '1.0.0',
    isBuiltin: true,
    provisional: true,
    description: 'Technical specification card theme with blueprint-slate border framing, condensed architectural typography, and crisp Dark Ink gameplay symbols.',
    compatibility: {
      components: ['card'],
      templateFamilies: ['remedy', 'opportunity', 'challenge', 'weather', 'surge', 'custom'],
    },
    preferredDrawingStyle: 'architect-schematic',
    symbolVariant: 'ink',
    representations: {},
    paletteOverrides: {
      background: '#0d263d',
      navy: '#0d263d',
      antiqueGold: '#90cdf4',
      ivory: '#eef6fc',
      rulesInk: '#0a2239',
    },
    typographyOverrides: {
      title: { font: 'Barlow Condensed', color: '#e2f1fc', letterSpacing: 1.2 },
      cost: { font: 'Barlow Condensed', color: '#bee3f8' },
      effectHeading: { font: 'Barlow Condensed', color: '#0f3558' },
      effect: { font: 'Barlow Condensed', color: '#0c253c' },
    },
    slotReplacements: {},
    cardTreatment: {
      tintOverlay: 'rgba(23, 84, 140, 0.15)',
      borderAccent: { color: '#63b3ed', inset: 22, width: 3, technicalTicks: true },
      infoPanelTint: 'rgba(226, 241, 252, 0.26)',
      dividerColor: '#2b6cb0',
      illustrationBorder: { color: '#2b6cb0', width: 4 },
    },
  },
  {
    id: 'theme.card.original-collection',
    name: 'Original Collection (Card Reference Slot — Provisional)',
    collection: 'Original Collection',
    componentFamily: 'card',
    version: '0.1.0',
    isBuiltin: true,
    provisional: true,
    description: 'Prepared card theme slot for original author card styling reconstruction.',
    compatibility: {
      components: ['card'],
      templateFamilies: ['remedy', 'opportunity', 'challenge', 'weather', 'surge', 'custom'],
    },
    preferredDrawingStyle: 'studio-deco',
    symbolVariant: 'tile',
    representations: {},
    paletteOverrides: {},
    typographyOverrides: {},
    slotReplacements: {},
    cardTreatment: {},
  },
];

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

class UniversalThemeRegistry {
  constructor() {
    this.themes = new Map();
    this.activeProjectMapThemeId = 'theme.map.studio-deco';
    this.activeProjectCardThemeId = 'theme.card.studio-deco';
    this.listeners = new Set();

    this._seedBuiltins();
    this._loadPersistedThemes();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _notify() {
    this.listeners.forEach((fn) => {
      try { fn(); } catch { /* ignore */ }
    });
  }

  resetForIsolatedTest() {
    this.themes.clear();
    this.activeProjectMapThemeId = 'theme.map.studio-deco';
    this.activeProjectCardThemeId = 'theme.card.studio-deco';
    this._seedBuiltins();
    this._loadPersistedThemes();
  }

  _seedBuiltins() {
    BUILTIN_THEMES.forEach((t) => {
      this.themes.set(t.id, deepClone(t));
    });
  }

  _loadPersistedThemes() {
    const saved = platformStorage.readJson(THEME_STORAGE_KEY, null);
    if (!saved || typeof saved !== 'object') return;
    if (saved.activeProjectMapThemeId && this.themes.has(saved.activeProjectMapThemeId)) {
      this.activeProjectMapThemeId = saved.activeProjectMapThemeId;
    }
    if (saved.activeProjectCardThemeId && this.themes.has(saved.activeProjectCardThemeId)) {
      this.activeProjectCardThemeId = saved.activeProjectCardThemeId;
    }
    (saved.customThemes || []).forEach((t) => {
      if (t?.id && !this.themes.get(t.id)?.isBuiltin) {
        this.themes.set(t.id, { ...deepClone(t), isBuiltin: false });
      }
    });
    if (saved.activeProjectMapThemeId && this.themes.has(saved.activeProjectMapThemeId)) {
      this.activeProjectMapThemeId = saved.activeProjectMapThemeId;
    }
    if (saved.activeProjectCardThemeId && this.themes.has(saved.activeProjectCardThemeId)) {
      this.activeProjectCardThemeId = saved.activeProjectCardThemeId;
    }
  }

  persistThemes() {
    const customThemes = Array.from(this.themes.values()).filter((t) => !t.isBuiltin);
    platformStorage.writeJson(THEME_STORAGE_KEY, {
      schemaVersion: THEME_SCHEMA_VERSION,
      savedAt: new Date().toISOString(),
      activeProjectMapThemeId: this.activeProjectMapThemeId,
      activeProjectCardThemeId: this.activeProjectCardThemeId,
      customThemes,
    });
    this._notify();
  }

  getThemeById(id) {
    if (!id) return null;
    const t = this.themes.get(id);
    return t ? deepClone(t) : null;
  }

  getThemesByFamily(componentFamily = null) {
    const list = Array.from(this.themes.values()).map((t) => deepClone(t));
    if (!componentFamily) return list;
    return list.filter((t) => t.componentFamily === componentFamily);
  }

  getEffectiveMapTheme(mapDoc = null, overrideThemeOrId = null) {
    if (overrideThemeOrId && typeof overrideThemeOrId === 'object') {
      return overrideThemeOrId;
    }
    const id =
      (typeof overrideThemeOrId === 'string' ? overrideThemeOrId : null) ||
      mapDoc?.themeId ||
      this.activeProjectMapThemeId ||
      'theme.map.studio-deco';
    return this.getThemeById(id) || this.getThemeById('theme.map.studio-deco');
  }

  getEffectiveCardTheme(deck = null, overrideThemeOrId = null) {
    if (overrideThemeOrId && typeof overrideThemeOrId === 'object') {
      return overrideThemeOrId;
    }
    const id =
      (typeof overrideThemeOrId === 'string' ? overrideThemeOrId : null) ||
      deck?.themeId ||
      this.activeProjectCardThemeId ||
      'theme.card.studio-deco';
    return this.getThemeById(id) || this.getThemeById('theme.card.studio-deco');
  }

  setProjectDefaultTheme(componentFamily, themeId) {
    const theme = this.themes.get(themeId);
    if (!theme || theme.componentFamily !== componentFamily) return false;
    if (componentFamily === 'map') this.activeProjectMapThemeId = themeId;
    else if (componentFamily === 'card') this.activeProjectCardThemeId = themeId;
    this.persistThemes();
    return true;
  }

  createTheme({
    name = 'Custom Visual Theme',
    componentFamily = 'map',
    baseThemeId = null,
    collection = 'User Custom Themes',
    description = '',
  } = {}) {
    const fallbackBaseId = componentFamily === 'card' ? 'theme.card.studio-deco' : 'theme.map.studio-deco';
    const base = this.getThemeById(baseThemeId || fallbackBaseId) || this.getThemeById(fallbackBaseId);
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const id = `theme.${componentFamily}.${slug || 'custom'}-${Date.now().toString(36).slice(-4)}`;
    const created = {
      ...deepClone(base),
      id,
      name,
      collection,
      description: description || `Derived from ${base.name}`,
      version: '1.0.0',
      isBuiltin: false,
      provisional: false,
      derivedFromThemeId: base.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.themes.set(id, created);
    this.persistThemes();
    return deepClone(created);
  }

  duplicateTheme(sourceThemeId, newName) {
    const src = this.getThemeById(sourceThemeId);
    if (!src) throw new Error(`Theme "${sourceThemeId}" not found.`);
    return this.createTheme({
      name: newName || `${src.name} (Copy)`,
      componentFamily: src.componentFamily,
      baseThemeId: src.id,
      collection: src.isBuiltin ? 'User Custom Themes' : src.collection,
      description: src.description,
    });
  }

  updateTheme(themeId, mutatorOrPatch) {
    let target = this.themes.get(themeId);
    if (!target) throw new Error(`Theme "${themeId}" not found.`);
    if (target.isBuiltin) {
      // Editing a built-in theme forks a clean user copy automatically!
      const forked = this.duplicateTheme(themeId, `${target.name} (Edited)`);
      target = this.themes.get(forked.id);
    }
    if (typeof mutatorOrPatch === 'function') {
      mutatorOrPatch(target);
    } else if (mutatorOrPatch && typeof mutatorOrPatch === 'object') {
      Object.assign(target, mutatorOrPatch);
    }
    target.updatedAt = new Date().toISOString();
    this.persistThemes();
    return deepClone(target);
  }

  deleteTheme(themeId) {
    const t = this.themes.get(themeId);
    if (!t || t.isBuiltin) return false;
    this.themes.delete(themeId);
    if (this.activeProjectMapThemeId === themeId) this.activeProjectMapThemeId = 'theme.map.studio-deco';
    if (this.activeProjectCardThemeId === themeId) this.activeProjectCardThemeId = 'theme.card.studio-deco';
    this.persistThemes();
    return true;
  }

  inspectThemeDependencies(themeId) {
    const t = this.themes.get(themeId);
    if (!t) return { packIds: [], representations: [], missingRepresentations: [] };
    const packSet = new Set();
    const reps = [];
    const missing = [];

    Object.entries(t.representations || {}).forEach(([semId, repId]) => {
      const rep = assetRegistry.getRepresentationById(repId);
      if (rep && assetRegistry.isRepresentationUsable(rep)) {
        reps.push({ semanticId: semId, repId: rep.id, packId: rep.packId, label: rep.label });
        packSet.add(rep.packId);
      } else {
        missing.push({ semanticId: semId, repId });
      }
    });

    if (t.preferredDrawingStyle) {
      assetRegistry.getAllPacks().forEach((p) => {
        const hasStyle = Array.from(assetRegistry.representations.values()).some(
          (r) => r.packId === p.id && r.drawingStyle === t.preferredDrawingStyle
        );
        if (hasStyle) packSet.add(p.id);
      });
    }

    return {
      themeId: t.id,
      preferredDrawingStyle: t.preferredDrawingStyle || null,
      packIds: Array.from(packSet),
      representations: reps,
      missingRepresentations: missing,
    };
  }

  exportThemeDefinition(themeId) {
    const t = this.getThemeById(themeId);
    if (!t) throw new Error(`Theme "${themeId}" not found.`);
    const payload = {
      format: THEME_FORMAT_VERSION,
      schemaVersion: THEME_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      dependencies: this.inspectThemeDependencies(themeId),
      theme: t,
    };
    assertNoCredentialsInObject(payload);
    return payload;
  }

  importThemeDefinition(payload, { forceNewId = false } = {}) {
    if (!payload || typeof payload !== 'object') {
      throw new Error('Invalid theme definition JSON.');
    }
    assertNoCredentialsInObject(payload);
    const rawTheme = payload.format === THEME_FORMAT_VERSION ? payload.theme : payload;
    if (!rawTheme?.id || !rawTheme?.name || !['map', 'card'].includes(rawTheme.componentFamily)) {
      throw new Error('Invalid theme manifest: requires id, name, and componentFamily ("map" or "card").');
    }
    const copy = deepClone(rawTheme);
    copy.isBuiltin = false;
    if (forceNewId || this.themes.get(copy.id)?.isBuiltin) {
      copy.id = `${copy.id.replace(/^builtin\./, 'user.')}-${Date.now().toString(36).slice(-4)}`;
    }
    copy.updatedAt = new Date().toISOString();
    this.themes.set(copy.id, copy);
    this.persistThemes();
    return deepClone(copy);
  }
}

export const themeRegistry = new UniversalThemeRegistry();
