import { FLOORPLAN_PRESETS } from './presets.js';
import { makeSeasonalFactoryMaps } from './seasonalFloorplans.js';
import { getSceneAssetById } from './assets.js';
import {
  EPS,
  createCanonicalWall,
  createCanonicalOpening,
  attachBayWindowToWall,
  syncBayAssemblyInteriorSurface,
  projectPointToSegment,
  getWallMetrics,
  syncWallOpeningRefs,
} from './mapGeometry.js';

export const MAP_SCHEMA_VERSION = 2;
export const DEFAULT_ROWS = 6;
export const DEFAULT_COLS = 12;

const PRESET_METADATA = {
  FP01: { period: '1880s Victorian', buildingType: 'Mid-Terrace House' },
  FP02: { period: '1890s–1900s Victorian', buildingType: 'Board School' },
  FP03: { period: '1910s Edwardian', buildingType: 'Hospital Ward' },
  FP04: { period: '1920s Interwar', buildingType: 'Semi-Detached House' },
  FP05: { period: '1930s Art Deco', buildingType: 'Mansion Block Flat' },
  FP06: { period: '1950s Post-War', buildingType: 'Prefab Bungalow' },
  FP07: { period: '1960s Modernist', buildingType: 'High-Rise Estate Flat' },
  FP08: { period: '1970s Brutalist', buildingType: 'Civic Library' },
  FP09: { period: '1990s Late-20th C.', buildingType: 'Suburban Detached' },
  FP10: { period: '2020s Contemporary', buildingType: 'High-Street Shop & Flat' },
};

const LEGACY_FIXTURE_TO_ASSET = {
  sofa: 'sofa',
  armchair: 'armchair',
  table: 'dining_set',
  fireplace: 'fireplace',
  boiler: 'boiler',
  stove: 'stove',
  sink: 'kitchen_counter',
  stairs: 'stairs',
};

const WALL_TYPE_PRIORITY = {
  wall_party: 4,
  wall: 3,
  wall_yard: 2,
  wall_dashed: 1,
};

export function parseCoordString(coord) {
  if (!coord || typeof coord !== 'string') return null;
  const m = /^R(\d+)C(\d+)$/i.exec(coord.trim());
  if (!m) return null;
  return { r: parseInt(m[1], 10) - 1, c: parseInt(m[2], 10) - 1 };
}

export function formatCoordString(r, c) {
  return `R${r + 1}C${c + 1}`;
}

export function createEmptyGameplayGrid(rows = DEFAULT_ROWS, cols = DEFAULT_COLS, defaultTerrain = 'floor_wood') {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      terrain: defaultTerrain,
      hazard: null,
      label: '',
    }))
  );
}

export function createBlankMapDocument({
  id = `map-${Date.now().toString(36)}`,
  name = 'Untitled Retrofit Floorplan',
  period = 'Custom Era',
  buildingType = 'Custom Building',
  sourcePresetId = null,
  isFactoryPreset = false,
  rows: rawRows = DEFAULT_ROWS,
  cols: rawCols = DEFAULT_COLS,
  trulyEmpty = false,
  baseTerrain = null,
} = {}) {
  const rows = Math.max(2, Math.min(32, Number(rawRows) || DEFAULT_ROWS));
  const cols = Math.max(2, Math.min(32, Number(rawCols) || DEFAULT_COLS));
  const initialTerrain = baseTerrain || (trulyEmpty ? 'floor_neutral' : 'floor_wood');
  const grid = createEmptyGameplayGrid(rows, cols, initialTerrain);
  if (!trulyEmpty && cols >= 3) {
    for (let r = 0; r < rows; r++) {
      grid[r][0].terrain = 'street';
      grid[r][cols - 1].terrain = 'garden';
    }
  }
  const now = new Date().toISOString();
  return {
    schemaVersion: MAP_SCHEMA_VERSION,
    id,
    name,
    sourcePresetId,
    isFactoryPreset,
    archived: false,
    createdAt: now,
    updatedAt: now,
    themeId: 'theme.map.studio-deco',
    assetOverrides: {},
    metadata: {
      period,
      buildingType,
      notes: '',
    },
    rows,
    cols,
    startCoord: trulyEmpty ? null : { r: Math.min(rows - 1, 4), c: Math.min(cols - 1, 1) },
    grid,
    surfaceRegions: [],
    walls: [],
    openings: [],
    assemblies: [],
    sceneObjects: [],
    presentation: {
      showHazardOverlay: true,
      showGridLines: true,
      hazardOpacity: 0.38,
      boardTheme: 'art-deco-navy',
    },
    migrationReport: null,
  };
}

function normalizeLegacyWallType(raw) {
  if (!raw) return null;
  if (raw === true) return 'wall';
  if (typeof raw === 'string' && WALL_TYPE_PRIORITY[raw]) return raw;
  return 'wall';
}

/**
 * Core deterministic converter from a 2D cell array containing legacy cell-edge
 * `walls`, `openings`, and `fixture` fields into canonical v2 vector `walls[]`,
 * `openings[]`, `assemblies[]`, and `sceneObjects[]`.
 */
function migrateCellEdgesToArchitecture({
  mapId,
  rows,
  cols,
  legacyCells,
  initialSceneObjects = [],
}) {
  const report = {
    sourceFormat: 'legacy-cell-edge-v1',
    migratedAt: new Date().toISOString(),
    rawEdgeDeclarations: 0,
    deduplicatedSharedEdges: 0,
    mergedWallSegments: 0,
    migratedOpenings: 0,
    migratedBayAssemblies: 0,
    migratedFixtures: 0,
    ambiguities: [],
  };

  // Horizontal unit edges: y in [0..rows], x in [0..cols-1] -> key `H:${y}:${x}`
  // Vertical unit edges:   x in [0..cols], y in [0..rows-1] -> key `V:${x}:${y}`
  const unitWalls = new Map();
  const unitOpenings = new Map();

  const recordWallUnit = (orient, line, span, rawType, sourceRef) => {
    const wType = normalizeLegacyWallType(rawType);
    if (!wType) return;
    report.rawEdgeDeclarations += 1;
    const key = `${orient}:${line}:${span}`;
    if (!unitWalls.has(key)) {
      unitWalls.set(key, { orient, line, span, type: wType, sources: [sourceRef] });
      return;
    }
    const existing = unitWalls.get(key);
    existing.sources.push(sourceRef);
    if (existing.type === wType) {
      report.deduplicatedSharedEdges += 1;
    } else {
      const keepNew = (WALL_TYPE_PRIORITY[wType] || 0) > (WALL_TYPE_PRIORITY[existing.type] || 0);
      const chosen = keepNew ? wType : existing.type;
      report.ambiguities.push({
        kind: 'conflicting_shared_wall_material',
        edgeKey: key,
        sources: [...existing.sources],
        materials: [existing.type, wType],
        resolvedTo: chosen,
      });
      existing.type = chosen;
    }
  };

  const recordOpeningUnit = (orient, line, span, side, opObj, sourceRef) => {
    if (!opObj || !opObj.type) return;
    const key = `${orient}:${line}:${span}`;
    // Convert cell-side flipped boolean into canonical wall-direction hingeSide & openDir.
    // Canonical horizontal walls run +x: (x, y) -> (x+1, y), right-hand normal (+1) is +y (down).
    // Canonical vertical walls run +y:   (x, y) -> (x, y+1), right-hand normal (+1) is -x (left).
    let hingeSide = 'start';
    let openDir = 1;
    let outwardDir = 1;
    const flipped = Boolean(opObj.flipped);

    if (side === 'top') {
      openDir = 1; // into cell (+y)
      outwardDir = -1; // outward (-y)
      hingeSide = flipped ? 'end' : 'start';
    } else if (side === 'bottom') {
      openDir = -1; // into cell (-y)
      outwardDir = 1; // outward (+y)
      hingeSide = flipped ? 'start' : 'end';
    } else if (side === 'left') {
      openDir = -1; // into cell (+x)
      outwardDir = 1; // outward (-x)
      hingeSide = flipped ? 'start' : 'end';
    } else if (side === 'right') {
      openDir = 1; // into cell (-x)
      outwardDir = -1; // outward (+x)
      hingeSide = flipped ? 'end' : 'start';
    }

    const entry = {
      orient,
      line,
      span,
      side,
      type: opObj.type,
      flipped,
      hingeSide,
      openDir,
      outwardDir,
      sourceRef,
    };

    if (!unitOpenings.has(key)) {
      unitOpenings.set(key, entry);
      return;
    }
    const existing = unitOpenings.get(key);
    if (existing.type !== entry.type || existing.openDir !== entry.openDir) {
      report.ambiguities.push({
        kind: 'conflicting_shared_opening',
        edgeKey: key,
        sources: [existing.sourceRef, sourceRef],
        types: [existing.type, entry.type],
        resolvedTo: existing.type,
      });
    } else {
      report.deduplicatedSharedEdges += 1;
    }
  };

  const sceneObjects = initialSceneObjects.map((o, idx) => ({
    id: o.id || `${mapId}-obj-${idx + 1}`,
    assetId: o.assetId,
    x: Number(o.x),
    y: Number(o.y),
    w: Number(o.w),
    h: Number(o.h),
    rotation: Number(o.rotation || 0),
    zIndex: typeof o.zIndex === 'number' ? o.zIndex : idx,
  }));

  let startCoord = null;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = legacyCells[r]?.[c];
      if (!cell) continue;
      const coordRef = formatCoordString(r, c);

      if (cell.walls) {
        if (cell.walls.top) recordWallUnit('H', r, c, cell.walls.top, `${coordRef}.top`);
        if (cell.walls.bottom) recordWallUnit('H', r + 1, c, cell.walls.bottom, `${coordRef}.bottom`);
        if (cell.walls.left) recordWallUnit('V', c, r, cell.walls.left, `${coordRef}.left`);
        if (cell.walls.right) recordWallUnit('V', c + 1, r, cell.walls.right, `${coordRef}.right`);
      }

      if (cell.openings) {
        if (cell.openings.top) recordOpeningUnit('H', r, c, 'top', cell.openings.top, `${coordRef}.top`);
        if (cell.openings.bottom) recordOpeningUnit('H', r + 1, c, 'bottom', cell.openings.bottom, `${coordRef}.bottom`);
        if (cell.openings.left) recordOpeningUnit('V', c, r, 'left', cell.openings.left, `${coordRef}.left`);
        if (cell.openings.right) recordOpeningUnit('V', c + 1, r, 'right', cell.openings.right, `${coordRef}.right`);
      }

      if (cell.fixture === 'start') {
        startCoord = { r, c };
      } else if (cell.fixture && LEGACY_FIXTURE_TO_ASSET[cell.fixture]) {
        const assetId = LEGACY_FIXTURE_TO_ASSET[cell.fixture];
        const asset = getSceneAssetById(assetId);
        if (asset) {
          sceneObjects.push({
            id: `${mapId}-mig-${r}-${c}-${cell.fixture}`,
            assetId: asset.id,
            x: c + 0.5,
            y: r + 0.5,
            w: asset.w,
            h: asset.h,
            rotation: Number(cell.rotation || 0),
            zIndex: sceneObjects.length,
          });
          report.migratedFixtures += 1;
        }
      }
    }
  }

  // Ensure every declared legacy opening has a host wall unit edge
  unitOpenings.forEach((op, key) => {
    if (!unitWalls.has(key)) {
      const prevNeighbor = unitWalls.get(`${op.orient}:${op.line}:${op.span - 1}`);
      const nextNeighbor = unitWalls.get(`${op.orient}:${op.line}:${op.span + 1}`);
      let inferredType = prevNeighbor?.type || nextNeighbor?.type || null;
      if (!inferredType) {
        // Check same line for party wall context (e.g. top/bottom party walls in FP02/FP03/FP05)
        for (let s = 0; s < (op.orient === 'H' ? cols : rows); s++) {
          const lineWall = unitWalls.get(`${op.orient}:${op.line}:${s}`);
          if (lineWall?.type === 'wall_party') {
            inferredType = 'wall_party';
            break;
          }
        }
      }
      const resolvedType = inferredType || 'wall';
      unitWalls.set(key, {
        orient: op.orient,
        line: op.line,
        span: op.span,
        type: resolvedType,
        sources: [`synthesised_for_${op.sourceRef}`],
      });
      report.ambiguities.push({
        kind: 'orphan_opening_host_wall_synthesised',
        edgeKey: key,
        openingSource: op.sourceRef,
        openingType: op.type,
        synthesisedWallType: resolvedType,
      });
    }
  });

  // Merge contiguous collinear unit walls of identical material type
  const walls = [];
  let wallSeq = 1;

  // Horizontal lines y = 0..rows
  for (let y = 0; y <= rows; y++) {
    let x = 0;
    while (x < cols) {
      const u = unitWalls.get(`H:${y}:${x}`);
      if (!u) {
        x += 1;
        continue;
      }
      let endX = x + 1;
      while (endX < cols) {
        const nextU = unitWalls.get(`H:${y}:${endX}`);
        if (nextU && nextU.type === u.type) {
          endX += 1;
        } else {
          break;
        }
      }
      walls.push(
        createCanonicalWall({
          id: `${mapId}-w-${wallSeq++}`,
          x1: x,
          y1: y,
          x2: endX,
          y2: y,
          type: u.type,
        })
      );
      x = endX;
    }
  }

  // Vertical lines x = 0..cols
  for (let x = 0; x <= cols; x++) {
    let y = 0;
    while (y < rows) {
      const u = unitWalls.get(`V:${x}:${y}`);
      if (!u) {
        y += 1;
        continue;
      }
      let endY = y + 1;
      while (endY < rows) {
        const nextU = unitWalls.get(`V:${x}:${endY}`);
        if (nextU && nextU.type === u.type) {
          endY += 1;
        } else {
          break;
        }
      }
      walls.push(
        createCanonicalWall({
          id: `${mapId}-w-${wallSeq++}`,
          x1: x,
          y1: y,
          x2: x,
          y2: endY,
          type: u.type,
        })
      );
      y = endY;
    }
  }

  report.mergedWallSegments = walls.length;

  const tempDoc = {
    walls,
    openings: [],
    assemblies: [],
  };

  // Helper to locate the host wall containing world midpoint (mx, my) with matching orientation
  const findContainingWall = (orient, mx, my) => {
    for (const w of tempDoc.walls) {
      const m = getWallMetrics(w);
      if (m.length < EPS) continue;
      const isHoriz = Math.abs(m.uy) < 0.05 && Math.abs(m.ux) > 0.95;
      const isVert = Math.abs(m.ux) < 0.05 && Math.abs(m.uy) > 0.95;
      if (orient === 'H' && !isHoriz) continue;
      if (orient === 'V' && !isVert) continue;
      const proj = projectPointToSegment(mx, my, w.x1, w.y1, w.x2, w.y2);
      if (proj.dist < 0.02 && proj.offset >= 0.2 && proj.offset <= m.length - 0.2) {
        return { wall: w, offset: proj.offset };
      }
    }
    return null;
  };

  // Attach regular doors & windows first, then bay window assemblies (which cleanly split host walls & migrate openings!)
  const regularOps = [];
  const bayOps = [];
  unitOpenings.forEach((op) => {
    if (op.type === 'bay_window') bayOps.push(op);
    else regularOps.push(op);
  });

  let openSeq = 1;
  regularOps.forEach((op) => {
    const mx = op.orient === 'H' ? op.span + 0.5 : op.line;
    const my = op.orient === 'H' ? op.line : op.span + 0.5;
    const match = findContainingWall(op.orient, mx, my);
    if (!match) {
      report.ambiguities.push({
        kind: 'unmatched_opening_after_merge',
        openingSource: op.sourceRef,
      });
      return;
    }
    tempDoc.openings.push(
      createCanonicalOpening({
        id: `${mapId}-op-${openSeq++}`,
        wallId: match.wall.id,
        offset: match.offset,
        width: op.type === 'door' ? 0.68 : 0.70,
        type: op.type === 'door' ? 'door' : 'window',
        hingeSide: op.hingeSide,
        openDir: op.openDir,
        sillSide: op.outwardDir,
      })
    );
    report.migratedOpenings += 1;
  });

  let baySeq = 1;
  bayOps.forEach((op) => {
    const mx = op.orient === 'H' ? op.span + 0.5 : op.line;
    const my = op.orient === 'H' ? op.line : op.span + 0.5;
    const match = findContainingWall(op.orient, mx, my);
    if (!match) {
      report.ambiguities.push({
        kind: 'unmatched_bay_window_after_merge',
        openingSource: op.sourceRef,
      });
      return;
    }
    const res = attachBayWindowToWall(tempDoc, {
      wallId: match.wall.id,
      offset: match.offset,
      width: 1.0,
      depth: 0.25,
      shoulderAngle: 45,
      outwardDir: op.outwardDir,
      glazing: 'all',
      assemblyId: `${mapId}-bay-${baySeq++}`,
    });
    if (res.ok) {
      report.migratedBayAssemblies += 1;
    } else {
      report.ambiguities.push({
        kind: 'bay_window_attachment_fallback',
        openingSource: op.sourceRef,
        reason: res.reason,
      });
    }
  });

  syncWallOpeningRefs(tempDoc);

  return {
    walls: tempDoc.walls,
    openings: tempDoc.openings,
    assemblies: tempDoc.assemblies,
    sceneObjects,
    startCoord,
    report,
  };
}

/**
 * Deterministically migrates one of the 10 original CSV-derived FLOORPLAN_PRESETS
 * into a canonical v2 Map Document without losing any gameplay or architectural data.
 */
export function migrateFactoryPresetToV2(preset, options = {}) {
  const rows = DEFAULT_ROWS;
  const cols = DEFAULT_COLS;
  const mapId = options.id || `factory-${preset.id.toLowerCase()}`;
  const meta = PRESET_METADATA[preset.id] || {
    period: 'Historical Preset',
    buildingType: 'Retrofit Floorplan',
  };

  // Build legacy 2D grid exactly matching v1 loadPreset semantics
  const legacyCells = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      terrain: 'floor_wood',
      walls: { top: false, right: false, bottom: false, left: false },
      openings: { top: null, right: null, bottom: null, left: null },
      fixture: null,
      hazard: null,
      rotation: 0,
      label: '',
    }))
  );

  for (let r = 0; r < rows; r++) {
    legacyCells[r][0].terrain = 'street';
    legacyCells[r][cols - 1].terrain = 'garden';
  }

  if (preset.layout) {
    Object.entries(preset.layout.terrain || {}).forEach(([coord, val]) => {
      const pos = parseCoordString(coord);
      if (pos && legacyCells[pos.r]?.[pos.c]) legacyCells[pos.r][pos.c].terrain = val;
    });
    Object.entries(preset.layout.walls || {}).forEach(([coord, w]) => {
      const pos = parseCoordString(coord);
      if (pos && legacyCells[pos.r]?.[pos.c]) {
        legacyCells[pos.r][pos.c].walls = { top: false, right: false, bottom: false, left: false, ...w };
      }
    });
    Object.entries(preset.layout.openings || {}).forEach(([coord, o]) => {
      const pos = parseCoordString(coord);
      if (pos && legacyCells[pos.r]?.[pos.c]) {
        legacyCells[pos.r][pos.c].openings = { top: null, right: null, bottom: null, left: null, ...o };
      }
    });
    Object.entries(preset.layout.fixtures || {}).forEach(([coord, f]) => {
      const pos = parseCoordString(coord);
      if (pos && legacyCells[pos.r]?.[pos.c]) legacyCells[pos.r][pos.c].fixture = f;
    });
    Object.entries(preset.layout.labels || {}).forEach(([coord, lbl]) => {
      const pos = parseCoordString(coord);
      if (pos && legacyCells[pos.r]?.[pos.c]) legacyCells[pos.r][pos.c].label = lbl;
    });
  }

  const applyHazard = (list, haz) => {
    (list || []).forEach((coord) => {
      const pos = parseCoordString(coord);
      if (pos && legacyCells[pos.r]?.[pos.c]) legacyCells[pos.r][pos.c].hazard = haz;
    });
  };
  applyHazard(preset.blue, 'haz_blue');
  applyHazard(preset.teal, 'haz_teal');
  applyHazard(preset.orange, 'haz_orange');
  applyHazard(preset.purple, 'haz_purple');

  const presetStart = parseCoordString(preset.start);
  if (presetStart && legacyCells[presetStart.r]?.[presetStart.c]) {
    legacyCells[presetStart.r][presetStart.c].fixture = 'start';
  }

  const rawSceneObjects = preset.layout?.sceneObjects || preset.sceneObjects || [];
  const arch = migrateCellEdgesToArchitecture({
    mapId,
    rows,
    cols,
    legacyCells,
    initialSceneObjects: rawSceneObjects,
  });

  const cleanGrid = legacyCells.map((row) =>
    row.map((cell) => ({
      terrain: cell.terrain || 'floor_wood',
      hazard: cell.hazard || null,
      label: cell.label || '',
    }))
  );

  const now = new Date().toISOString();
  const doc = {
    schemaVersion: MAP_SCHEMA_VERSION,
    id: mapId,
    name: options.name || preset.name,
    sourcePresetId: preset.id,
    isFactoryPreset: Boolean(options.isFactoryPreset),
    archived: false,
    createdAt: now,
    updatedAt: now,
    metadata: {
      period: meta.period,
      buildingType: meta.buildingType,
      notes: '',
    },
    rows,
    cols,
    themeId: 'theme.map.studio-deco',
    assetOverrides: {},
    startCoord: arch.startCoord || presetStart || { r: 4, c: 1 },
    grid: cleanGrid,
    surfaceRegions: [],
    walls: arch.walls,
    openings: arch.openings,
    assemblies: arch.assemblies,
    sceneObjects: arch.sceneObjects,
    presentation: {
      showHazardOverlay: true,
      showGridLines: true,
      boardTheme: 'art-deco-navy',
    },
    migrationReport: arch.report,
  };
  (doc.assemblies || []).forEach((asm) => {
    if (asm.kind === 'bay_window') syncBayAssemblyInteriorSurface(doc, asm);
  });
  return doc;
}

/**
 * Normalizes or migrates any imported or persisted JSON object (either v2 `.map.json`
 * or legacy v1 `{ title, rows, cols, grid, sceneObjects }`) into a valid v2 Map Document.
 */
export function normalizeOrMigrateMapDocument(rawDoc, options = {}) {
  if (!rawDoc || typeof rawDoc !== 'object') {
    throw new Error('Invalid map document payload.');
  }

  // Case 1: Already Schema v2+
  if (rawDoc.schemaVersion >= 2 && Array.isArray(rawDoc.walls) && Array.isArray(rawDoc.grid)) {
    const cloned = JSON.parse(JSON.stringify(rawDoc));
    cloned.schemaVersion = MAP_SCHEMA_VERSION;
    if (options.forceNewId) {
      cloned.id = `map-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`;
      cloned.isFactoryPreset = false;
    }
    cloned.rows = cloned.rows || cloned.grid.length || DEFAULT_ROWS;
    cloned.cols = cloned.cols || cloned.grid[0]?.length || DEFAULT_COLS;
    cloned.themeId = cloned.themeId || 'theme.map.studio-deco';
    cloned.assetOverrides = cloned.assetOverrides && typeof cloned.assetOverrides === 'object' ? cloned.assetOverrides : {};
    cloned.surfaceRegions = Array.isArray(cloned.surfaceRegions) ? cloned.surfaceRegions : [];
    cloned.openings = Array.isArray(cloned.openings) ? cloned.openings : [];
    cloned.assemblies = Array.isArray(cloned.assemblies) ? cloned.assemblies : [];
    cloned.sceneObjects = Array.isArray(cloned.sceneObjects) ? cloned.sceneObjects : [];
    cloned.metadata = {
      period: 'Custom Era',
      buildingType: 'Retrofit Floorplan',
      notes: '',
      ...(cloned.metadata || {}),
    };
    cloned.presentation = {
      showHazardOverlay: true,
      showGridLines: true,
      hazardOpacity: 0.38,
      boardTheme: 'art-deco-navy',
      ...(cloned.presentation || {}),
    };
    syncWallOpeningRefs(cloned);
    (cloned.assemblies || []).forEach((asm) => {
      if (asm.kind === 'bay_window' && !cloned.surfaceRegions.some((sr) => sr.associatedAssemblyId === asm.id)) {
        syncBayAssemblyInteriorSurface(cloned, asm);
      }
    });
    return cloned;
  }

  // Case 2: Raw factory preset format ({ id: 'FP..', layout: { ... } })
  if (rawDoc.layout && (rawDoc.blue || rawDoc.teal || rawDoc.start)) {
    return migrateFactoryPresetToV2(rawDoc, {
      id: options.forceNewId ? `map-${Date.now().toString(36)}` : undefined,
      isFactoryPreset: false,
    });
  }

  // Case 3: Legacy v1 exported map JSON ({ title, rows, cols, grid, sceneObjects })
  if (Array.isArray(rawDoc.grid)) {
    const rows = Number(rawDoc.rows) || rawDoc.grid.length || DEFAULT_ROWS;
    const cols = Number(rawDoc.cols) || rawDoc.grid[0]?.length || DEFAULT_COLS;
    const mapId = options.id || `map-${Date.now().toString(36)}`;
    const arch = migrateCellEdgesToArchitecture({
      mapId,
      rows,
      cols,
      legacyCells: rawDoc.grid,
      initialSceneObjects: Array.isArray(rawDoc.sceneObjects) ? rawDoc.sceneObjects : [],
    });

    const cleanGrid = Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols }, (__, c) => ({
        terrain: rawDoc.grid[r]?.[c]?.terrain || 'floor_wood',
        hazard: rawDoc.grid[r]?.[c]?.hazard || null,
        label: rawDoc.grid[r]?.[c]?.label || '',
      }))
    );

    const now = new Date().toISOString();
    const migratedDoc = {
      schemaVersion: MAP_SCHEMA_VERSION,
      id: mapId,
      name: rawDoc.title || rawDoc.name || 'Imported Legacy Floorplan',
      sourcePresetId: rawDoc.sourcePresetId || null,
      isFactoryPreset: false,
      archived: false,
      createdAt: now,
      updatedAt: now,
      metadata: {
        period: 'Migrated v1 Project',
        buildingType: 'Legacy Import',
        notes: 'Automatically migrated from v1 cell-edge map JSON.',
      },
      rows,
      cols,
      themeId: 'theme.map.studio-deco',
      assetOverrides: {},
      startCoord: arch.startCoord || null,
      grid: cleanGrid,
      surfaceRegions: [],
      walls: arch.walls,
      openings: arch.openings,
      assemblies: arch.assemblies,
      sceneObjects: arch.sceneObjects,
      presentation: {
        showHazardOverlay: true,
        showGridLines: true,
        boardTheme: 'art-deco-navy',
      },
      migrationReport: arch.report,
    };
    (migratedDoc.assemblies || []).forEach((asm) => {
      if (asm.kind === 'bay_window') syncBayAssemblyInteriorSurface(migratedDoc, asm);
    });
    return migratedDoc;
  }

  throw new Error('Unrecognised map JSON structure.');
}

let cachedFactoryMaps = null;

export function getFactoryFloorplanMaps() {
  if (!cachedFactoryMaps) {
    cachedFactoryMaps = FLOORPLAN_PRESETS.map((preset) =>
      migrateFactoryPresetToV2(preset, {
        id: `factory-${preset.id.toLowerCase()}`,
        isFactoryPreset: true,
      })
    );
  }
  return cachedFactoryMaps.map((m) => JSON.parse(JSON.stringify(m)));
}

export function getSeasonalFactoryMaps() {
  return makeSeasonalFactoryMaps(createBlankMapDocument);
}

export function getMigrationDiagnosticsReport() {
  const maps = getFactoryFloorplanMaps();
  return maps.map((m) => ({
    presetId: m.sourcePresetId,
    name: m.name,
    wallsCount: m.walls.length,
    openingsCount: m.openings.length,
    bayAssembliesCount: m.assemblies.length,
    sceneObjectsCount: m.sceneObjects.length,
    startCoord: m.startCoord ? formatCoordString(m.startCoord.r, m.startCoord.c) : null,
    report: m.migrationReport,
  }));
}
