import {
  MAP_SCHEMA_VERSION,
  createBlankMapDocument,
  getFactoryFloorplanMaps,
  getSeasonalFactoryMaps,
  normalizeOrMigrateMapDocument,
} from './mapMigration.js';
import { syncWallOpeningRefs } from './mapGeometry.js';
import { platformStorage } from './platformStorage.js';

const STORAGE_KEY_V2 = 'retrofitStudio.maps.v2';
const LEGACY_STORAGE_KEYS = ['retrofitStudio.maps.v1', 'retrofit_saved_maps'];

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function extractHistoryPayload(doc) {
  return deepClone({
    name: doc.name,
    themeId: doc.themeId || 'theme.map.studio-deco',
    assetOverrides: doc.assetOverrides || {},
    metadata: doc.metadata,
    rows: doc.rows,
    cols: doc.cols,
    startCoord: doc.startCoord,
    grid: doc.grid,
    surfaceRegions: doc.surfaceRegions || [],
    walls: doc.walls,
    openings: doc.openings,
    assemblies: doc.assemblies,
    sceneObjects: doc.sceneObjects,
    presentation: doc.presentation,
  });
}

function applyHistoryPayload(doc, payload) {
  const cloned = deepClone(payload);
  doc.name = cloned.name;
  doc.themeId = cloned.themeId || 'theme.map.studio-deco';
  doc.assetOverrides = cloned.assetOverrides || {};
  doc.metadata = cloned.metadata;
  doc.rows = cloned.rows;
  doc.cols = cloned.cols;
  doc.startCoord = cloned.startCoord;
  doc.grid = cloned.grid;
  doc.surfaceRegions = cloned.surfaceRegions || [];
  doc.walls = cloned.walls;
  doc.openings = cloned.openings;
  doc.assemblies = cloned.assemblies;
  doc.sceneObjects = cloned.sceneObjects;
  doc.presentation = cloned.presentation;
  syncWallOpeningRefs(doc);
}

export class MapHistory {
  constructor(maxDepth = 80) {
    this.maxDepth = maxDepth;
    this.undoStack = [];
    this.redoStack = [];
    this.pendingSnapshot = null;
    this.pendingLabel = '';
  }

  clear() {
    this.undoStack = [];
    this.redoStack = [];
    this.pendingSnapshot = null;
    this.pendingLabel = '';
  }

  beginGesture(doc, label = 'Edit map') {
    if (!doc) return;
    if (!this.pendingSnapshot) {
      this.pendingSnapshot = extractHistoryPayload(doc);
      this.pendingLabel = label;
    }
  }

  cancelGesture() {
    this.pendingSnapshot = null;
    this.pendingLabel = '';
  }

  commitGesture(doc, overrideLabel) {
    if (!doc || !this.pendingSnapshot) return false;
    const afterJson = JSON.stringify(extractHistoryPayload(doc));
    const beforeJson = JSON.stringify(this.pendingSnapshot);
    const snapshot = this.pendingSnapshot;
    const label = overrideLabel || this.pendingLabel || 'Edit map';
    this.pendingSnapshot = null;
    this.pendingLabel = '';

    if (afterJson === beforeJson) return false;

    this.undoStack.push({ label, payload: snapshot });
    if (this.undoStack.length > this.maxDepth) {
      this.undoStack.shift();
    }
    this.redoStack = [];
    return true;
  }

  pushSnapshotBeforeChange(doc, label, mutator) {
    const before = extractHistoryPayload(doc);
    mutator(doc);
    syncWallOpeningRefs(doc);
    const after = extractHistoryPayload(doc);
    if (JSON.stringify(before) === JSON.stringify(after)) return false;
    this.undoStack.push({ label, payload: before });
    if (this.undoStack.length > this.maxDepth) {
      this.undoStack.shift();
    }
    this.redoStack = [];
    return true;
  }

  canUndo() {
    return this.undoStack.length > 0;
  }

  canRedo() {
    return this.redoStack.length > 0;
  }

  undo(doc) {
    if (!doc || !this.canUndo()) return null;
    this.cancelGesture();
    const current = extractHistoryPayload(doc);
    const entry = this.undoStack.pop();
    this.redoStack.push({ label: entry.label, payload: current });
    applyHistoryPayload(doc, entry.payload);
    return entry.label;
  }

  redo(doc) {
    if (!doc || !this.canRedo()) return null;
    this.cancelGesture();
    const current = extractHistoryPayload(doc);
    const entry = this.redoStack.pop();
    this.undoStack.push({ label: entry.label, payload: current });
    applyHistoryPayload(doc, entry.payload);
    return entry.label;
  }
}

class MapProjectStore {
  constructor() {
    this.factoryMaps = [...getFactoryFloorplanMaps(), ...getSeasonalFactoryMaps()];
    this.userMaps = [];
    this.unparsedBackups = [];
    this.saveStatus = { state: 'saved', message: 'All maps saved', timestamp: null };
    this.listeners = new Set();
    this._loadFromStorage();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _notify() {
    this.listeners.forEach((fn) => {
      try {
        fn(this.saveStatus);
      } catch {
        // Ignore subscriber error
      }
    });
  }

  _loadFromStorage() {
    try {
      const parsed = platformStorage.readJson(STORAGE_KEY_V2, null);
      if (parsed) {
        const list = Array.isArray(parsed?.maps) ? parsed.maps : (Array.isArray(parsed) ? parsed : []);
        this.unparsedBackups = Array.isArray(parsed?.unparsedBackups) ? parsed.unparsedBackups : [];
        this.userMaps = [];
        list.forEach((item) => {
          try {
            const doc = normalizeOrMigrateMapDocument(item);
            doc.isFactoryPreset = false;
            this.userMaps.push(doc);
          } catch {
            this.unparsedBackups.push(item);
          }
        });
        return;
      }

      if (platformStorage.isIsolatedMode() || typeof localStorage === 'undefined') return;

      // Check legacy keys without deleting them (non-destructive forward migration)
      for (const legacyKey of LEGACY_STORAGE_KEYS) {
        const rawLegacy = localStorage.getItem(legacyKey);
        if (!rawLegacy) continue;
        try {
          const legacyParsed = JSON.parse(rawLegacy);
          const items = Array.isArray(legacyParsed) ? legacyParsed : [legacyParsed];
          items.forEach((item, idx) => {
            try {
              const migrated = normalizeOrMigrateMapDocument(item, {
                id: item.id || `migrated-user-map-${idx + 1}`,
              });
              migrated.isFactoryPreset = false;
              this.userMaps.push(migrated);
            } catch {
              this.unparsedBackups.push(item);
            }
          });
          if (this.userMaps.length > 0) {
            this._persistToStorage('Migrated saved maps to v2');
          }
        } catch {
          // Preserve untouched legacy key
        }
      }
    } catch {
      this.saveStatus = { state: 'warning', message: 'Storage unavailable (in-memory session)', timestamp: Date.now() };
    }
  }

  resetForIsolatedTest() {
    this.userMaps = [];
    this.unparsedBackups = [];
    this._loadFromStorage();
    this._notify();
  }

  _persistToStorage(reason = 'Saved · Auto-draft') {
    const now = new Date().toISOString();
    try {
      const payload = {
        schemaVersion: MAP_SCHEMA_VERSION,
        savedAt: now,
        maps: this.userMaps,
        unparsedBackups: this.unparsedBackups,
      };
      const ok = platformStorage.writeJson(STORAGE_KEY_V2, payload);
      this.saveStatus = ok
        ? { state: 'saved', message: reason, timestamp: now }
        : { state: 'error', message: 'Storage quota warning', timestamp: now };
    } catch {
      this.saveStatus = { state: 'error', message: 'Storage quota warning', timestamp: now };
    }
    this._notify();
  }

  getFactoryMaps() {
    return this.factoryMaps.map((m) => deepClone(m));
  }

  getUserMaps({ includeArchived = false } = {}) {
    return this.userMaps
      .filter((m) => includeArchived || !m.archived)
      .map((m) => deepClone(m));
  }

  getAllMaps({ includeArchived = false } = {}) {
    return [...this.getUserMaps({ includeArchived }), ...this.getFactoryMaps()];
  }

  getMapById(id) {
    const userMatch = this.userMaps.find((m) => m.id === id);
    if (userMatch) return deepClone(userMatch);
    const factoryMatch = this.factoryMaps.find((m) => m.id === id);
    if (factoryMatch) return deepClone(factoryMatch);
    return null;
  }

  findUserProjectsForPreset(presetId) {
    return this.userMaps.filter((m) => m.sourcePresetId === presetId && !m.archived);
  }

  createBlankMap({
    name,
    period,
    buildingType,
    rows,
    cols,
    trulyEmpty = false,
    baseTerrain,
  } = {}) {
    const doc = createBlankMapDocument({
      id: `map-${Date.now().toString(36)}-${Math.floor(Math.random() * 900 + 100)}`,
      name: name || (trulyEmpty ? 'Empty Architectural Board' : 'New Retrofit Floorplan'),
      period: period || 'Custom Era',
      buildingType: buildingType || (trulyEmpty ? 'Empty Canvas' : 'Custom Floorplan'),
      sourcePresetId: null,
      isFactoryPreset: false,
      rows,
      cols,
      trulyEmpty,
      baseTerrain,
    });
    this.userMaps.unshift(doc);
    this._persistToStorage(trulyEmpty ? 'Created empty map' : 'Created blank map');
    return deepClone(doc);
  }

  createProjectFromPreset(presetIdOrFactoryId, customName) {
    const factory =
      this.factoryMaps.find((m) => m.id === presetIdOrFactoryId || m.sourcePresetId === presetIdOrFactoryId) ||
      this.factoryMaps[0];
    const copy = deepClone(factory);
    const now = new Date().toISOString();
    copy.id = `map-${factory.sourcePresetId.toLowerCase()}-${Date.now().toString(36)}`;
    copy.name = customName || `${factory.name} (Project)`;
    copy.isFactoryPreset = false;
    copy.archived = false;
    copy.createdAt = now;
    copy.updatedAt = now;
    this.userMaps.unshift(copy);
    this._persistToStorage(`Created project from ${factory.sourcePresetId}`);
    return deepClone(copy);
  }

  /**
   * Saves a modified document. If `doc.isFactoryPreset` is true, automatically promotes it
   * into an editable user project without mutating the factory preset!
   */
  saveWorkingMap(doc, statusLabel = 'Saved · Auto-draft') {
    if (!doc) return null;
    const copy = deepClone(doc);
    const now = new Date().toISOString();
    copy.updatedAt = now;
    syncWallOpeningRefs(copy);

    if (copy.isFactoryPreset) {
      copy.id = `map-${(copy.sourcePresetId || 'custom').toLowerCase()}-${Date.now().toString(36)}`;
      copy.isFactoryPreset = false;
      copy.createdAt = now;
      if (!copy.name.includes('(Edited)') && !copy.name.includes('(Project)')) {
        copy.name = `${copy.name} (Edited)`;
      }
      this.userMaps.unshift(copy);
      this._persistToStorage('Saved editable project copy');
      return deepClone(copy);
    }

    const idx = this.userMaps.findIndex((m) => m.id === copy.id);
    if (idx >= 0) {
      this.userMaps[idx] = copy;
    } else {
      this.userMaps.unshift(copy);
    }
    this._persistToStorage(statusLabel);
    return deepClone(copy);
  }

  duplicateMap(id) {
    const src = this.getMapById(id);
    if (!src) return null;
    const now = new Date().toISOString();
    src.id = `map-copy-${Date.now().toString(36)}-${Math.floor(Math.random() * 900 + 100)}`;
    src.isFactoryPreset = false;
    src.archived = false;
    src.name = src.name.replace(/\s*\(Copy\)$/i, '') + ' (Copy)';
    src.createdAt = now;
    src.updatedAt = now;
    this.userMaps.unshift(src);
    this._persistToStorage('Duplicated map');
    return deepClone(src);
  }

  renameMap(id, newName) {
    const trimmed = (newName || '').trim();
    if (!trimmed) return null;
    const factory = this.factoryMaps.find((m) => m.id === id);
    if (factory) {
      // Renaming a factory preset creates an editable project with that name
      return this.createProjectFromPreset(factory.id, trimmed);
    }
    const target = this.userMaps.find((m) => m.id === id);
    if (!target) return null;
    target.name = trimmed;
    target.updatedAt = new Date().toISOString();
    this._persistToStorage('Renamed map');
    return deepClone(target);
  }

  setArchived(id, archived = true) {
    const target = this.userMaps.find((m) => m.id === id);
    if (!target) return null;
    target.archived = Boolean(archived);
    target.updatedAt = new Date().toISOString();
    this._persistToStorage(target.archived ? 'Archived map' : 'Restored map');
    return deepClone(target);
  }

  deleteMap(id) {
    const idx = this.userMaps.findIndex((m) => m.id === id);
    if (idx < 0) return false;
    this.userMaps.splice(idx, 1);
    this._persistToStorage('Deleted map project');
    return true;
  }

  importMapJsonObject(rawObj) {
    const doc = normalizeOrMigrateMapDocument(rawObj, { forceNewId: true });
    doc.isFactoryPreset = false;
    doc.archived = false;
    const now = new Date().toISOString();
    doc.createdAt = doc.createdAt || now;
    doc.updatedAt = now;
    this.userMaps.unshift(doc);
    this._persistToStorage('Imported map JSON');
    return deepClone(doc);
  }

  exportMapJsonString(docOrId) {
    const doc = typeof docOrId === 'string' ? this.getMapById(docOrId) : deepClone(docOrId);
    if (!doc) return null;
    syncWallOpeningRefs(doc);
    return JSON.stringify(doc, null, 2);
  }
}

export const mapStore = new MapProjectStore();
