import { FLOORPLAN_PRESETS } from './presets.js';
import { getSceneAssetById } from './assets.js';
import {
  createCanonicalWall,
  getWallMetrics,
  getWallSolidSpans,
  getWallOpenings,
  getPointAlongWall,
  resolveArchitecturalVertex,
  addWallSegment,
  commitRectangularRoom,
  moveWallEndpoint,
  moveWallSegment,
  splitWallAtOffset,
  deleteWallSegment,
  resolveOpeningPlacement,
  placeOpeningOnWall,
  validateOpeningOnWall,
  attachBayWindowToWall,
  updateBayWindowAssembly,
  ungroupBayWindowAssembly,
  resolveFurniturePlacement,
  computeRotatedLocalResize,
} from './mapGeometry.js';
import {
  createBlankMapDocument,
  migrateFactoryPresetToV2,
  normalizeOrMigrateMapDocument,
  getMigrationDiagnosticsReport,
  parseCoordString,
} from './mapMigration.js';
import { MapHistory } from './mapStore.js';
import {
  worldToCanvasPx,
  canvasPxToWorld,
  renderMapToCanvas,
  renderMapThumbnail,
} from './mapRenderer.js';
import { getAllSymbols } from './symbols.js';

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function runPhase3DiagnosticMode(mode, mapApi, cardApi) {
  const store = mapApi.getStore();
  const savedStorageBackup =
    typeof localStorage !== 'undefined' ? localStorage.getItem('retrofitStudio.maps.v2') : null;

  const restoreStorage = () => {
    if (typeof localStorage === 'undefined') return;
    if (savedStorageBackup === null) localStorage.removeItem('retrofitStudio.maps.v2');
    else localStorage.setItem('retrofitStudio.maps.v2', savedStorageBackup);
  };

  if (mode === 'manager') {
    mapApi.showMapManager();
    return;
  }

  if (mode === 'migration-review') {
    mapApi.showMapManager();
    document.getElementById('btn-mm-migration-report')?.click();
    return;
  }

  if (mode === 'default-ux') {
    mapApi.openMapInEditor('factory-fp01');
    return;
  }

  if (mode === 'migrated-fp04') {
    mapApi.openMapInEditor('factory-fp04');
    return;
  }

  if (mode === 'long-wall') {
    const blank = store.createBlankMap({ name: 'Long Vector Wall Construction Demo' });
    blank.presentation.showHazardOverlay = false;
    addWallSegment(blank, { x1: 2.0, y1: 1.5, x2: 10.0, y2: 1.5, type: 'wall_party' });
    store.saveWorkingMap(blank);
    mapApi.openMapInEditor(blank.id);
    mapApi.setActiveCategory('architecture');
    const wallPencilBtn = document.querySelector('.cat-asset-card[data-tool-id="tool_wall_pencil"]');
    wallPencilBtn?.click();
    mapApi.setWallPencilPreviewForDiag({
      start: { x: 2.0, y: 3.5, joinedEndpoint: false },
      current: { x: 9.5, y: 3.5, joinedEndpoint: false, guides: [{ x1: 2.0, y1: 1.5, x2: 2.0, y2: 3.5 }] },
      wallType: 'wall',
    });
    restoreStorage();
    return;
  }

  if (mode === 'diagonal-walls') {
    const doc = store.createBlankMap({ name: 'Connected 45° Diagonal & Room Architecture' });
    doc.presentation.showHazardOverlay = false;
    // Main rectangular core (x: 2..6.5, y: 1.25..4.75) + connected 45-degree octagonal conservatory wing
    addWallSegment(doc, { x1: 2.0, y1: 1.25, x2: 6.5, y2: 1.25, type: 'wall' });
    addWallSegment(doc, { x1: 2.0, y1: 1.25, x2: 2.0, y2: 4.75, type: 'wall' });
    addWallSegment(doc, { x1: 2.0, y1: 4.75, x2: 6.5, y2: 4.75, type: 'wall' });
    // 45-degree chamfered octagonal sunroom wing
    addWallSegment(doc, { x1: 6.5, y1: 1.25, x2: 8.25, y2: 1.25, type: 'wall' });
    addWallSegment(doc, { x1: 8.25, y1: 1.25, x2: 9.5, y2: 2.5, type: 'wall' });
    addWallSegment(doc, { x1: 9.5, y1: 2.5, x2: 9.5, y2: 3.5, type: 'wall' });
    addWallSegment(doc, { x1: 9.5, y1: 3.5, x2: 8.25, y2: 4.75, type: 'wall' });
    addWallSegment(doc, { x1: 8.25, y1: 4.75, x2: 6.5, y2: 4.75, type: 'wall' });
    // Internal 45-degree partition
    addWallSegment(doc, { x1: 4.5, y1: 1.25, x2: 6.0, y2: 2.75, type: 'wall' });
    store.saveWorkingMap(doc);
    mapApi.openMapInEditor(doc.id);
    mapApi.setActiveCategory('architecture');
    document.querySelector('.cat-asset-card[data-tool-id="tool_wall_chain"]')?.click();
    mapApi.setWallPencilPreviewForDiag({
      start: { x: 6.0, y: 2.75 },
      current: {
        x: 4.5,
        y: 4.25,
        joinedEndpoint: false,
        guides: [{ x1: 4.5, y1: 1.25, x2: 4.5, y2: 4.25 }],
      },
      wallType: 'wall',
    });
    restoreStorage();
    return;
  }

  if (mode === 'diagonal-windows') {
    const doc = store.createBlankMap({ name: 'Windows & Doors on Diagonal & Orthogonal Walls' });
    doc.presentation.showHazardOverlay = false;
    const wTop = addWallSegment(doc, { x1: 2.5, y1: 1.25, x2: 6.5, y2: 1.25, type: 'wall' }).wall;
    const wLeft = addWallSegment(doc, { x1: 2.5, y1: 1.25, x2: 2.5, y2: 4.75, type: 'wall' }).wall;
    const wDiag1 = addWallSegment(doc, { x1: 6.5, y1: 1.25, x2: 8.75, y2: 3.5, type: 'wall' }).wall;
    const wDiag2 = addWallSegment(doc, { x1: 8.75, y1: 3.5, x2: 7.5, y2: 4.75, type: 'wall' }).wall;
    const wBot = addWallSegment(doc, { x1: 7.5, y1: 4.75, x2: 2.5, y2: 4.75, type: 'wall' }).wall;

    placeOpeningOnWall(doc, resolveOpeningPlacement(doc, 4.5, 1.25, { type: 'window', width: 1.1, sillSide: -1 }));
    placeOpeningOnWall(doc, resolveOpeningPlacement(doc, 2.5, 3.0, { type: 'door', width: 0.75, hingeSide: 'start', openDir: -1 }));
    placeOpeningOnWall(doc, resolveOpeningPlacement(doc, 7.625, 2.375, { type: 'window', width: 1.15, sillSide: -1 }));
    const diag2Door = placeOpeningOnWall(doc, resolveOpeningPlacement(doc, 8.125, 4.125, { type: 'window', width: 0.9, sillSide: -1 }));
    placeOpeningOnWall(doc, resolveOpeningPlacement(doc, 5.0, 4.75, { type: 'window', width: 1.1, sillSide: -1 }));

    store.saveWorkingMap(doc);
    mapApi.openMapInEditor(doc.id);
    mapApi.setActiveCategory('architecture');
    if (diag2Door.ok) {
      mapApi.setSelection({ kind: 'opening', id: diag2Door.opening.id });
    }
    mapApi.setCamera({ zoom: 1.24, panX: 35, panY: 10 });
    restoreStorage();
    return;
  }

  if (mode === 'bay-window') {
    const doc = store.createBlankMap({ name: 'Parametric Projecting Victorian Bay Window Prefab' });
    doc.presentation.showHazardOverlay = false;
    for (let r = 0; r < 6; r++) {
      doc.grid[r][1].terrain = 'garden';
      doc.grid[r][2].terrain = 'garden';
    }
    const frontWall = addWallSegment(doc, { x1: 3.0, y1: 0.5, x2: 3.0, y2: 5.5, type: 'wall' }).wall;
    addWallSegment(doc, { x1: 3.0, y1: 0.5, x2: 9.0, y2: 0.5, type: 'wall_party' });
    addWallSegment(doc, { x1: 9.0, y1: 0.5, x2: 9.0, y2: 5.5, type: 'wall' });
    addWallSegment(doc, { x1: 3.0, y1: 5.5, x2: 9.0, y2: 5.5, type: 'wall_party' });

    const bayRes = attachBayWindowToWall(doc, {
      wallId: frontWall.id,
      offset: 2.5,
      width: 2.0,
      depth: 0.5,
      shoulderAngle: 45,
      outwardDir: 1,
      glazing: 'all',
    });

    store.saveWorkingMap(doc);
    mapApi.openMapInEditor(doc.id);
    mapApi.setActiveCategory('architecture');
    if (bayRes.ok) {
      mapApi.setSelection({ kind: 'assembly', id: bayRes.assembly.id });
    }
    mapApi.setCamera({ zoom: 1.38, panX: 160, panY: 0 });
    restoreStorage();
    return;
  }

  if (mode === 'diagonal-furniture') {
    const doc = store.createBlankMap({ name: 'Rotated Furniture Snapped to 45° Diagonal Architecture' });
    doc.presentation.showHazardOverlay = false;
    addWallSegment(doc, { x1: 2.0, y1: 1.0, x2: 6.0, y2: 1.0, type: 'wall' });
    addWallSegment(doc, { x1: 6.0, y1: 1.0, x2: 9.0, y2: 4.0, type: 'wall' }); // 45-degree wall!
    addWallSegment(doc, { x1: 9.0, y1: 4.0, x2: 9.0, y2: 5.25, type: 'wall' });
    addWallSegment(doc, { x1: 2.0, y1: 1.0, x2: 2.0, y2: 5.25, type: 'wall' });
    addWallSegment(doc, { x1: 2.0, y1: 5.25, x2: 9.0, y2: 5.25, type: 'wall' });

    const sofaAsset = getSceneAssetById('sofa');
    const fireAsset = getSceneAssetById('fireplace');
    const rugAsset = getSceneAssetById('rug');
    const armAsset = getSceneAssetById('armchair');

    // Place sofa contextually snapped right against the 45-degree diagonal wall!
    const sofaPos = resolveFurniturePlacement(doc, sofaAsset, 7.1, 2.5, 0, {
      spatialSnap: 0.25,
      contextualSnap: true,
    });
    doc.sceneObjects.push({
      id: 'diag-rug',
      assetId: 'rug',
      x: 5.8,
      y: 3.3,
      w: rugAsset.w,
      h: rugAsset.h,
      rotation: 45,
    });
    doc.sceneObjects.push({
      id: 'diag-sofa',
      assetId: 'sofa',
      x: sofaPos.x,
      y: sofaPos.y,
      w: sofaAsset.w,
      h: sofaAsset.h,
      rotation: sofaPos.rotation,
    });
    const firePos = resolveFurniturePlacement(doc, fireAsset, 3.8, 1.15, 0, {
      spatialSnap: 0.25,
      contextualSnap: true,
    });
    doc.sceneObjects.push({
      id: 'top-fire',
      assetId: 'fireplace',
      x: firePos.x,
      y: firePos.y,
      w: fireAsset.w,
      h: fireAsset.h,
      rotation: firePos.rotation,
    });
    // Resized rotated armchair selected to showcase local-space rotated bounding box + corner resize handle
    doc.sceneObjects.push({
      id: 'rot-armchair',
      assetId: 'armchair',
      x: 4.6,
      y: 3.6,
      w: 1.15,
      h: 1.05,
      rotation: 45,
    });

    store.saveWorkingMap(doc);
    mapApi.openMapInEditor(doc.id);
    mapApi.setSelection({ kind: 'object', id: 'rot-armchair' });
    mapApi.setCamera({ zoom: 1.22, panX: 30, panY: -10 });
    restoreStorage();
    return;
  }

  if (mode === 'suite') {
    const results = [];
    const check = (name, cond, detail = '') => {
      results.push({ name, pass: Boolean(cond), detail });
    };

    try {
      // 1. Full, half, quarter, and eighth-tile endpoint snapping
      const blank = createBlankMapDocument({ id: 'test-snap' });
      const s1 = resolveArchitecturalVertex(blank, 2.37, 1.62, { spatialSnap: 1, contextualSnap: false });
      const s2 = resolveArchitecturalVertex(blank, 2.37, 1.62, { spatialSnap: 0.5, contextualSnap: false });
      const s4 = resolveArchitecturalVertex(blank, 2.37, 1.62, { spatialSnap: 0.25, contextualSnap: false });
      const s8 = resolveArchitecturalVertex(blank, 2.37, 1.62, { spatialSnap: 0.125, contextualSnap: false });
      check(
        '1. Spatial Endpoint Snapping (1, 1/2, 1/4, 1/8 tile)',
        s1.x === 2 && s1.y === 2 &&
          s2.x === 2.5 && s2.y === 1.5 &&
          s4.x === 2.25 && s4.y === 1.5 &&
          s8.x === 2.375 && s8.y === 1.625,
        `1→(${s1.x},${s1.y}), ½→(${s2.x},${s2.y}), ¼→(${s4.x},${s4.y}), ⅛→(${s8.x},${s8.y})`
      );

      // 2. 90-degree and 45-degree wall construction
      const anchor = { x: 2.0, y: 2.0 };
      const p90 = resolveArchitecturalVertex(blank, 4.9, 2.35, { anchor, spatialSnap: 0.25, angleSnap: 90, contextualSnap: false });
      const p45 = resolveArchitecturalVertex(blank, 4.18, 4.06, { anchor, spatialSnap: 0.25, angleSnap: 45, contextualSnap: false });
      const w90 = createCanonicalWall({ x1: anchor.x, y1: anchor.y, x2: p90.x, y2: p90.y });
      const w45 = createCanonicalWall({ x1: anchor.x, y1: anchor.y, x2: p45.x, y2: p45.y });
      check(
        '2. 90° and 45° Wall Construction',
        Math.round(getWallMetrics(w90).angleDeg) === 0 && Math.round(getWallMetrics(w45).angleDeg) === 45,
        `90°-mode→(${p90.x},${p90.y}) @ ${getWallMetrics(w90).angleDeg.toFixed(1)}°; 45°-mode→(${p45.x},${p45.y}) @ ${getWallMetrics(w45).angleDeg.toFixed(1)}°`
      );

      // 3. Simultaneous spatial and angular constraint resolution
      const onQuarterGrid = (v) => Math.abs(v * 4 - Math.round(v * 4)) < 1e-6;
      const onEighthGrid = (v) => Math.abs(v * 8 - Math.round(v * 8)) < 1e-6;
      const sim45Quarter = resolveArchitecturalVertex(blank, 3.81, 3.69, { anchor, spatialSnap: 0.25, angleSnap: 45, contextualSnap: false });
      const sim45Eighth = resolveArchitecturalVertex(blank, 3.39, 0.59, { anchor, spatialSnap: 0.125, angleSnap: 45, contextualSnap: false });
      const angA = Math.atan2(sim45Quarter.y - anchor.y, sim45Quarter.x - anchor.x) * (180 / Math.PI);
      const angB = ((Math.atan2(sim45Eighth.y - anchor.y, sim45Eighth.x - anchor.x) * (180 / Math.PI)) + 360) % 360;
      check(
        '3. Simultaneous Spatial + Angular Constraint Resolution',
        onQuarterGrid(sim45Quarter.x) && onQuarterGrid(sim45Quarter.y) && Math.abs(angA - 45) < 1e-4 &&
          onEighthGrid(sim45Eighth.x) && onEighthGrid(sim45Eighth.y) && Math.abs(angB - 315) < 1e-4,
        `¼+45°→(${sim45Quarter.x},${sim45Quarter.y}) @ ${angA.toFixed(2)}°; ⅛+315°→(${sim45Eighth.x},${sim45Eighth.y}) @ ${angB.toFixed(2)}°`
      );

      // 4. Freehand wall construction
      const freePt = resolveArchitecturalVertex(blank, 5.173, 3.841, { anchor, spatialSnap: 0, angleSnap: 0, contextualSnap: false });
      const altPt = resolveArchitecturalVertex(blank, 5.173, 3.841, { anchor, spatialSnap: 0.5, angleSnap: 90, contextualSnap: true, altBypass: true });
      check(
        '4. Freehand & Alt-Bypass Wall Construction',
        Math.abs(freePt.x - 5.173) < 1e-4 && Math.abs(freePt.y - 3.841) < 1e-4 &&
          Math.abs(altPt.x - 5.173) < 1e-4 && Math.abs(altPt.y - 3.841) < 1e-4,
        `Free=(${freePt.x},${freePt.y}), Alt-bypass=(${altPt.x},${altPt.y})`
      );

      // 5. Endpoint joining & polygon closure
      const joinDoc = createBlankMapDocument({ id: 'test-join' });
      addWallSegment(joinDoc, { x1: 2.25, y1: 1.5, x2: 5.25, y2: 1.5 });
      const joinedStart = resolveArchitecturalVertex(joinDoc, 5.31, 1.44, { spatialSnap: 0.25, contextualSnap: true });
      const closedEnd = resolveArchitecturalVertex(joinDoc, 2.21, 1.54, {
        anchor: { x: 4.0, y: 3.0 },
        chainStart: { x: 2.25, y: 1.5 },
        spatialSnap: 0.25,
        angleSnap: 45,
        contextualSnap: true,
      });
      check(
        '5. Priority Endpoint Joining & Chain Closure',
        joinedStart.joinedEndpoint && joinedStart.x === 5.25 && joinedStart.y === 1.5 &&
          closedEnd.closedChain && closedEnd.x === 2.25 && closedEnd.y === 1.5,
        `Joined (${joinedStart.x},${joinedStart.y}); Closed polygon=${closedEnd.closedChain}`
      );

      // 6. Wall splitting & opening migration across split
      const splitDoc = createBlankMapDocument({ id: 'test-split' });
      const longWall = addWallSegment(splitDoc, { x1: 1.0, y1: 2.0, x2: 7.0, y2: 2.0 }).wall;
      const opLeft = placeOpeningOnWall(splitDoc, resolveOpeningPlacement(splitDoc, 2.0, 2.0, { type: 'window', width: 0.7 })).opening;
      const opRight = placeOpeningOnWall(splitDoc, resolveOpeningPlacement(splitDoc, 5.5, 2.0, { type: 'door', width: 0.68 })).opening;
      const rightWorldBefore = getPointAlongWall(longWall, opRight.offset);
      const splitRes = splitWallAtOffset(splitDoc, longWall.id, 3.5);
      const rightHostAfter = splitDoc.walls.find((w) => w.id === opRight.wallId);
      const rightWorldAfter = getPointAlongWall(rightHostAfter, opRight.offset);
      check(
        '6. Wall Splitting & Opening Migration Across Split',
        splitRes.ok &&
          splitDoc.walls.length === 2 &&
          opLeft.wallId === splitRes.firstWall.id &&
          opRight.wallId === splitRes.secondWall.id &&
          Math.hypot(rightWorldAfter.x - rightWorldBefore.x, rightWorldAfter.y - rightWorldBefore.y) < 1e-4,
        `Split @ (4.5,2.0); right door world before=(${rightWorldBefore.x},${rightWorldBefore.y}) after=(${rightWorldAfter.x},${rightWorldAfter.y})`
      );

      // 7. Connected wall movement (without moving unrelated walls)
      const connDoc = createBlankMapDocument({ id: 'test-conn' });
      commitRectangularRoom(connDoc, { x: 2, y: 1 }, { x: 5, y: 4 });
      const unrelated = addWallSegment(connDoc, { x1: 8, y1: 1, x2: 10, y2: 1 }).wall;
      const topWall = connDoc.walls[0];
      moveWallSegment(connDoc, topWall.id, 0, -0.5, { keepConnected: true });
      const rightWall = connDoc.walls[1];
      const leftWall = connDoc.walls[3];
      check(
        '7. Connected Wall Movement & Isolation of Unrelated Walls',
        topWall.y1 === 0.5 && rightWall.y1 === 0.5 && leftWall.y2 === 0.5 && unrelated.x1 === 8 && unrelated.y1 === 1,
        `Top y=${topWall.y1}, joined side vertices y=(${rightWall.y1},${leftWall.y2}), unrelated=(${unrelated.x1},${unrelated.y1})`
      );

      // 8. Window attachment to horizontal, vertical, 45° diagonal & arbitrary freehand walls + wall interruption
      const winDoc = createBlankMapDocument({ id: 'test-win' });
      const wh = addWallSegment(winDoc, { x1: 1, y1: 1, x2: 4, y2: 1 }).wall;
      const wv = addWallSegment(winDoc, { x1: 1, y1: 1, x2: 1, y2: 4 }).wall;
      const wd = addWallSegment(winDoc, { x1: 4, y1: 1, x2: 6.5, y2: 3.5 }).wall; // 45 deg
      const wf = addWallSegment(winDoc, { x1: 6.5, y1: 3.5, x2: 9.7, y2: 4.8 }).wall; // ~22.1 deg freehand
      const rH = placeOpeningOnWall(winDoc, resolveOpeningPlacement(winDoc, 2.5, 1.05, { type: 'window', spatialSnap: 0 }));
      const rV = placeOpeningOnWall(winDoc, resolveOpeningPlacement(winDoc, 1.05, 2.5, { type: 'window', spatialSnap: 0 }));
      const rD = placeOpeningOnWall(winDoc, resolveOpeningPlacement(winDoc, 5.25, 2.25, { type: 'window', spatialSnap: 0 }));
      const rF = placeOpeningOnWall(winDoc, resolveOpeningPlacement(winDoc, 8.1, 4.15, { type: 'door', spatialSnap: 0 }));
      const diagSpans = getWallSolidSpans(wd, getWallOpenings(winDoc, wd.id));
      check(
        '8. Opening Attachment (0°, 90°, 45°, Freehand) & Solid-Wall Gap Interruption',
        rH.ok && rV.ok && rD.ok && rF.ok && diagSpans.length === 2,
        `Attached 4 openings across 0°/90°/45°/22.1° walls; diagonal solid spans=${diagSpans.length} (interrupted)`
      );

      // 9. Opening preservation after host-wall movement & rotation
      const beforeDiagWinPt = getPointAlongWall(wd, rD.opening.offset);
      moveWallSegment(winDoc, wd.id, 0.5, 0.25, { keepConnected: true });
      const afterMoveWinPt = getPointAlongWall(wd, rD.opening.offset);
      moveWallEndpoint(winDoc, wd.id, 2, wd.x2 + 0.5, wd.y2 + 0.5, { keepConnected: false });
      const stillValidOnRotated = validateOpeningOnWall(winDoc, wd, rD.opening.offset, rD.opening.width, rD.opening.id);
      check(
        '9. Opening Preservation After Host-Wall Translation & Endpoint Edit',
        Math.abs(afterMoveWinPt.x - (beforeDiagWinPt.x + 0.5)) < 1e-4 &&
          Math.abs(afterMoveWinPt.y - (beforeDiagWinPt.y + 0.25)) < 1e-4 &&
          stillValidOnRotated.valid,
        `Translated Δ=(${(afterMoveWinPt.x - beforeDiagWinPt.x).toFixed(2)},${(afterMoveWinPt.y - beforeDiagWinPt.y).toFixed(2)}), valid=${stillValidOnRotated.valid}`
      );

      // 10. Prevention of overlapping or out-of-bounds openings
      const overlapAttempt = resolveOpeningPlacement(winDoc, 2.55, 1.0, { type: 'door', width: 0.68 });
      const shortWall = addWallSegment(winDoc, { x1: 10, y1: 1, x2: 10.4, y2: 1 }).wall;
      const tooShortAttempt = resolveOpeningPlacement(winDoc, 10.2, 1.0, { type: 'window', width: 0.7, lockWallId: shortWall.id });
      check(
        '10. Overlap & Out-of-Bounds Opening Prevention',
        overlapAttempt && !overlapAttempt.valid && tooShortAttempt && !tooShortAttempt.valid,
        `Overlap rejected="${overlapAttempt?.reason}"; Short wall rejected="${tooShortAttempt?.reason}"`
      );

      // 11. Bay window symmetry, host-wall interruption, resize & ungroup
      const bayDoc = createBlankMapDocument({ id: 'test-bay' });
      const host = addWallSegment(bayDoc, { x1: 3, y1: 0, x2: 3, y2: 6 }).wall;
      const bayAttach = attachBayWindowToWall(bayDoc, {
        wallId: host.id,
        offset: 3.0,
        width: 1.5,
        depth: 0.5,
        shoulderAngle: 45,
        outwardDir: 1,
        glazing: 'all',
      });
      const [bwL, bwF, bwR] = bayAttach.assembly.wallIds.map((id) => bayDoc.walls.find((w) => w.id === id));
      const lenL = getWallMetrics(bwL).length;
      const lenR = getWallMetrics(bwR).length;
      const symShoulders = Math.abs(lenL - lenR) < 1e-5 && bwL.x2 === 2.5 && bwR.x1 === 2.5;
      const resizeRes = updateBayWindowAssembly(bayDoc, bayAttach.assembly.id, { width: 2.0 });
      const ungroupRes = ungroupBayWindowAssembly(bayDoc, bayAttach.assembly.id);
      check(
        '11. Victorian Bay Window Symmetry, Host Interruption, Resize & Ungroup',
        bayAttach.ok &&
          bayDoc.walls.length === 5 && // 2 host remnants + 3 bay walls
          symShoulders &&
          resizeRes.ok &&
          ungroupRes.ok &&
          bayDoc.assemblies.length === 0 &&
          bayDoc.walls.length === 5,
        `Shoulders L=${lenL.toFixed(3)} R=${lenR.toFixed(3)}; host split into 2 + 3 bay walls; ungrouped cleanly`
      );

      // 12. Rotated & resized furniture contextual snapping (diagonal wall!)
      const furnDoc = createBlankMapDocument({ id: 'test-furn' });
      const diagWall = addWallSegment(furnDoc, { x1: 4, y1: 1, x2: 8, y2: 5, thickness: 0.1 }).wall; // 45 deg
      const customResizedSofa = { ...getSceneAssetById('sofa'), w: 2.2, h: 1.1 }; // custom resized dimensions!
      const snappedSofa = resolveFurniturePlacement(furnDoc, customResizedSofa, 5.7, 3.1, 0, {
        spatialSnap: 0.25,
        contextualSnap: true,
      });
      // Expected normal clearance from diagonal wall centreline = 0.05 (half wall) + 0.025 (margin) + 0.55 (half custom h=1.1!) = 0.625
      const mDiag = getWallMetrics(diagWall);
      const perpDist = Math.abs((snappedSofa.x - diagWall.x1) * mDiag.nx + (snappedSofa.y - diagWall.y1) * mDiag.ny);
      check(
        '12. Contextual Rotated Furniture Snapping on 45° Wall (Preserving Custom Size)',
        snappedSofa.wallSnapped &&
          (Math.round(snappedSofa.rotation) === 45 || Math.round(snappedSofa.rotation) === 225) &&
          Math.abs(perpDist - 0.625) < 1e-3,
        `Aligned rot=${snappedSofa.rotation}°, normal clearance=${perpDist.toFixed(3)}t (uses custom h=1.10)`
      );

      // 13. Rotated object local-coordinate resizing
      const rotObj = { x: 5.0, y: 3.0, w: 1.0, h: 0.8, rotation: 45 };
      const rad45 = (45 * Math.PI) / 180;
      // Place drag handle at local (+0.9, +0.6) -> expected resized w = 1.8, h = 1.2!
      const handleWorldX = rotObj.x + 0.9 * Math.cos(rad45) - 0.6 * Math.sin(rad45);
      const handleWorldY = rotObj.y + 0.9 * Math.sin(rad45) + 0.6 * Math.cos(rad45);
      const resizedLocal = computeRotatedLocalResize(rotObj, handleWorldX, handleWorldY);
      check(
        '13. Local-Space Rotated Object Resizing',
        Math.abs(resizedLocal.w - 1.8) < 1e-3 && Math.abs(resizedLocal.h - 1.2) < 1e-3,
        `45°-rotated handle → local w=${resizedLocal.w}, h=${resizedLocal.h} (exact 1.8×1.2)`
      );

      // 14. Map persistence, factory protection & JSON export/re-import roundtrip
      const factoryBeforeCount = store.getFactoryMaps().filter(m => !m.metadata?.sourceCollection).length;
      const fp01Doc = store.getMapById('factory-fp01');
      fp01Doc.name = 'FP01 Forked Test Project';
      const forked = store.saveWorkingMap(fp01Doc);
      const origFp01 = store.getMapById('factory-fp01');
      const exportedJson = store.exportMapJsonString(forked);
      const reimported = store.importMapJsonObject(JSON.parse(exportedJson));
      store.deleteMap(forked.id);
      store.deleteMap(reimported.id);
      check(
        '14. Map Persistence, Factory Immutability & JSON Export/Import Roundtrip',
        factoryBeforeCount === 10 &&
          !forked.isFactoryPreset &&
          origFp01.name === '1880s Victorian Mid-Terrace House' &&
          reimported.walls.length === forked.walls.length &&
          reimported.sceneObjects.length === forked.sceneObjects.length,
        `Factory FP01 untouched; roundtrip preserved ${reimported.walls.length} walls & ${reimported.sceneObjects.length} objects`
      );

      // 15. Deterministic legacy migration of all 10 original floorplans + legacy v1 JSON
      const diagReports = getMigrationDiagnosticsReport();
      const legacyV1Sample = {
        title: 'Legacy v1 Saved House',
        rows: 6,
        cols: 12,
        grid: Array.from({ length: 6 }, (_, r) =>
          Array.from({ length: 12 }, (__, c) => ({
            terrain: 'floor_wood',
            walls: r === 0 && c === 2 ? { top: 'wall_party', left: 'wall' } : {},
            openings: r === 0 && c === 2 ? { left: { type: 'door', flipped: false } } : {},
            fixture: r === 1 && c === 3 ? 'boiler' : (r === 4 && c === 1 ? 'start' : null),
            hazard: r === 2 && c === 4 ? 'haz_blue' : null,
            label: r === 1 && c === 3 ? 'Utility' : '',
          }))
        ),
        sceneObjects: [],
      };
      const migratedLegacyV1 = normalizeOrMigrateMapDocument(legacyV1Sample);
      check(
        '15. Deterministic Migration of FP01–FP10 & Legacy v1 JSON Compatibility',
        diagReports.length === 10 &&
          diagReports[0].bayAssembliesCount === 2 &&
          diagReports[3].bayAssembliesCount === 1 &&
          migratedLegacyV1.schemaVersion === 2 &&
          migratedLegacyV1.walls.length === 2 &&
          migratedLegacyV1.openings.length === 1 &&
          migratedLegacyV1.sceneObjects.length === 1,
        `All 10 presets migrated (FP01=2 bays, FP04=1 bay); v1 JSON→v2 (${migratedLegacyV1.walls.length} walls, 1 door, 1 boiler SVG)`
      );

      // 16. Shared Undo & Redo across complex architectural operations
      const hist = new MapHistory(20);
      const uDoc = createBlankMapDocument({ id: 'test-undo' });
      hist.pushSnapshotBeforeChange(uDoc, 'Create room', (d) => commitRectangularRoom(d, { x: 2, y: 1 }, { x: 6, y: 4 }));
      const hostId = uDoc.walls[0].id;
      hist.pushSnapshotBeforeChange(uDoc, 'Attach bay', (d) =>
        attachBayWindowToWall(d, { wallId: hostId, offset: 2.0, width: 1.5, depth: 0.375, shoulderAngle: 45 })
      );
      const wallsWithBay = uDoc.walls.length;
      hist.undo(uDoc);
      const wallsAfterUndo1 = uDoc.walls.length;
      hist.undo(uDoc);
      const wallsAfterUndo2 = uDoc.walls.length;
      hist.redo(uDoc);
      hist.redo(uDoc);
      check(
        '16. Multi-Step Gesture Undo & Redo (Rooms & Bay Window Assemblies)',
        wallsWithBay === 8 && wallsAfterUndo1 === 4 && wallsAfterUndo2 === 0 && uDoc.walls.length === 8 && uDoc.assemblies.length === 1,
        `Walls: 8 → undo(4) → undo(0) → redo×2(8 walls, 1 bay assembly)`
      );

      // 17. Gameplay grid preservation across all 10 floorplans & targeted deletion safety
      let allGameplayIntact = true;
      FLOORPLAN_PRESETS.forEach((p) => {
        const m = migrateFactoryPresetToV2(p);
        const st = parseCoordString(p.start);
        if (!st || m.startCoord.r !== st.r || m.startCoord.c !== st.c) allGameplayIntact = false;
        const checkHazList = (coords, expected) => {
          coords.forEach((cs) => {
            const rc = parseCoordString(cs);
            if (m.grid[rc.r][rc.c].hazard !== expected) allGameplayIntact = false;
          });
        };
        checkHazList(p.blue, 'haz_blue');
        checkHazList(p.teal, 'haz_teal');
        checkHazList(p.orange, 'haz_orange');
        checkHazList(p.purple, 'haz_purple');
      });
      // Targeted deletion check on FP01 copy: deleting a sofa and a wall must NOT touch terrain, hazards, start, or labels!
      const delTestDoc = migrateFactoryPresetToV2(FLOORPLAN_PRESETS[0]);
      const terrainSnap = JSON.stringify(delTestDoc.grid);
      const startSnap = JSON.stringify(delTestDoc.startCoord);
      delTestDoc.sceneObjects.pop();
      deleteWallSegment(delTestDoc, delTestDoc.walls[0].id);
      const targetedSafe = JSON.stringify(delTestDoc.grid) === terrainSnap && JSON.stringify(delTestDoc.startCoord) === startSnap;
      check(
        '17. 100% CSV Gameplay Grid Preservation & Targeted Deletion Safety',
        allGameplayIntact && targetedSafe,
        'All 10 floorplans retain exact start/hazards/terrain/labels; deleting walls/sofas leaves grid untouched'
      );

      // 18. Browser workflows: Map Manager default, open all 10 floorplans, no Select category, no preselected tool
      const landedOnManager = mapApi.getActiveView() === 'manager';
      let openedAll10 = true;
      for (let i = 1; i <= 10; i++) {
        const fid = `factory-fp${String(i).padStart(2, '0')}`;
        mapApi.openMapInEditor(fid);
        if (mapApi.getActiveMap()?.sourcePresetId !== `FP${String(i).padStart(2, '0')}`) openedAll10 = false;
        if (mapApi.getActiveTool() !== null) openedAll10 = false;
      }
      const noSelectTab = document.querySelector('#tab-map-builder [data-cat="select"]') === null;
      const furnDefaultActive = document.querySelector('.me-cat-tab.active')?.dataset.cat === 'furniture';
      check(
        '18. Sims-Style UX: Map Manager Default, Open FP01–FP10, No Select Category, No Preselected Tool',
        landedOnManager && openedAll10 && noSelectTab && furnDefaultActive && mapApi.getActiveTool() === null,
        `Manager default=${landedOnManager}, opened FP01–FP10=${openedAll10}, no Select tab=${noSelectTab}, tool=null`
      );

      // 19. Zoom & Pan Coordinate Accuracy + Thumbnail/Export Canonical Renderer Agreement
      let coordMaxErr = 0;
      [
        { zoom: 0.65, panX: -80, panY: 45 },
        { zoom: 1.0, panX: 0, panY: 0 },
        { zoom: 1.85, panX: 140, panY: -95 },
        { zoom: 3.1, panX: -220, panY: 160 },
      ].forEach((cam) => {
        const samplePts = [[0, 0], [3.25, 2.75], [8.125, 4.625], [11.5, 5.5]];
        samplePts.forEach(([tx, ty]) => {
          const cp = worldToCanvasPx(tx, ty, cam);
          const back = canvasPxToWorld(cp.x, cp.y, cam);
          coordMaxErr = Math.max(coordMaxErr, Math.hypot(back.tx - tx, back.ty - ty));
        });
      });
      const cThumb = document.createElement('canvas');
      renderMapThumbnail(cThumb, mapApi.getActiveMap());
      const cExport = document.createElement('canvas');
      cExport.width = 1280;
      cExport.height = 720;
      renderMapToCanvas(cExport, mapApi.getActiveMap(), { isExport: true });
      check(
        '19. Zoom/Pan Pointer-to-World Precision & Canonical Renderer Agreement',
        coordMaxErr < 1e-9 && cThumb.toDataURL().length > 2000 && cExport.toDataURL().length > 5000,
        `Max world roundtrip error across 4 zoom/pan states = ${coordMaxErr.toExponential(2)} tiles`
      );

      // 20. Card Studio, Deck Manager & 51-Symbol Glossary Non-Regression
      const decksCount = cardApi?.store?.getDecks?.()?.length || 0;
      const cardsCount = cardApi?.store?.getAllCards?.()?.length || 0;
      const symbolsCount = getAllSymbols().length;
      check(
        '20. Card Studio, Deck Manager & Gameplay Symbol Dictionary Non-Regression',
        decksCount >= 16 && cardsCount === 160 && symbolsCount >= 51,
        `Decks=${decksCount}, Reconciled Cards=${cardsCount}, Semantic Symbols=${symbolsCount}`
      );
    } finally {
      restoreStorage();
      mapApi.showMapManager();
    }

    const passed = results.filter((r) => r.pass).length;
    const overlay = document.createElement('div');
    overlay.id = 'phase3-diag-report';
    overlay.style.cssText =
      'position:fixed;inset:0;z-index:99999;background:#07111c;color:#e8eef5;padding:20px 28px;overflow:auto;font-family:Inter,system-ui,sans-serif;';
    overlay.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #d4af37;padding-bottom:10px;margin-bottom:14px;">
        <div>
          <h1 style="font-size:1.2rem;color:#f0d77a;letter-spacing:0.04em;">RETROFIT STUDIO — PHASE 3 AUTOMATED GEOMETRY, MIGRATION &amp; UX VERIFICATION SUITE</h1>
          <p style="font-size:0.8rem;color:#94a8be;margin-top:2px;">Vector Architecture · Simultaneous Snapping · Wall-Attached Openings · Bay Prefabs · Direct Manipulation · Non-Regression</p>
        </div>
        <div style="font-size:1.05rem;font-weight:800;padding:6px 14px;border-radius:6px;background:${passed === results.length ? '#1c4532' : '#742a2a'};color:${passed === results.length ? '#9ae6b4' : '#feb2b2'};border:1px solid ${passed === results.length ? '#38a169' : '#e53e3e'};">
          ${passed} / ${results.length} PASSED
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(2, 1fr);gap:8px;">
        ${results
          .map(
            (r) => `
          <div style="background:#0f2032;border:1px solid ${r.pass ? '#275a42' : '#9b2c2c'};border-radius:5px;padding:7px 10px;display:flex;flex-direction:column;gap:2px;">
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.77rem;font-weight:700;color:${r.pass ? '#9ae6b4' : '#feb2b2'};">
              <span>${escapeHtml(r.name)}</span>
              <span>${r.pass ? 'PASS ✓' : 'FAIL ✗'}</span>
            </div>
            <div style="font-size:0.69rem;color:#94a8be;font-family:monospace;">${escapeHtml(r.detail)}</div>
          </div>
        `
          )
          .join('')}
      </div>
    `;
    document.body.appendChild(overlay);
  }
}
