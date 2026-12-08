import {
  SURFACE_MATERIALS,
  WALL_MATERIALS,
  GAMEPLAY_ELEMENTS,
  preloadAssets,
  getWallMaterial,
} from './assets.js';
import {
  MIN_WALL_LENGTH,
  nextMapEntityId,
  roundCoord,
  pointsEqual,
  getWallMetrics,
  createCanonicalWall,
  resolveArchitecturalVertex,
  addWallSegment,
  buildRectangularRoomPreview,
  commitRectangularRoom,
  moveWallEndpoint,
  moveWallSegment,
  splitWallAtOffset,
  deleteWallSegment,
  resolveOpeningPlacement,
  placeOpeningOnWall,
  validateOpeningOnWall,
  resolveBayWindowPlacement,
  attachBayWindowToWall,
  updateBayWindowAssembly,
  ungroupBayWindowAssembly,
  deleteBayWindowAssembly,
  resolveFurniturePlacement,
  computeRotatedLocalResize,
  hitTestOpening,
  hitTestWallEndpoint,
  hitTestWall,
  hitTestSceneObject,
  hitTestObjectResizeHandle,
  createSurfaceRegion,
  buildRectangularSurfacePoints,
  computeEnclosedRoomPolygon,
  hitTestSurfaceVertex,
  hitTestSurfaceRegion,
  snapScalar,
} from './mapGeometry.js';
import { getMigrationDiagnosticsReport, formatCoordString } from './mapMigration.js';
import { mapStore, MapHistory } from './mapStore.js';
import {
  getRowLabel,
  getBoardMetrics,
  worldToBoardPx,
  canvasPxToWorld,
  eventToWorld,
  renderMapToCanvas,
  renderMapThumbnail,
} from './mapRenderer.js';
import { assetRegistry } from './assetRegistry.js';
import { themeRegistry } from './themeRegistry.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const KEYBOARD_SHORTCUTS_REFERENCE = [
  { keys: 'Click / Drag', action: 'Select and move furniture, surface regions, walls, openings, or bay prefabs directly' },
  { keys: 'R / Shift+R', action: 'Rotate active placement or selected object (+step / +15° fine)' },
  { keys: 'Ctrl (tap)', action: 'Cycle spatial snapping (1 → ½ → ¼ → ⅛ → Free)' },
  { keys: 'Alt (hold)', action: 'Temporarily bypass spatial, angular, and wall snapping (or detach wall corner)' },
  { keys: 'F', action: 'Flip door hinge/swing, window sill, bay projection, or flip object 180°' },
  { keys: 'Enter', action: 'Finish active Connected Wall chain or Polygon Surface region' },
  { keys: 'Escape / Right-Click', action: 'Cancel unfinished chain/polygon, cancel active placement tool, or deselect' },
  { keys: 'Delete / Backspace', action: 'Targeted deletion of selected element only (preserves gameplay grid)' },
  { keys: 'Space + Drag / Middle-Drag', action: 'Pan map canvas' },
  { keys: 'Mouse Wheel', action: 'Smooth object rotation during placement (or Alt+Wheel on selected object); otherwise cursor-centred canvas zoom' },
  { keys: 'Ctrl+Z / Ctrl+Y (Ctrl+Shift+Z)', action: 'Undo / Redo completed editing gesture' },
];

// Separated Wall Construction Methods vs Wall Materials (Phase 3.3 Section 27)
const ARCHITECTURE_CONSTRUCTION_METHODS = [
  {
    toolKind: 'wall_pencil',
    id: 'tool_wall_pencil',
    name: 'Wall Pencil',
    sub: 'Drag single wall',
    svg: `<svg viewBox="0 0 64 40" width="56" height="36"><line x1="8" y1="32" x2="54" y2="10" stroke="#1b3650" stroke-width="7" stroke-linecap="round"/><line x1="8" y1="32" x2="54" y2="10" stroke="#d4af37" stroke-width="1.5" stroke-dasharray="3 2"/><circle cx="8" cy="32" r="4" fill="#f0d77a"/><circle cx="54" cy="10" r="4" fill="#68d391"/></svg>`,
  },
  {
    toolKind: 'wall_chain',
    id: 'tool_wall_chain',
    name: 'Connected Wall Pencil',
    sub: 'Click vertices (45°/poly)',
    svg: `<svg viewBox="0 0 64 40" width="56" height="36"><polyline points="8,32 24,12 44,12 56,28" fill="none" stroke="#1b3650" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><polyline points="8,32 24,12 44,12 56,28" fill="none" stroke="#f0d77a" stroke-width="1.4"/><circle cx="8" cy="32" r="3.5" fill="#f0d77a"/><circle cx="24" cy="12" r="3.5" fill="#f0d77a"/><circle cx="44" cy="12" r="3.5" fill="#f0d77a"/><circle cx="56" cy="28" r="3.5" fill="#68d391"/></svg>`,
  },
  {
    toolKind: 'rect_room',
    id: 'tool_rect_room',
    name: 'Rectangular Room',
    sub: 'Drag 4-wall room',
    svg: `<svg viewBox="0 0 64 40" width="56" height="36"><rect x="10" y="7" width="44" height="26" fill="rgba(244,235,217,0.22)" stroke="#1b3650" stroke-width="5"/><rect x="10" y="7" width="44" height="26" fill="none" stroke="#f0d77a" stroke-width="1.3" stroke-dasharray="3 2"/></svg>`,
  },
  {
    toolKind: 'opening',
    id: 'tool_sash_window',
    name: 'Sash Window',
    sub: 'Wall-attached glazing',
    openingType: 'window',
    width: 0.70,
    svg: `<svg viewBox="0 0 64 40" width="56" height="36"><line x1="4" y1="20" x2="16" y2="20" stroke="#1b3650" stroke-width="7"/><line x1="48" y1="20" x2="60" y2="20" stroke="#1b3650" stroke-width="7"/><rect x="16" y="15" width="32" height="10" fill="#b3e0fc" stroke="#14293d" stroke-width="1.6"/><line x1="32" y1="15" x2="32" y2="25" stroke="#14293d" stroke-width="2"/></svg>`,
  },
  {
    toolKind: 'opening',
    id: 'tool_panel_door',
    name: 'Timber Doorway',
    sub: 'Wall-attached · F flips',
    openingType: 'door',
    width: 0.68,
    svg: `<svg viewBox="0 0 64 40" width="56" height="36"><line x1="4" y1="28" x2="18" y2="28" stroke="#1b3650" stroke-width="7"/><line x1="46" y1="28" x2="60" y2="28" stroke="#1b3650" stroke-width="7"/><line x1="18" y1="28" x2="18" y2="6" stroke="#8c6239" stroke-width="3.5"/><path d="M18,6 A22,22 0 0,1 40,28" fill="none" stroke="#d4af37" stroke-width="1.4" stroke-dasharray="3 2"/></svg>`,
  },
  {
    toolKind: 'bay_window',
    id: 'tool_bay_window',
    name: 'Victorian Bay Window',
    sub: '45° projecting prefab',
    width: 1.5,
    depth: 0.375,
    shoulderAngle: 45,
    svg: `<svg viewBox="0 0 64 40" width="56" height="36"><polyline points="4,30 14,30 22,12 42,12 50,30 60,30" fill="rgba(244,235,217,0.25)" stroke="#1b3650" stroke-width="4.5" stroke-linejoin="round"/><line x1="16" y1="26" x2="21" y2="15" stroke="#90cdf4" stroke-width="3"/><line x1="25" y1="12" x2="39" y2="12" stroke="#90cdf4" stroke-width="3.2"/><line x1="43" y1="15" x2="48" y2="26" stroke="#90cdf4" stroke-width="3"/></svg>`,
  },
];

// Surface Region Construction Methods (Phase 3.3 Section 25)
const SURFACE_CONSTRUCTION_METHODS = [
  {
    toolKind: 'surface_poly',
    id: 'tool_surface_poly',
    name: 'Polygon Surface Pencil',
    sub: 'Click diagonal/irregular poly',
    svg: `<svg viewBox="0 0 64 40" width="56" height="36"><polygon points="10,32 22,8 50,10 56,28 32,34" fill="rgba(230,216,181,0.55)" stroke="#00e5ff" stroke-width="2"/><circle cx="10" cy="32" r="3" fill="#68d391"/><circle cx="22" cy="8" r="3" fill="#00e5ff"/><circle cx="50" cy="10" r="3" fill="#00e5ff"/><circle cx="56" cy="28" r="3" fill="#00e5ff"/></svg>`,
  },
  {
    toolKind: 'surface_rect',
    id: 'tool_surface_rect',
    name: 'Rectangular Surface',
    sub: 'Drag fractional surface box',
    svg: `<svg viewBox="0 0 64 40" width="56" height="36"><rect x="10" y="7" width="44" height="26" fill="rgba(221,234,228,0.6)" stroke="#00e5ff" stroke-width="2" stroke-dasharray="4 2"/></svg>`,
  },
  {
    toolKind: 'surface_room_fill',
    id: 'tool_surface_room_fill',
    name: 'Room-Fill Surface',
    sub: 'Auto-fill enclosed walls/bay',
    svg: `<svg viewBox="0 0 64 40" width="56" height="36"><polygon points="12,8 42,8 52,18 52,32 12,32" fill="rgba(244,235,217,0.75)" stroke="#1b3650" stroke-width="3"/><circle cx="30" cy="21" r="5" fill="#00e5ff"/></svg>`,
  },
];

function createSurfaceSwatchSvg(mat) {
  if (mat.pattern === 'kitchen') {
    return `<svg viewBox="0 0 56 38" width="56" height="38"><rect width="56" height="38" rx="3" fill="${mat.color}"/><path d="M14 0v38M28 0v38M42 0v38M0 12.6h56M0 25.3h56" stroke="rgba(44,122,123,0.32)" stroke-width="1.1"/></svg>`;
  }
  if (mat.pattern === 'hall') {
    return `<svg viewBox="0 0 56 38" width="56" height="38"><rect width="56" height="38" rx="3" fill="${mat.color}"/><rect x="5" y="4" width="46" height="30" fill="none" stroke="rgba(140,98,57,0.4)" stroke-width="1.2"/><polygon points="28,6 48,19 28,32 8,19" fill="none" stroke="rgba(140,98,57,0.4)" stroke-width="1.2"/></svg>`;
  }
  if (mat.pattern === 'wood') {
    return `<svg viewBox="0 0 56 38" width="56" height="38"><rect width="56" height="38" rx="3" fill="${mat.color}"/><path d="M0 9.5h56M0 19h56M0 28.5h56" stroke="rgba(140,98,57,0.24)" stroke-width="1.1"/></svg>`;
  }
  if (mat.pattern === 'garden' || mat.pattern === 'hedge') {
    return `<svg viewBox="0 0 56 38" width="56" height="38"><rect width="56" height="38" rx="3" fill="${mat.color}"/><circle cx="17" cy="14" r="6" fill="rgba(47,133,90,0.28)"/><circle cx="38" cy="24" r="8" fill="rgba(47,133,90,0.28)"/></svg>`;
  }
  return `<svg viewBox="0 0 56 38" width="56" height="38"><rect width="56" height="38" rx="3" fill="${mat.color}" stroke="rgba(255,255,255,0.24)"/></svg>`;
}

export function initMapBuilder() {
  const viewManager = document.getElementById('view-map-manager');
  const viewEditor = document.getElementById('view-map-editor');

  const mmSummaryBadge = document.getElementById('mm-summary-badge');
  const mmSearchInput = document.getElementById('mm-search-input');
  const mmFilterSelect = document.getElementById('mm-filter-select');
  const mmShowArchived = document.getElementById('mm-show-archived');
  const mmGrid = document.getElementById('map-manager-grid');
  const mmMigrationPanel = document.getElementById('mm-migration-panel');
  const mmMigrationBody = document.getElementById('mm-migration-body');

  const canvas = document.getElementById('map-canvas');
  const titleInput = document.getElementById('map-title');
  const saveStatusEl = document.getElementById('me-save-status');
  const mapThemeSelect = document.getElementById('me-map-theme-select');
  const btnUndo = document.getElementById('btn-me-undo');
  const btnRedo = document.getElementById('btn-me-redo');
  const btnZoomOut = document.getElementById('btn-zoom-out');
  const btnZoomReset = document.getElementById('btn-zoom-reset');
  const btnZoomIn = document.getElementById('btn-zoom-in');
  const btnZoomFit = document.getElementById('btn-zoom-fit');
  const btnZoomFocus = document.getElementById('btn-zoom-focus');
  const toggleHazardEl = document.getElementById('toggle-hazard-overlay');
  const toggleGridEl = document.getElementById('toggle-grid-lines');
  const hoverCoordEl = document.getElementById('map-hover-coord');
  const rotateAngleEl = document.getElementById('rotate-angle');
  const contextInspectorEl = document.getElementById('me-context-inspector');
  const paletteEl = document.getElementById('map-palette');
  const activeModePill = document.getElementById('me-active-mode-pill');
  const btnCancelTool = document.getElementById('btn-cancel-tool');
  const catSearchInput = document.getElementById('cat-search-input');
  const catThumbSize = document.getElementById('cat-thumb-size');
  const catalogueDock = document.getElementById('map-catalogue-dock');
  const btnToggleDock = document.getElementById('btn-toggle-dock');
  const btnContextualSnap = document.getElementById('btn-contextual-snap');

  // Editor State (declared prior to helper invocations — zero TDZ)
  const history = new MapHistory(80);
  let activeView = 'manager';
  let currentMap = mapStore.getFactoryMaps()[0];
  let camera = { zoom: 1, panX: 0, panY: 0 };
  let spatialSnap = 0.25;
  let angleSnap = 45;
  let contextualSnap = true;
  let activeCat = 'furniture';
  let activeTool = null; // Default: Furniture catalogue visible, NO active placement tool!
  let activeWallMaterial = 'wall';       // Independent wall material choice (Section 27)!
  let activeSurfaceMaterial = 'floor_wood'; // Independent surface material choice (Section 25)!
  let toolRotation = 0;
  let effectivePreviewRotation = null;
  let doorHingeSide = 'start';
  let doorOpenDir = 1;
  let bayOutwardDir = 1;
  let bayToolConfig = { width: 1.5, depth: 0.375, shoulderAngle: 45, glazing: 'all' };
  let roomLabelStampText = 'Living Room';

  let selection = null; // { kind: 'wall'|'opening'|'assembly'|'object'|'surface_region', id }
  let selectedCell = { r: 0, c: 0 };
  let hoverWorld = null;
  let statusBannerMsg = '';

  // Gesture & Navigation States
  let spacePanningHeld = false;
  let ctrlTapCandidate = false;
  let wheelAccum = 0;
  let lastWheelDir = 0;
  let lastWheelTime = 0;

  let panDrag = null;
  let wallPencilDrag = null;
  let wallChainState = null;
  let rectRoomDrag = null;
  let surfacePolyState = null; // { points: [{x,y}], current: {x,y}, materialId }
  let surfaceRectDrag = null;  // { start: {x,y}, current: {x,y}, materialId }
  let archEditDrag = null;     // { kind: 'wall_endpoint'|'wall_move'|'opening_slide'|'surface_vertex', ... }
  let objectDrag = null;       // { kind: 'move'|'resize', objId, offsetX, offsetY }
  let cellBrushDrag = null;

  preloadAssets(() => {
    if (activeView === 'manager') refreshManagerThumbnails();
    else drawEditor();
  });

  assetRegistry.subscribe(() => {
    if (activeView === 'editor') {
      renderCatalogue();
      updateContextInspector();
      drawEditor();
    } else {
      refreshManagerThumbnails();
    }
  });

  themeRegistry.subscribe(() => {
    populateMapThemeSelector();
    if (activeView === 'editor') {
      renderCatalogue();
      drawEditor();
    } else {
      refreshManagerThumbnails();
    }
  });

  function populateMapThemeSelector() {
    if (!mapThemeSelect) return;
    const themes = themeRegistry.getThemesByFamily('map');
    const curId = currentMap?.themeId || themeRegistry.activeProjectMapThemeId || 'theme.map.studio-deco';
    mapThemeSelect.innerHTML = themes
      .map((t) => `<option value="${escapeHtml(t.id)}" ${t.id === curId ? 'selected' : ''}>${escapeHtml(t.name)}</option>`)
      .join('');
  }

  function isMapEditorActive() {
    return (
      activeView === 'editor' &&
      document.getElementById('tab-map-builder')?.classList.contains('active')
    );
  }

  function updateSaveStatusUI() {
    if (!saveStatusEl || !currentMap) return;
    if (currentMap.isFactoryPreset) {
      saveStatusEl.textContent = `Factory ${currentMap.sourcePresetId} · Auto-creates project on edit`;
      saveStatusEl.classList.add('factory');
    } else {
      saveStatusEl.textContent = mapStore.saveStatus.message || 'Saved · Auto-draft';
      saveStatusEl.classList.remove('factory');
    }
  }

  function updateHistoryButtonsUI() {
    if (btnUndo) btnUndo.disabled = !history.canUndo();
    if (btnRedo) btnRedo.disabled = !history.canRedo();
  }

  function updateZoomReadout() {
    if (btnZoomReset) {
      btnZoomReset.textContent = `${Math.round((camera.zoom || 1) * 100)}%`;
    }
  }

  function syncToolbarConstraintButtons() {
    document.querySelectorAll('#spatial-snap-group .snap-icon-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.snap) === spatialSnap);
    });
    document.querySelectorAll('#angle-snap-group .angle-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.angle) === angleSnap);
    });
    if (btnContextualSnap) {
      btnContextualSnap.classList.toggle('active', contextualSnap);
      btnContextualSnap.textContent = `⛓ Wall & Endpoint Snap: ${contextualSnap ? 'ON' : 'OFF'}`;
    }
  }

  function updateRotationReadout() {
    if (!rotateAngleEl || !currentMap) return;
    let deg = toolRotation;
    if (typeof effectivePreviewRotation === 'number') {
      deg = effectivePreviewRotation;
    } else if (selection?.kind === 'object') {
      const o = currentMap.sceneObjects.find((item) => item.id === selection.id);
      if (o) deg = o.rotation || 0;
    } else if (selection?.kind === 'wall') {
      const w = currentMap.walls.find((item) => item.id === selection.id);
      if (w) deg = getWallMetrics(w).angleDeg;
    } else if (selection?.kind === 'opening') {
      const op = currentMap.openings.find((item) => item.id === selection.id);
      const w = op ? currentMap.walls.find((item) => item.id === op.wallId) : null;
      if (w) deg = getWallMetrics(w).angleDeg;
    }
    rotateAngleEl.textContent = `${Math.round(((deg % 360) + 360) % 360)}°`;
  }

  function updateCanvasCursor() {
    if (!canvas) return;
    if (panDrag) canvas.style.cursor = 'grabbing';
    else if (spacePanningHeld) canvas.style.cursor = 'grab';
    else if (activeTool) canvas.style.cursor = 'crosshair';
    else canvas.style.cursor = 'default';
  }

  function persistCurrentMap(reason = 'Saved · Auto-draft') {
    if (!currentMap) return;
    const saved = mapStore.saveWorkingMap(currentMap, reason);
    if (saved) {
      currentMap = saved;
      if (titleInput && document.activeElement !== titleInput) {
        titleInput.value = currentMap.name;
      }
    }
    updateSaveStatusUI();
    updateHistoryButtonsUI();
  }

  mapStore.subscribe(() => updateSaveStatusUI());

  // ==================== CAMERA NAVIGATION ====================

  function zoomAroundCanvasPoint(newZoom, canvasX = null, canvasY = null) {
    const m = getBoardMetrics(currentMap);
    const cx = canvasX ?? m.boardW / 2;
    const cy = canvasY ?? m.boardH / 2;
    const clamped = Math.max(0.45, Math.min(4.0, newZoom));
    const oldZoom = camera.zoom || 1;
    const bx = (cx - m.boardW / 2 - camera.panX) / oldZoom + m.boardW / 2;
    const by = (cy - m.boardH / 2 - camera.panY) / oldZoom + m.boardH / 2;
    camera.zoom = clamped;
    camera.panX = cx - m.boardW / 2 - (bx - m.boardW / 2) * clamped;
    camera.panY = cy - m.boardH / 2 - (by - m.boardH / 2) * clamped;
    updateZoomReadout();
    drawEditor();
  }

  function resetCameraView() {
    camera = { zoom: 1, panX: 0, panY: 0 };
    updateZoomReadout();
    drawEditor();
  }

  function focusSelectedElement() {
    if (!selection || !currentMap) {
      resetCameraView();
      return;
    }
    const metrics = getBoardMetrics(currentMap);
    let targetWorld = null;
    if (selection.kind === 'object') {
      const o = currentMap.sceneObjects.find((it) => it.id === selection.id);
      if (o) targetWorld = { x: o.x, y: o.y };
    } else if (selection.kind === 'wall') {
      const w = currentMap.walls.find((it) => it.id === selection.id);
      if (w) targetWorld = { x: (w.x1 + w.x2) / 2, y: (w.y1 + w.y2) / 2 };
    } else if (selection.kind === 'opening') {
      const op = currentMap.openings.find((it) => it.id === selection.id);
      const w = op ? currentMap.walls.find((it) => it.id === op.wallId) : null;
      if (op && w) {
        const m = getWallMetrics(w);
        targetWorld = { x: w.x1 + m.ux * op.offset, y: w.y1 + m.uy * op.offset };
      }
    } else if (selection.kind === 'assembly') {
      const asm = (currentMap.assemblies || []).find((it) => it.id === selection.id);
      if (asm) targetWorld = { x: asm.cx, y: asm.cy };
    } else if (selection.kind === 'surface_region') {
      const sr = (currentMap.surfaceRegions || []).find((it) => it.id === selection.id);
      if (sr?.points?.length) {
        const sx = sr.points.reduce((acc, p) => acc + p.x, 0) / sr.points.length;
        const sy = sr.points.reduce((acc, p) => acc + p.y, 0) / sr.points.length;
        targetWorld = { x: sx, y: sy };
      }
    }
    if (!targetWorld) return;
    const bp = worldToBoardPx(targetWorld.x, targetWorld.y, metrics);
    const z = Math.max(camera.zoom || 1, 1.85);
    camera.zoom = z;
    camera.panX = -(bp.x - metrics.boardW / 2) * z;
    camera.panY = -(bp.y - metrics.boardH / 2) * z;
    updateZoomReadout();
    drawEditor();
  }

  // ==================== GRAPHICAL MAP MANAGER ====================

  const liveThumbCanvases = new Map();

  function refreshManagerThumbnails() {
    liveThumbCanvases.forEach((entry) => {
      renderMapThumbnail(entry.canvas, entry.mapDoc);
    });
  }

  function createMapTileElement(mapDoc) {
    const tile = document.createElement('article');
    tile.className = `map-tile ${mapDoc.archived ? 'archived' : ''}`;
    tile.dataset.mapId = mapDoc.id;

    const previewWrap = document.createElement('div');
    previewWrap.className = 'map-tile-preview';
    previewWrap.title = `Open ${mapDoc.name}`;
    const thumbCanvas = document.createElement('canvas');
    renderMapThumbnail(thumbCanvas, mapDoc);
    previewWrap.appendChild(thumbCanvas);
    previewWrap.addEventListener('click', () => openMapInEditor(mapDoc.id));
    liveThumbCanvases.set(mapDoc.id, { canvas: thumbCanvas, mapDoc });

    const badgeText = mapDoc.isFactoryPreset
      ? `Factory · ${mapDoc.sourcePresetId}`
      : (mapDoc.sourcePresetId ? `Project · ${mapDoc.sourcePresetId}` : 'Custom Project');

    const titleEl = document.createElement('div');
    titleEl.className = 'map-tile-title-row';
    titleEl.innerHTML = `
      <span class="map-tile-title-text" title="${escapeHtml(mapDoc.name)}">${escapeHtml(mapDoc.name)}</span>
      <span class="deck-tpl-pill">${escapeHtml(badgeText)}</span>
    `;

    const period = mapDoc.metadata?.period || 'Custom Era';
    const bType = mapDoc.metadata?.buildingType || 'Floorplan';
    const themeObj = themeRegistry.getThemeById(mapDoc.themeId || 'theme.map.studio-deco');
    const derivedProjects = mapDoc.isFactoryPreset
      ? mapStore.findUserProjectsForPreset(mapDoc.sourcePresetId).length
      : 0;
    const statusLabel = mapDoc.archived
      ? 'Archived'
      : (mapDoc.isFactoryPreset
        ? (derivedProjects > 0 ? `Factory (${derivedProjects} proj.)` : 'Factory Preset')
        : (themeObj?.collection || 'Saved Project'));

    const metaRow1 = document.createElement('div');
    metaRow1.className = 'map-tile-meta-row';
    metaRow1.innerHTML = `
      <span>${escapeHtml(period)} · ${escapeHtml(bType)}</span>
      <span class="art-status-pill ${mapDoc.isFactoryPreset ? 'pending' : 'ok'}">${escapeHtml(statusLabel)}</span>
    `;

    const wallsCount = mapDoc.walls?.length || 0;
    const opsCount = mapDoc.openings?.length || 0;
    const baysCount = mapDoc.assemblies?.length || 0;
    const objsCount = mapDoc.sceneObjects?.length || 0;
    const startStr = mapDoc.startCoord ? formatCoordString(mapDoc.startCoord.r, mapDoc.startCoord.c) : 'None';
    const gridDimStr = `${mapDoc.rows || 6}×${mapDoc.cols || 12}`;

    const metaRow2 = document.createElement('div');
    metaRow2.className = 'map-tile-meta-row';
    metaRow2.innerHTML = `
      <span>${gridDimStr} · ${wallsCount} Walls · ${opsCount} Open.${baysCount ? ` · ${baysCount} Bay${baysCount > 1 ? 's' : ''}` : ''} · ${objsCount} Obj.</span>
      <span>Start: <b>${startStr}</b></span>
    `;

    const actions = document.createElement('div');
    actions.className = 'btn-row';
    actions.style.marginTop = '2px';

    const btnOpen = document.createElement('button');
    btnOpen.className = 'btn btn-gold btn-sm';
    btnOpen.textContent = 'Open';
    btnOpen.addEventListener('click', () => openMapInEditor(mapDoc.id));
    actions.appendChild(btnOpen);

    if (mapDoc.isFactoryPreset) {
      const btnFork = document.createElement('button');
      btnFork.className = 'btn btn-secondary btn-sm';
      btnFork.textContent = '+ Project Copy';
      btnFork.addEventListener('click', () => {
        const created = mapStore.createProjectFromPreset(mapDoc.id);
        openMapInEditor(created.id);
      });
      actions.appendChild(btnFork);
    } else {
      const btnDup = document.createElement('button');
      btnDup.className = 'btn btn-secondary btn-sm';
      btnDup.textContent = 'Duplicate';
      btnDup.addEventListener('click', () => {
        mapStore.duplicateMap(mapDoc.id);
        renderMapManager();
      });
      actions.appendChild(btnDup);

      const btnRename = document.createElement('button');
      btnRename.className = 'btn btn-secondary btn-sm';
      btnRename.textContent = 'Rename';
      btnRename.addEventListener('click', () => {
        const next = window.prompt('Rename map project:', mapDoc.name);
        if (next && next.trim()) {
          mapStore.renameMap(mapDoc.id, next.trim());
          renderMapManager();
        }
      });
      actions.appendChild(btnRename);
    }

    const btnExport = document.createElement('button');
    btnExport.className = 'btn btn-secondary btn-sm';
    btnExport.textContent = 'Export';
    btnExport.addEventListener('click', () => downloadMapJson(mapDoc));
    actions.appendChild(btnExport);

    if (!mapDoc.isFactoryPreset) {
      const btnArch = document.createElement('button');
      btnArch.className = 'btn btn-secondary btn-sm';
      btnArch.textContent = mapDoc.archived ? 'Restore' : 'Archive';
      btnArch.addEventListener('click', () => {
        mapStore.setArchived(mapDoc.id, !mapDoc.archived);
        renderMapManager();
      });
      actions.appendChild(btnArch);

      const btnDel = document.createElement('button');
      btnDel.className = 'btn btn-secondary btn-sm';
      btnDel.style.color = '#fc8181';
      btnDel.textContent = 'Delete';
      btnDel.addEventListener('click', () => {
        if (window.confirm(`Delete project "${mapDoc.name}" permanently? Original factory floorplans remain untouched.`)) {
          mapStore.deleteMap(mapDoc.id);
          renderMapManager();
        }
      });
      actions.appendChild(btnDel);
    }

    tile.append(previewWrap, titleEl, metaRow1, metaRow2, actions);
    return tile;
  }

  function renderMapManager() {
    if (!mmGrid) return;
    liveThumbCanvases.clear();
    mmGrid.innerHTML = '';

    const query = (mmSearchInput?.value || '').trim().toLowerCase();
    const filter = mmFilterSelect?.value || 'all';
    const includeArchived = Boolean(mmShowArchived?.checked) || filter === 'archived';

    const allFactory = mapStore.getFactoryMaps();
    const allUser = mapStore.getUserMaps({ includeArchived: true });
    const activeProjectsCount = allUser.filter((m) => !m.archived).length;

    if (mmSummaryBadge) {
      mmSummaryBadge.textContent = `${allFactory.length} Factory Floorplans · ${activeProjectsCount} Project${activeProjectsCount === 1 ? '' : 's'}`;
    }

    const matchesSearch = (m) => {
      if (!query) return true;
      const hay = [m.name, m.sourcePresetId, m.metadata?.period, m.metadata?.buildingType, m.metadata?.sourceTitle]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(query);
    };

    const visibleUser = allUser.filter((m) => {
      if (filter === 'factory') return false;
      if (filter === 'archived') return m.archived && matchesSearch(m);
      if (!includeArchived && m.archived) return false;
      return matchesSearch(m);
    });

    const visibleFactory = allFactory.filter((m) => {
      if (filter === 'projects' || filter === 'archived') return false;
      return matchesSearch(m);
    });

    if (visibleUser.length > 0) {
      const sec = document.createElement('section');
      sec.className = 'deck-group-section';
      sec.innerHTML = `<h3><span>Edited &amp; Custom Map Projects</span><span class="coord-badge">${visibleUser.length}</span></h3>`;
      const grid = document.createElement('div');
      grid.className = 'map-tiles-grid';
      visibleUser.forEach((m) => grid.appendChild(createMapTileElement(m)));
      sec.appendChild(grid);
      mmGrid.appendChild(sec);
    }

    const groups = [
      ['Original Factory Floorplans (legacy CSV)', visibleFactory.filter(m => !m.metadata?.sourceCollection)],
      ['Draught & Craft — Seasonal Matrices (2026-12-08, draft geometry)', visibleFactory.filter(m => m.metadata?.sourceCollection === 'draught-craft-2026-12-08')]
    ];
    for (const [heading, maps] of groups) {
      if (!maps.length) continue;
      const sec = document.createElement('section');
      sec.className = 'deck-group-section';
      sec.innerHTML = `<h3><span>${heading}</span><span class="coord-badge">${maps.length}</span></h3>`;
      if (maps[0].metadata?.sourceCollection) {
        const notice = document.createElement('p');
        notice.className = 'hint';
        notice.textContent = '14 complete source matrices. Four seasonal hazard triangles; no source architecture or start positions. 2020 East Village matrix missing. Triangle orientation provisional.';
        sec.appendChild(notice);
      }
      const grid = document.createElement('div');
      grid.className = 'map-tiles-grid';
      maps.forEach(m => grid.appendChild(createMapTileElement(m)));
      sec.appendChild(grid);
      mmGrid.appendChild(sec);
    }

    if (visibleUser.length === 0 && visibleFactory.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'panel-section';
      empty.innerHTML = '<p class="hint" style="margin:0;">No maps match the current search/filter criteria.</p>';
      mmGrid.appendChild(empty);
    }
  }

  function renderMigrationReportDrawer() {
    if (!mmMigrationBody) return;
    const reports = getMigrationDiagnosticsReport();
    mmMigrationBody.innerHTML = reports
      .map((item) => {
        const ambCount = item.report?.ambiguities?.length || 0;
        const ambNotes = (item.report?.ambiguities || [])
          .map((a) => `${a.openingSource || a.edgeKey}: ${a.kind.replace(/_/g, ' ')}`)
          .join('; ');
        return `
          <div class="mm-report-card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <b style="color:var(--gold-light);">${escapeHtml(item.presetId)} — ${escapeHtml(item.name)}</b>
              <span class="art-status-pill ok">v2 OK</span>
            </div>
            <div style="color:var(--text-muted);">
              Walls: <b>${item.wallsCount}</b> · Openings: <b>${item.openingsCount}</b> · Bays: <b>${item.bayAssembliesCount}</b> · Objects: <b>${item.sceneObjectsCount}</b> · Start: <b>${escapeHtml(item.startCoord)}</b>
            </div>
            <div style="color:${ambCount ? '#fbd38d' : '#9ae6b4'};font-size:0.7rem;">
              ${ambCount ? `Resolved ${ambCount} legacy orphan/shared edge note(s): ${escapeHtml(ambNotes)}` : 'Zero ambiguities · Clean edge merge'}
            </div>
          </div>
        `;
      })
      .join('');
  }

  function finishOrCancelSurfacePolygon(commitIfValid = true) {
    if (!surfacePolyState) return false;
    const pts = surfacePolyState.points || [];
    const matId = surfacePolyState.materialId || activeSurfaceMaterial;
    surfacePolyState = null;
    if (commitIfValid && pts.length >= 3 && currentMap) {
      let createdId = null;
      history.pushSnapshotBeforeChange(currentMap, 'Create polygonal surface region', (doc) => {
        if (!Array.isArray(doc.surfaceRegions)) doc.surfaceRegions = [];
        const maxZ = doc.surfaceRegions.reduce((m, r) => Math.max(m, r.zIndex || 0), 0);
        const reg = createSurfaceRegion({
          points: pts,
          materialId: matId,
          zIndex: maxZ + 1,
        });
        doc.surfaceRegions.push(reg);
        createdId = reg.id;
      });
      if (createdId) {
        persistCurrentMap('Created polygonal surface region');
      }
    }
    return true;
  }

  function cancelActiveConstructionOnly() {
    wallPencilDrag = null;
    rectRoomDrag = null;
    surfaceRectDrag = null;
    if (surfacePolyState) {
      surfacePolyState = null;
      return true;
    }
    if (wallChainState) {
      const added = wallChainState.segmentsAdded || 0;
      wallChainState = null;
      if (added > 0) {
        history.commitGesture(currentMap, 'Connected wall chain');
        persistCurrentMap('Saved connected walls');
      } else {
        history.cancelGesture();
      }
      return true;
    }
    return false;
  }

  function showMapManager() {
    cancelActiveConstructionOnly();
    activeView = 'manager';
    if (viewManager) viewManager.style.display = 'flex';
    if (viewEditor) viewEditor.style.display = 'none';
    renderMapManager();
  }

  function openMapInEditor(mapId) {
    const doc = mapStore.getMapById(mapId);
    if (!doc) return;
    currentMap = doc;
    history.clear();
    camera = { zoom: 1, panX: 0, panY: 0 };
    activeCat = 'furniture';
    activeTool = null; // Default: Furniture catalogue visible, NO active placement tool!
    effectivePreviewRotation = null;
    selection = null;
    selectedCell = { r: 0, c: 0 };
    statusBannerMsg = '';
    wallPencilDrag = null;
    wallChainState = null;
    rectRoomDrag = null;
    surfacePolyState = null;
    surfaceRectDrag = null;
    archEditDrag = null;
    objectDrag = null;
    cellBrushDrag = null;

    if (titleInput) titleInput.value = currentMap.name;
    if (toggleHazardEl) toggleHazardEl.checked = currentMap.presentation?.showHazardOverlay ?? true;
    if (toggleGridEl) toggleGridEl.checked = currentMap.presentation?.showGridLines ?? true;
    populateMapThemeSelector();

    activeView = 'editor';
    if (viewManager) viewManager.style.display = 'none';
    if (viewEditor) viewEditor.style.display = 'flex';

    updateZoomReadout();
    syncToolbarConstraintButtons();
    syncCatalogueCategoryTabs();
    renderCatalogue();
    updateSaveStatusUI();
    updateHistoryButtonsUI();
    updateRotationReadout();
    updateContextInspector();
    updateCanvasCursor();
    drawEditor();
  }

  function downloadMapJson(doc) {
    const jsonStr = mapStore.exportMapJsonString(doc);
    if (!jsonStr) return;
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    const slug = (doc.name || 'retrofit-map').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    a.download = `${slug || 'retrofit-map'}.map.json`;
    a.click();
  }

  function handleImportJsonFile(file, openImmediately = true) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const raw = JSON.parse(reader.result);
        const imported = mapStore.importMapJsonObject(raw);
        if (openImmediately) openMapInEditor(imported.id);
        else renderMapManager();
      } catch (err) {
        window.alert(`Could not import map JSON: ${err.message || 'Invalid format'}`);
      }
    };
    reader.readAsText(file);
  }

  // ==================== UNIVERSAL ASSET CATALOGUE & TRANSFORMATIONS ====================

  function syncCatalogueCategoryTabs() {
    document.querySelectorAll('.me-cat-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.cat === activeCat);
    });
  }

  function setActiveTool(tool) {
    cancelActiveConstructionOnly();
    activeTool = tool;
    effectivePreviewRotation = null;
    statusBannerMsg = '';
    if (tool) selection = null;
    if (activeModePill) {
      activeModePill.textContent = tool ? `Placing: ${tool.name}` : 'Direct Select & Move';
      activeModePill.classList.toggle('placing', Boolean(tool));
    }
    if (btnCancelTool) btnCancelTool.hidden = !tool;
    renderCatalogue();
    updateRotationReadout();
    updateContextInspector();
    updateCanvasCursor();
    drawEditor();
  }

  function renderCatalogue() {
    if (!paletteEl) return;
    const size = Number(catThumbSize?.value || 108);
    paletteEl.style.setProperty('--cat-card-w', `${size}px`);
    paletteEl.style.setProperty('--cat-thumb-h', `${Math.round(size * 0.54)}px`);
    paletteEl.innerHTML = '';

    const activeTheme = themeRegistry.getEffectiveMapTheme(currentMap);
    const q = (catSearchInput?.value || '').trim().toLowerCase();
    let items = [];

    // Dynamically pull placeable semantic assets from Universal Asset Registry (including imported packs!)
    if (['furniture', 'hvac', 'appliances', 'kitchen_bath', 'exterior'].includes(activeCat)) {
      const semList = assetRegistry.getMapPlaceableSemanticAssets(activeCat);
      items = semList.map((sem) => {
        const res = assetRegistry.resolveAssetRepresentation(sem.id, {
          documentOverrides: currentMap?.assetOverrides || {},
          theme: activeTheme,
        });
        const w = sem.defaultDimensions?.w || 1;
        const h = sem.defaultDimensions?.h || 1;
        const legacyId = sem.legacyAliases?.[0] || sem.id;
        return {
          toolKind: 'scene_asset',
          id: legacyId,
          semanticId: sem.id,
          name: sem.name,
          sub: `${w}×${h}t${sem.attachment === 'wall-align' ? ' · Wall-align' : ''}`,
          semAsset: sem,
          thumbHtml: `<img src="${escapeHtml(res.url)}" alt="${escapeHtml(sem.name)}" />`,
        };
      });
    } else if (activeCat === 'architecture') {
      // 1. Construction methods & openings/prefabs
      items = ARCHITECTURE_CONSTRUCTION_METHODS.map((t) => ({
        ...t,
        thumbHtml: t.svg,
      }));
      // 2. Interchangeable Wall Materials (selecting one updates activeWallMaterial without losing active wall construction method!)
      WALL_MATERIALS.forEach((wm) => {
        items.push({
          toolKind: 'wall_material_choice',
          id: `mat_${wm.id}`,
          wallMaterialId: wm.id,
          name: wm.name,
          sub: activeWallMaterial === wm.id ? '✓ Active Material' : `Material (${wm.thickness}t)`,
          isMaterialActive: activeWallMaterial === wm.id,
          thumbHtml: `<svg viewBox="0 0 64 36" width="56" height="32"><line x1="6" y1="18" x2="58" y2="18" stroke="${wm.color}" stroke-width="${wm.dashed ? 4 : Math.round(wm.thickness * 75)}" ${wm.dashed ? 'stroke-dasharray="7 4"' : ''} stroke-linecap="round"/>${wm.accent ? `<line x1="6" y1="18" x2="58" y2="18" stroke="${wm.accent}" stroke-width="2"/>` : ''}</svg>`,
        });
      });
      // 3. Placeable architectural scene assets (e.g. stairs + any imported architectural objects)
      assetRegistry.getMapPlaceableSemanticAssets('architecture').forEach((sem) => {
        const res = assetRegistry.resolveAssetRepresentation(sem.id, {
          documentOverrides: currentMap?.assetOverrides || {},
          theme: activeTheme,
        });
        const w = sem.defaultDimensions?.w || 1;
        const h = sem.defaultDimensions?.h || 1;
        const legacyId = sem.legacyAliases?.[0] || sem.id;
        items.push({
          toolKind: 'scene_asset',
          id: legacyId,
          semanticId: sem.id,
          name: sem.name,
          sub: `${w}×${h} tiles`,
          semAsset: sem,
          thumbHtml: `<img src="${escapeHtml(res.url)}" alt="${escapeHtml(sem.name)}" />`,
        });
      });
    } else if (activeCat === 'surfaces') {
      // 1. Visual Surface Region Construction Tools (Polygon, Rectangular, Room-Fill)
      SURFACE_CONSTRUCTION_METHODS.forEach((st) => {
        items.push({
          ...st,
          thumbHtml: st.svg,
        });
      });
      // 2. Surface Materials (selecting a material sets activeSurfaceMaterial; if no polygon/room tool is active, offers cell terrain brush or sets active material for active surface tool!)
      SURFACE_MATERIALS.forEach((mat) => {
        items.push({
          toolKind: 'surface_material_choice',
          id: `surfmat_${mat.id}`,
          surfaceId: mat.id,
          name: mat.name,
          sub: activeSurfaceMaterial === mat.id ? '✓ Active Surface' : 'Surface material',
          color: mat.color,
          isMaterialActive: activeSurfaceMaterial === mat.id,
          thumbHtml: createSurfaceSwatchSvg(mat),
        });
      });
    } else if (activeCat === 'gameplay') {
      items = GAMEPLAY_ELEMENTS.map((g) => ({
        toolKind: 'gameplay',
        id: g.id,
        name: g.name,
        sub: g.kind === 'start_pawn' ? 'Board origin' : 'Gameplay grid cell',
        gameplay: g,
        thumbHtml: `<div style="width:36px;height:36px;border-radius:50%;background:${g.color};border:2px solid #f5f0e1;display:grid;place-items:center;color:#081019;font-weight:800;font-size:0.65rem;">${escapeHtml(g.badge || '◆')}</div>`,
      }));
    }

    if (currentMap?.metadata?.sourceCollection === 'draught-craft-2026-12-08' && activeCat === 'gameplay') {
      items = items.filter(it => it.gameplay?.kind !== 'hazard');
      const note = document.createElement('p');
      note.className = 'hint';
      note.textContent = 'Seasonal source hazards are preserved; legacy single-colour brushes are disabled. Use the Hazards toggle to inspect architecture.';
      paletteEl.appendChild(note);
    }
    if (q) {
      items = items.filter((it) => it.name.toLowerCase().includes(q) || it.id.toLowerCase().includes(q));
    }

    items.forEach((item) => {
      const card = document.createElement('button');
      card.type = 'button';
      const isToolActive = activeTool && activeTool.id === item.id;
      const isMatHighlight = Boolean(item.isMaterialActive);
      card.className = `cat-asset-card ${isToolActive || isMatHighlight ? 'active' : ''}`;
      card.dataset.toolId = item.id;
      card.innerHTML = `
        <div class="cat-asset-thumb">${item.thumbHtml}</div>
        <div class="cat-asset-name">${escapeHtml(item.name)}</div>
        <div class="cat-asset-sub">${escapeHtml(item.sub || '')}</div>
      `;
      card.addEventListener('click', () => {
        if (item.toolKind === 'wall_material_choice') {
          activeWallMaterial = item.wallMaterialId;
          // If no wall construction tool is active yet, default to Wall Pencil so user can draw immediately; otherwise keep current method (Connected Wall or Room Builder)!
          if (!activeTool || !['wall_pencil', 'wall_chain', 'rect_room'].includes(activeTool.toolKind)) {
            setActiveTool(ARCHITECTURE_CONSTRUCTION_METHODS[0]);
          } else {
            renderCatalogue();
            updateContextInspector();
            drawEditor();
          }
          return;
        }
        if (item.toolKind === 'surface_material_choice') {
          activeSurfaceMaterial = item.surfaceId;
          if (surfacePolyState) surfacePolyState.materialId = item.surfaceId;
          // If already using Polygon / Rect / Room-Fill surface tool, keep that tool with the newly chosen material!
          if (activeTool && ['surface_poly', 'surface_rect', 'surface_room_fill'].includes(activeTool.toolKind)) {
            renderCatalogue();
            updateContextInspector();
            drawEditor();
          } else {
            setActiveTool({
              toolKind: 'surface',
              id: item.id,
              name: `${item.name} (Cell Brush)`,
              surfaceId: item.surfaceId,
              color: item.color,
            });
          }
          return;
        }
        if (isToolActive) setActiveTool(null);
        else setActiveTool(item);
      });
      paletteEl.appendChild(card);
    });
  }

  function rotateSelectedOrActiveTool(deltaDeg) {
    if (selection?.kind === 'object' && currentMap) {
      history.pushSnapshotBeforeChange(currentMap, 'Rotate object', (doc) => {
        const obj = doc.sceneObjects.find((o) => o.id === selection.id);
        if (obj) obj.rotation = (((obj.rotation || 0) + deltaDeg) % 360 + 360) % 360;
      });
      persistCurrentMap('Rotated object');
      updateRotationReadout();
      updateContextInspector();
      drawEditor();
      return;
    }
    toolRotation = (((toolRotation + deltaDeg) % 360) + 360) % 360;
    effectivePreviewRotation = null;
    updateRotationReadout();
    drawEditor();
  }

  function deleteSelectedElement() {
    if (!selection || !currentMap) return false;
    if (selection.kind === 'surface_region') {
      history.pushSnapshotBeforeChange(currentMap, 'Delete visual surface region', (doc) => {
        doc.surfaceRegions = (doc.surfaceRegions || []).filter((sr) => sr.id !== selection.id);
      });
      selection = null;
      persistCurrentMap('Deleted surface region');
      updateContextInspector();
      drawEditor();
      return true;
    }
    if (selection.kind === 'wall') {
      history.pushSnapshotBeforeChange(currentMap, 'Delete wall segment', (doc) => {
        deleteWallSegment(doc, selection.id);
      });
      selection = null;
      persistCurrentMap('Deleted wall segment');
      updateRotationReadout();
      updateContextInspector();
      drawEditor();
      return true;
    }
    if (selection.kind === 'opening') {
      history.pushSnapshotBeforeChange(currentMap, 'Delete opening', (doc) => {
        doc.openings = doc.openings.filter((o) => o.id !== selection.id);
      });
      selection = null;
      persistCurrentMap('Deleted opening');
      updateRotationReadout();
      updateContextInspector();
      drawEditor();
      return true;
    }
    if (selection.kind === 'assembly') {
      history.pushSnapshotBeforeChange(currentMap, 'Delete bay window assembly', (doc) => {
        deleteBayWindowAssembly(doc, selection.id);
      });
      selection = null;
      persistCurrentMap('Deleted bay window');
      updateRotationReadout();
      updateContextInspector();
      drawEditor();
      return true;
    }
    if (selection.kind === 'object') {
      history.pushSnapshotBeforeChange(currentMap, 'Delete furniture object', (doc) => {
        doc.sceneObjects = doc.sceneObjects.filter((o) => o.id !== selection.id);
      });
      selection = null;
      persistCurrentMap('Deleted object');
      updateRotationReadout();
      updateContextInspector();
      drawEditor();
      return true;
    }
    return false;
  }

  function flipActiveOrSelected() {
    if (activeTool?.toolKind === 'opening') {
      if (activeTool.openingType === 'door') {
        if (doorHingeSide === 'start' && doorOpenDir === 1) doorHingeSide = 'end';
        else if (doorHingeSide === 'end' && doorOpenDir === 1) { doorHingeSide = 'start'; doorOpenDir = -1; }
        else if (doorHingeSide === 'start' && doorOpenDir === -1) doorHingeSide = 'end';
        else { doorHingeSide = 'start'; doorOpenDir = 1; }
      } else {
        doorOpenDir = doorOpenDir === 1 ? -1 : 1;
      }
      updateContextInspector();
      drawEditor();
      return;
    }
    if (activeTool?.toolKind === 'bay_window') {
      bayOutwardDir = bayOutwardDir === 1 ? -1 : 1;
      updateContextInspector();
      drawEditor();
      return;
    }
    if (activeTool?.toolKind === 'scene_asset') {
      rotateSelectedOrActiveTool(180);
      return;
    }
    if (selection?.kind === 'opening' && currentMap) {
      history.pushSnapshotBeforeChange(currentMap, 'Flip opening', (doc) => {
        const op = doc.openings.find((o) => o.id === selection.id);
        if (!op) return;
        if (op.type === 'door') {
          if (op.hingeSide === 'start' && op.openDir === 1) op.hingeSide = 'end';
          else if (op.hingeSide === 'end' && op.openDir === 1) { op.hingeSide = 'start'; op.openDir = -1; }
          else if (op.hingeSide === 'start' && op.openDir === -1) op.hingeSide = 'end';
          else { op.hingeSide = 'start'; op.openDir = 1; }
        } else {
          op.sillSide = op.sillSide === -1 ? 1 : -1;
        }
      });
      persistCurrentMap('Flipped opening');
      updateContextInspector();
      drawEditor();
      return;
    }
    if (selection?.kind === 'assembly' && currentMap) {
      history.pushSnapshotBeforeChange(currentMap, 'Flip bay window projection', (doc) => {
        const asm = (doc.assemblies || []).find((a) => a.id === selection.id);
        if (asm) updateBayWindowAssembly(doc, asm.id, { outwardDir: asm.outwardDir === 1 ? -1 : 1 });
      });
      persistCurrentMap('Flipped bay projection');
      updateContextInspector();
      drawEditor();
      return;
    }
    if (selection?.kind === 'object') {
      rotateSelectedOrActiveTool(180);
    }
  }

  function buildWallMaterialOptionsHtml(selectedId) {
    return WALL_MATERIALS.map(
      (wm) => `<option value="${wm.id}" ${wm.id === selectedId ? 'selected' : ''}>${escapeHtml(wm.name)}</option>`
    ).join('');
  }

  function buildSurfaceMaterialOptionsHtml(selectedId) {
    return SURFACE_MATERIALS.map(
      (sm) => `<option value="${sm.id}" ${sm.id === selectedId ? 'selected' : ''}>${escapeHtml(sm.name)}</option>`
    ).join('');
  }

  function updateContextInspector() {
    if (!contextInspectorEl || !currentMap) return;
    const warnHtml = statusBannerMsg
      ? `<span style="color:#fbd38d;margin-left:8px;">⚠ ${escapeHtml(statusBannerMsg)}</span>`
      : '';

    // 1. Active Tool Inspector
    if (activeTool) {
      if (['wall_pencil', 'wall_chain', 'rect_room'].includes(activeTool.toolKind)) {
        const count = wallChainState?.vertices?.length || 0;
        const hint =
          activeTool.toolKind === 'wall_pencil'
            ? 'Click &amp; drag between vertices'
            : activeTool.toolKind === 'wall_chain'
              ? `Click vertices (${count} active) · Snap to start or <b>Enter</b> finishes`
              : 'Click &amp; drag opposite corners (4 walls)';
        contextInspectorEl.innerHTML = `
          <span><b>${escapeHtml(activeTool.name)}:</b> ${hint}</span>
          <label style="display:inline-flex;align-items:center;gap:4px;">Material
            <select id="ctx-active-wall-mat" style="padding:2px 6px;">${buildWallMaterialOptionsHtml(activeWallMaterial)}</select>
          </label>
          ${warnHtml}
        `;
        document.getElementById('ctx-active-wall-mat')?.addEventListener('change', (e) => {
          activeWallMaterial = e.target.value;
          if (wallChainState) wallChainState.wallType = activeWallMaterial;
          renderCatalogue();
          drawEditor();
        });
        return;
      }
      if (['surface_poly', 'surface_rect', 'surface_room_fill'].includes(activeTool.toolKind)) {
        const vCount = surfacePolyState?.points?.length || 0;
        const hint =
          activeTool.toolKind === 'surface_poly'
            ? `Click polygon vertices (${vCount} placed) · Click start vertex or press <b>Enter</b> to close`
            : activeTool.toolKind === 'surface_rect'
              ? 'Click &amp; drag fractional surface region (independent of gameplay cells)'
              : 'Click inside any enclosed room or bay window to fill architectural boundary';
        contextInspectorEl.innerHTML = `
          <span><b>${escapeHtml(activeTool.name)}:</b> ${hint}</span>
          <label style="display:inline-flex;align-items:center;gap:4px;">Surface
            <select id="ctx-active-surf-mat" style="padding:2px 6px;">${buildSurfaceMaterialOptionsHtml(activeSurfaceMaterial)}</select>
          </label>
          ${warnHtml}
        `;
        document.getElementById('ctx-active-surf-mat')?.addEventListener('change', (e) => {
          activeSurfaceMaterial = e.target.value;
          if (surfacePolyState) surfacePolyState.materialId = activeSurfaceMaterial;
          renderCatalogue();
          drawEditor();
        });
        return;
      }
      if (activeTool.toolKind === 'opening') {
        const isDoor = activeTool.openingType === 'door';
        contextInspectorEl.innerHTML = `
          <span><b>${escapeHtml(activeTool.name)}:</b> Hover any horizontal, vertical, or diagonal wall to attach.</span>
          ${isDoor ? `
            <button type="button" id="ctx-door-hinge" class="btn btn-secondary btn-sm">Hinge: ${doorHingeSide === 'start' ? 'Left' : 'Right'}</button>
            <button type="button" id="ctx-door-swing" class="btn btn-secondary btn-sm">Swing: ${doorOpenDir > 0 ? 'Inward (+)' : 'Outward (−)'}</button>
          ` : ''}
          ${warnHtml}
        `;
        document.getElementById('ctx-door-hinge')?.addEventListener('click', () => {
          doorHingeSide = doorHingeSide === 'start' ? 'end' : 'start';
          updateContextInspector();
          drawEditor();
        });
        document.getElementById('ctx-door-swing')?.addEventListener('click', () => {
          doorOpenDir = doorOpenDir === 1 ? -1 : 1;
          updateContextInspector();
          drawEditor();
        });
        return;
      }
      if (activeTool.toolKind === 'bay_window') {
        contextInspectorEl.innerHTML = `
          <span><b>Victorian Bay Prefab:</b> Hover host wall to attach</span>
          <label style="display:inline-flex;align-items:center;gap:4px;">W
            <input type="number" id="ctx-bay-tool-w" min="0.75" max="3.5" step="0.25" value="${bayToolConfig.width}" style="width:58px;padding:2px 5px;" />
          </label>
          <label style="display:inline-flex;align-items:center;gap:4px;">Depth
            <input type="number" id="ctx-bay-tool-d" min="0.2" max="1.25" step="0.125" value="${bayToolConfig.depth}" style="width:62px;padding:2px 5px;" />
          </label>
          <label style="display:inline-flex;align-items:center;gap:4px;">Shoulder
            <select id="ctx-bay-tool-ang" style="padding:2px 5px;">
              <option value="45" ${bayToolConfig.shoulderAngle === 45 ? 'selected' : ''}>45°</option>
              <option value="60" ${bayToolConfig.shoulderAngle === 60 ? 'selected' : ''}>60°</option>
              <option value="90" ${bayToolConfig.shoulderAngle === 90 ? 'selected' : ''}>90° Box</option>
            </select>
          </label>
          <button type="button" id="ctx-bay-tool-flip" class="btn btn-secondary btn-sm">Side: ${bayOutwardDir > 0 ? 'Out (+)' : 'In (−)'}</button>
          ${warnHtml}
        `;
        document.getElementById('ctx-bay-tool-w')?.addEventListener('change', (e) => {
          bayToolConfig.width = Math.max(0.75, Math.min(3.5, Number(e.target.value) || 1.5));
          drawEditor();
        });
        document.getElementById('ctx-bay-tool-d')?.addEventListener('change', (e) => {
          bayToolConfig.depth = Math.max(0.2, Math.min(1.25, Number(e.target.value) || 0.375));
          drawEditor();
        });
        document.getElementById('ctx-bay-tool-ang')?.addEventListener('change', (e) => {
          bayToolConfig.shoulderAngle = Number(e.target.value) || 45;
          drawEditor();
        });
        document.getElementById('ctx-bay-tool-flip')?.addEventListener('click', () => flipActiveOrSelected());
        return;
      }
      if (activeTool.toolKind === 'scene_asset') {
        contextInspectorEl.innerHTML = `<span><b>Placing ${escapeHtml(activeTool.name)}:</b> Click map to place · Mouse wheel or <b>R</b> rotates · Auto-aligns to diagonal &amp; straight walls · <b>Esc</b> cancels.</span>${warnHtml}`;
        return;
      }
      if (activeTool.toolKind === 'gameplay' && activeTool.gameplay?.kind === 'room_label') {
        contextInspectorEl.innerHTML = `
          <span><b>Room Label Stamp:</b> Click any cell to apply label (blank clears)</span>
          <input type="text" id="ctx-label-stamp-input" value="${escapeHtml(roomLabelStampText)}" placeholder="e.g. Living Room" style="width:160px;padding:2px 7px;" />
          ${warnHtml}
        `;
        document.getElementById('ctx-label-stamp-input')?.addEventListener('input', (e) => {
          roomLabelStampText = e.target.value;
        });
        return;
      }
      if (activeTool.toolKind === 'gameplay') {
        contextInspectorEl.innerHTML = `
          <span><b>Gameplay Grid Tool (${escapeHtml(activeTool.name)}):</b> Click or drag across cells.</span>
          <button type="button" id="ctx-clear-all-gameplay" class="btn btn-secondary btn-sm" style="color:#fc8181;">Clear All Hazards &amp; Labels</button>
          ${warnHtml}
        `;
        document.getElementById('ctx-clear-all-gameplay')?.addEventListener('click', () => {
          if (!window.confirm('Clear all hazard overlays and room labels from the gameplay grid? Architecture and furniture remain untouched.')) return;
          history.pushSnapshotBeforeChange(currentMap, 'Clear gameplay hazards and labels', (doc) => {
            doc.grid.forEach((row) => row.forEach((cell) => {
              cell.hazard = null;
              cell.label = '';
            }));
          });
          persistCurrentMap('Cleared gameplay overlays');
          drawEditor();
        });
        return;
      }
      contextInspectorEl.innerHTML = `<span>Active Tool: <b>${escapeHtml(activeTool.name)}</b> · Click or drag on map · <b>Esc</b> cancels.</span>${warnHtml}`;
      return;
    }

    // 2. Selected Visual Surface Region Inspector (Stage G Sections 24–26)
    if (selection?.kind === 'surface_region') {
      const sr = (currentMap.surfaceRegions || []).find((r) => r.id === selection.id);
      if (sr) {
        const cleanMat = String(sr.materialId || 'floor_wood').replace(/^surface\./, '');
        contextInspectorEl.innerHTML = `
          <span><b>Surface Polygon (${sr.points.length} vertices):</b></span>
          <label style="display:inline-flex;align-items:center;gap:3px;">Material
            <select id="ctx-sr-mat" style="padding:2px 5px;">${buildSurfaceMaterialOptionsHtml(cleanMat)}</select>
          </label>
          <label style="display:inline-flex;align-items:center;gap:3px;">Scale
            <input type="number" id="ctx-sr-scale" min="0.25" max="3" step="0.25" value="${Number(sr.textureScale || 1).toFixed(2)}" style="width:56px;padding:2px 4px;" />
          </label>
          <label style="display:inline-flex;align-items:center;gap:3px;">Tex Rot°
            <input type="number" id="ctx-sr-rot" min="0" max="345" step="15" value="${Math.round(sr.textureRotation || 0)}" style="width:54px;padding:2px 4px;" />
          </label>
          <button type="button" id="ctx-sr-up" class="btn btn-secondary btn-sm">Layer +</button>
          <button type="button" id="ctx-sr-down" class="btn btn-secondary btn-sm">Layer −</button>
          <button type="button" id="ctx-sr-del" class="btn btn-secondary btn-sm" style="color:#fc8181;">Delete Region</button>
          <span style="font-size:0.69rem;">Drag cyan vertex handles to reshape; gameplay cells remain unchanged.</span>
          ${warnHtml}
        `;
        document.getElementById('ctx-sr-mat')?.addEventListener('change', (e) => {
          history.pushSnapshotBeforeChange(currentMap, 'Change surface region material', (doc) => {
            const target = (doc.surfaceRegions || []).find((r) => r.id === sr.id);
            if (target) target.materialId = e.target.value;
          });
          persistCurrentMap('Updated surface region material');
          drawEditor();
        });
        document.getElementById('ctx-sr-scale')?.addEventListener('change', (e) => {
          const val = Math.max(0.25, Math.min(4.0, Number(e.target.value) || 1));
          history.pushSnapshotBeforeChange(currentMap, 'Scale surface texture', (doc) => {
            const target = (doc.surfaceRegions || []).find((r) => r.id === sr.id);
            if (target) target.textureScale = val;
          });
          persistCurrentMap('Updated surface texture scale');
          drawEditor();
        });
        document.getElementById('ctx-sr-rot')?.addEventListener('change', (e) => {
          const val = Number(e.target.value) || 0;
          history.pushSnapshotBeforeChange(currentMap, 'Rotate surface texture', (doc) => {
            const target = (doc.surfaceRegions || []).find((r) => r.id === sr.id);
            if (target) target.textureRotation = val;
          });
          persistCurrentMap('Updated surface texture rotation');
          drawEditor();
        });
        document.getElementById('ctx-sr-up')?.addEventListener('click', () => {
          history.pushSnapshotBeforeChange(currentMap, 'Raise surface region', (doc) => {
            const target = (doc.surfaceRegions || []).find((r) => r.id === sr.id);
            if (target) target.zIndex = (target.zIndex || 0) + 1;
          });
          persistCurrentMap('Raised surface layer');
          drawEditor();
        });
        document.getElementById('ctx-sr-down')?.addEventListener('click', () => {
          history.pushSnapshotBeforeChange(currentMap, 'Lower surface region', (doc) => {
            const target = (doc.surfaceRegions || []).find((r) => r.id === sr.id);
            if (target) target.zIndex = (target.zIndex || 0) - 1;
          });
          persistCurrentMap('Lowered surface layer');
          drawEditor();
        });
        document.getElementById('ctx-sr-del')?.addEventListener('click', () => deleteSelectedElement());
        return;
      }
    }

    // 3. Selected Furniture / Scene Object Inspector (with Universal Asset Representation Switcher!)
    if (selection?.kind === 'object') {
      const obj = currentMap.sceneObjects.find((o) => o.id === selection.id);
      if (obj) {
        const sem = assetRegistry.getSemanticAsset(obj.assetId);
        const reps = assetRegistry.getRepresentationsForSemantic(obj.assetId);
        const repOpts = [
          `<option value="" ${!obj.representationId ? 'selected' : ''}>Inherit Active Style</option>`,
          ...reps.map(
            (r) => `<option value="${escapeHtml(r.id)}" ${obj.representationId === r.id ? 'selected' : ''}>${escapeHtml(r.label)}</option>`
          ),
        ].join('');

        contextInspectorEl.innerHTML = `
          <span><b>${escapeHtml(sem?.name || obj.assetId)}:</b> ${obj.w.toFixed(2)}×${obj.h.toFixed(2)}t · ${Math.round(obj.rotation || 0)}°</span>
          <label style="display:inline-flex;align-items:center;gap:3px;" title="Override graphical representation without changing position, dimensions, or semantic identity">Graphic
            <select id="ctx-obj-rep" style="max-width:170px;padding:2px 5px;">${repOpts}</select>
          </label>
          <button type="button" id="ctx-obj-forward" class="btn btn-secondary btn-sm">Forward</button>
          <button type="button" id="ctx-obj-backward" class="btn btn-secondary btn-sm">Backward</button>
          <button type="button" id="ctx-obj-dup" class="btn btn-secondary btn-sm">Duplicate</button>
          <button type="button" id="ctx-obj-reset-size" class="btn btn-secondary btn-sm">Reset Size</button>
          <button type="button" id="ctx-obj-del" class="btn btn-secondary btn-sm" style="color:#fc8181;">Delete</button>
          ${warnHtml}
        `;
        document.getElementById('ctx-obj-rep')?.addEventListener('change', (e) => {
          const chosenRep = e.target.value || null;
          history.pushSnapshotBeforeChange(currentMap, 'Override object representation', (doc) => {
            const target = doc.sceneObjects.find((o) => o.id === obj.id);
            if (target) target.representationId = chosenRep;
          });
          persistCurrentMap('Updated object graphic variant');
          drawEditor();
        });
        document.getElementById('ctx-obj-forward')?.addEventListener('click', () => {
          const idx = currentMap.sceneObjects.findIndex((o) => o.id === obj.id);
          if (idx >= 0 && idx < currentMap.sceneObjects.length - 1) {
            history.pushSnapshotBeforeChange(currentMap, 'Bring object forward', (doc) => {
              const [it] = doc.sceneObjects.splice(idx, 1);
              doc.sceneObjects.splice(idx + 1, 0, it);
            });
            persistCurrentMap('Reordered object layer');
            drawEditor();
          }
        });
        document.getElementById('ctx-obj-backward')?.addEventListener('click', () => {
          const idx = currentMap.sceneObjects.findIndex((o) => o.id === obj.id);
          if (idx > 0) {
            history.pushSnapshotBeforeChange(currentMap, 'Send object backward', (doc) => {
              const [it] = doc.sceneObjects.splice(idx, 1);
              doc.sceneObjects.splice(idx - 1, 0, it);
            });
            persistCurrentMap('Reordered object layer');
            drawEditor();
          }
        });
        document.getElementById('ctx-obj-dup')?.addEventListener('click', () => {
          let dupId = null;
          history.pushSnapshotBeforeChange(currentMap, 'Duplicate object', (doc) => {
            const src = doc.sceneObjects.find((o) => o.id === obj.id);
            if (!src) return;
            const copy = { ...src, id: nextMapEntityId('obj'), x: src.x + 0.25, y: src.y + 0.25 };
            doc.sceneObjects.push(copy);
            dupId = copy.id;
          });
          if (dupId) {
            selection = { kind: 'object', id: dupId };
            persistCurrentMap('Duplicated object');
            updateContextInspector();
            drawEditor();
          }
        });
        document.getElementById('ctx-obj-reset-size')?.addEventListener('click', () => {
          if (!sem?.defaultDimensions) return;
          history.pushSnapshotBeforeChange(currentMap, 'Reset object footprint', (doc) => {
            const target = doc.sceneObjects.find((o) => o.id === obj.id);
            if (target) {
              target.w = sem.defaultDimensions.w;
              target.h = sem.defaultDimensions.h;
            }
          });
          persistCurrentMap('Reset object size');
          updateContextInspector();
          drawEditor();
        });
        document.getElementById('ctx-obj-del')?.addEventListener('click', () => deleteSelectedElement());
        return;
      }
    }

    // 4. Selected Wall Inspector
    if (selection?.kind === 'wall') {
      const wall = currentMap.walls.find((w) => w.id === selection.id);
      if (wall) {
        const m = getWallMetrics(wall);
        contextInspectorEl.innerHTML = `
          <span><b>Selected Wall:</b> ${m.length.toFixed(2)} tiles · ${Math.round(m.angleDeg)}° (${wall.openingIds?.length || 0} openings)</span>
          <select id="ctx-wall-type" style="padding:2px 6px;">${buildWallMaterialOptionsHtml(wall.type)}</select>
          <label style="display:inline-flex;align-items:center;gap:4px;">Thick
            <input type="number" id="ctx-wall-thick" min="0.05" max="0.25" step="0.01" value="${Number(wall.thickness || 0.1).toFixed(2)}" style="width:58px;padding:2px 5px;" />
          </label>
          <button type="button" id="ctx-wall-split" class="btn btn-secondary btn-sm">Split Midpoint</button>
          <button type="button" id="ctx-wall-del" class="btn btn-secondary btn-sm" style="color:#fc8181;">Delete Wall</button>
          ${warnHtml}
        `;
        document.getElementById('ctx-wall-type')?.addEventListener('change', (e) => {
          const mat = getWallMaterial(e.target.value);
          history.pushSnapshotBeforeChange(currentMap, 'Change wall material', (doc) => {
            const w = doc.walls.find((item) => item.id === wall.id);
            if (w) {
              w.type = mat.id;
              w.thickness = mat.thickness;
              w.styleRef = mat.styleRef;
            }
          });
          persistCurrentMap('Updated wall material');
          updateContextInspector();
          drawEditor();
        });
        document.getElementById('ctx-wall-thick')?.addEventListener('change', (e) => {
          const val = Math.max(0.05, Math.min(0.28, Number(e.target.value) || 0.1));
          history.pushSnapshotBeforeChange(currentMap, 'Change wall thickness', (doc) => {
            const w = doc.walls.find((item) => item.id === wall.id);
            if (w) w.thickness = val;
          });
          persistCurrentMap('Updated wall thickness');
          drawEditor();
        });
        document.getElementById('ctx-wall-split')?.addEventListener('click', () => {
          let splitRes = null;
          history.pushSnapshotBeforeChange(currentMap, 'Split wall', (doc) => {
            splitRes = splitWallAtOffset(doc, wall.id, m.length / 2);
          });
          if (splitRes?.ok) {
            selection = { kind: 'wall', id: splitRes.firstWall.id };
            statusBannerMsg = '';
            persistCurrentMap('Split wall segment');
          } else {
            statusBannerMsg = splitRes?.reason || 'Could not split wall at midpoint.';
          }
          updateContextInspector();
          drawEditor();
        });
        document.getElementById('ctx-wall-del')?.addEventListener('click', () => deleteSelectedElement());
        return;
      }
    }

    // 5. Selected Opening Inspector
    if (selection?.kind === 'opening') {
      const op = currentMap.openings.find((o) => o.id === selection.id);
      if (op) {
        const isDoor = op.type === 'door';
        contextInspectorEl.innerHTML = `
          <span><b>Selected ${isDoor ? 'Doorway' : 'Sash Window'}:</b> Offset ${op.offset.toFixed(2)} tiles</span>
          <label style="display:inline-flex;align-items:center;gap:4px;">Width
            <input type="number" id="ctx-op-width" min="0.3" max="2.8" step="0.05" value="${op.width.toFixed(2)}" style="width:58px;padding:2px 5px;" />
          </label>
          ${isDoor ? `
            <button type="button" id="ctx-op-hinge" class="btn btn-secondary btn-sm">Hinge: ${op.hingeSide === 'start' ? 'Left' : 'Right'}</button>
            <button type="button" id="ctx-op-swing" class="btn btn-secondary btn-sm">Swing: ${op.openDir > 0 ? 'Side +' : 'Side −'}</button>
          ` : `
            <button type="button" id="ctx-op-sill" class="btn btn-secondary btn-sm">Flip Sill (F)</button>
          `}
          <button type="button" id="ctx-op-del" class="btn btn-secondary btn-sm" style="color:#fc8181;">Delete Opening</button>
          ${warnHtml}
        `;
        document.getElementById('ctx-op-width')?.addEventListener('change', (e) => {
          const nextW = Math.max(0.25, Math.min(3.0, Number(e.target.value) || op.width));
          const host = currentMap.walls.find((w) => w.id === op.wallId);
          const check = host ? validateOpeningOnWall(currentMap, host, op.offset, nextW, op.id) : { valid: false };
          if (!check.valid) {
            statusBannerMsg = check.reason || 'Width does not fit on host wall.';
            updateContextInspector();
            return;
          }
          history.pushSnapshotBeforeChange(currentMap, 'Resize opening', (doc) => {
            const target = doc.openings.find((o) => o.id === op.id);
            if (target) target.width = nextW;
          });
          statusBannerMsg = '';
          persistCurrentMap('Resized opening');
          updateContextInspector();
          drawEditor();
        });
        document.getElementById('ctx-op-hinge')?.addEventListener('click', () => {
          history.pushSnapshotBeforeChange(currentMap, 'Change door hinge', (doc) => {
            const target = doc.openings.find((o) => o.id === op.id);
            if (target) target.hingeSide = target.hingeSide === 'start' ? 'end' : 'start';
          });
          persistCurrentMap('Updated door hinge');
          updateContextInspector();
          drawEditor();
        });
        document.getElementById('ctx-op-swing')?.addEventListener('click', () => {
          history.pushSnapshotBeforeChange(currentMap, 'Change door swing direction', (doc) => {
            const target = doc.openings.find((o) => o.id === op.id);
            if (target) target.openDir = target.openDir === 1 ? -1 : 1;
          });
          persistCurrentMap('Updated door swing');
          updateContextInspector();
          drawEditor();
        });
        document.getElementById('ctx-op-sill')?.addEventListener('click', () => flipActiveOrSelected());
        document.getElementById('ctx-op-del')?.addEventListener('click', () => deleteSelectedElement());
        return;
      }
    }

    // 6. Selected Bay Window Prefab Inspector (with Interior Bay Floor Surface Selector!)
    if (selection?.kind === 'assembly') {
      const asm = (currentMap.assemblies || []).find((a) => a.id === selection.id);
      if (asm) {
        const bayFloorMat = asm.floorMaterialId || 'floor_wood';
        contextInspectorEl.innerHTML = `
          <span><b>Victorian Bay Prefab:</b></span>
          <label style="display:inline-flex;align-items:center;gap:3px;">W
            <input type="number" id="ctx-asm-w" min="0.6" max="3.5" step="0.25" value="${asm.width}" style="width:54px;padding:2px 4px;" />
          </label>
          <label style="display:inline-flex;align-items:center;gap:3px;">Depth
            <input type="number" id="ctx-asm-d" min="0.15" max="1.25" step="0.125" value="${asm.depth}" style="width:58px;padding:2px 4px;" />
          </label>
          <label style="display:inline-flex;align-items:center;gap:3px;">Angle
            <select id="ctx-asm-ang" style="padding:2px 4px;">
              <option value="45" ${Math.round(asm.shoulderAngle) === 45 ? 'selected' : ''}>45°</option>
              <option value="60" ${Math.round(asm.shoulderAngle) === 60 ? 'selected' : ''}>60°</option>
              <option value="90" ${Math.round(asm.shoulderAngle) === 90 ? 'selected' : ''}>90°</option>
            </select>
          </label>
          <label style="display:inline-flex;align-items:center;gap:3px;">Glazing
            <select id="ctx-asm-glaze" style="padding:2px 4px;">
              <option value="all" ${asm.glazing === 'all' ? 'selected' : ''}>All 3 Facets</option>
              <option value="front_only" ${asm.glazing === 'front_only' ? 'selected' : ''}>Front Only</option>
              <option value="shoulders_only" ${asm.glazing === 'shoulders_only' ? 'selected' : ''}>Shoulders</option>
              <option value="none" ${asm.glazing === 'none' ? 'selected' : ''}>Solid</option>
            </select>
          </label>
          <label style="display:inline-flex;align-items:center;gap:3px;">Bay Floor
            <select id="ctx-asm-floor" style="padding:2px 4px;">${buildSurfaceMaterialOptionsHtml(bayFloorMat)}</select>
          </label>
          <button type="button" id="ctx-asm-flip" class="btn btn-secondary btn-sm">Flip (F)</button>
          <button type="button" id="ctx-asm-ungroup" class="btn btn-secondary btn-sm">Ungroup</button>
          <button type="button" id="ctx-asm-del" class="btn btn-secondary btn-sm" style="color:#fc8181;">Delete</button>
          ${warnHtml}
        `;
        const applyBayPatch = (label, patch) => {
          let res = null;
          history.pushSnapshotBeforeChange(currentMap, label, (doc) => {
            res = updateBayWindowAssembly(doc, asm.id, patch);
          });
          if (res?.ok) {
            statusBannerMsg = '';
            persistCurrentMap(label);
          } else {
            statusBannerMsg = res?.reason || 'Invalid bay dimensions.';
          }
          updateContextInspector();
          drawEditor();
        };
        document.getElementById('ctx-asm-w')?.addEventListener('change', (e) => applyBayPatch('Resize bay width', { width: Number(e.target.value) }));
        document.getElementById('ctx-asm-d')?.addEventListener('change', (e) => applyBayPatch('Resize bay depth', { depth: Number(e.target.value) }));
        document.getElementById('ctx-asm-ang')?.addEventListener('change', (e) => applyBayPatch('Change bay shoulder angle', { shoulderAngle: Number(e.target.value) }));
        document.getElementById('ctx-asm-glaze')?.addEventListener('change', (e) => applyBayPatch('Update bay glazing', { glazing: e.target.value }));
        document.getElementById('ctx-asm-floor')?.addEventListener('change', (e) => applyBayPatch('Update bay interior floor', { floorMaterialId: e.target.value }));
        document.getElementById('ctx-asm-flip')?.addEventListener('click', () => flipActiveOrSelected());
        document.getElementById('ctx-asm-ungroup')?.addEventListener('click', () => {
          let res = null;
          history.pushSnapshotBeforeChange(currentMap, 'Ungroup bay window prefab', (doc) => {
            res = ungroupBayWindowAssembly(doc, asm.id);
          });
          if (res?.ok) {
            selection = res.wallIds?.[1] ? { kind: 'wall', id: res.wallIds[1] } : null;
            persistCurrentMap('Ungrouped bay into walls & windows');
            updateContextInspector();
            drawEditor();
          }
        });
        document.getElementById('ctx-asm-del')?.addEventListener('click', () => deleteSelectedElement());
        return;
      }
    }

    // 7. Idle Direct Manipulation Mode
    const cell = currentMap.grid?.[selectedCell.r]?.[selectedCell.c];
    const cellCoord = `${getRowLabel(selectedCell.r)}${selectedCell.c + 1}`;
    contextInspectorEl.innerHTML = `
      <span><b>Direct Select &amp; Move:</b> Click furniture, surface polygons, walls, openings, or bays · Wheel zooms · <b>Space+Drag</b> pans.</span>
      <span style="margin-left:auto;display:inline-flex;align-items:center;gap:5px;">
        Cell <b>${cellCoord}</b> Label:
        <input type="text" id="cell-label-input" value="${escapeHtml(cell?.label || '')}" placeholder="Room label..." style="width:124px;padding:2px 6px;" />
        <button type="button" id="btn-apply-label" class="btn btn-secondary btn-sm">Set</button>
      </span>
      ${warnHtml}
    `;
    document.getElementById('btn-apply-label')?.addEventListener('click', () => {
      const input = document.getElementById('cell-label-input');
      if (!input || !currentMap.grid?.[selectedCell.r]?.[selectedCell.c]) return;
      const nextLbl = input.value.trim();
      history.pushSnapshotBeforeChange(currentMap, `Set label on ${cellCoord}`, (doc) => {
        doc.grid[selectedCell.r][selectedCell.c].label = nextLbl;
      });
      persistCurrentMap(`Updated ${cellCoord} label`);
      drawEditor();
    });
  }

  // ==================== GHOST PREVIEW & RENDER ====================

  function buildCurrentOverlay() {
    let ghost = null;
    let snapIndicator = null;
    effectivePreviewRotation = null;

    if (wallPencilDrag) {
      const { start, current, wallType } = wallPencilDrag;
      const seg = createCanonicalWall({ id: 'ghost-pencil', x1: start.x, y1: start.y, x2: current.x, y2: current.y, type: wallType });
      const m = getWallMetrics(seg);
      effectivePreviewRotation = m.angleDeg;
      ghost = {
        kind: 'walls',
        segments: [seg],
        readout: `${m.length.toFixed(2)} tiles · ${Math.round(m.angleDeg)}°`,
        readoutPos: { x: (start.x + current.x) / 2, y: (start.y + current.y) / 2 },
      };
      snapIndicator = current;
    } else if (wallChainState && wallChainState.vertices.length > 0 && wallChainState.current) {
      const last = wallChainState.vertices[wallChainState.vertices.length - 1];
      const cur = wallChainState.current;
      const seg = createCanonicalWall({ id: 'ghost-chain', x1: last.x, y1: last.y, x2: cur.x, y2: cur.y, type: wallChainState.wallType });
      const m = getWallMetrics(seg);
      effectivePreviewRotation = m.angleDeg;
      ghost = {
        kind: 'walls',
        segments: [seg],
        readout: cur.closedChain ? `Close Shape (${m.length.toFixed(2)}t · ${Math.round(m.angleDeg)}°)` : `${m.length.toFixed(2)} tiles · ${Math.round(m.angleDeg)}°`,
        readoutPos: { x: (last.x + cur.x) / 2, y: (last.y + cur.y) / 2 },
      };
      snapIndicator = cur;
    } else if (rectRoomDrag) {
      const preview = buildRectangularRoomPreview(rectRoomDrag.start, rectRoomDrag.current, rectRoomDrag.wallType);
      ghost = {
        kind: 'walls',
        segments: preview.segments,
        readout: `${preview.width.toFixed(2)} × ${preview.height.toFixed(2)} tiles`,
        readoutPos: { x: (preview.minX + preview.maxX) / 2, y: preview.minY },
      };
      snapIndicator = rectRoomDrag.current;
    } else if (surfacePolyState && surfacePolyState.points.length > 0) {
      const previewPts = surfacePolyState.current
        ? [...surfacePolyState.points, surfacePolyState.current]
        : surfacePolyState.points;
      ghost = {
        kind: 'surface_poly',
        points: previewPts,
        materialId: surfacePolyState.materialId || activeSurfaceMaterial,
      };
      snapIndicator = surfacePolyState.current;
    } else if (surfaceRectDrag) {
      const pts = buildRectangularSurfacePoints(surfaceRectDrag.start, surfaceRectDrag.current);
      ghost = {
        kind: 'surface_poly',
        points: pts,
        materialId: surfaceRectDrag.materialId || activeSurfaceMaterial,
      };
      snapIndicator = surfaceRectDrag.current;
    } else if (hoverWorld && activeTool) {
      if (['wall_pencil', 'wall_chain', 'rect_room', 'surface_poly', 'surface_rect'].includes(activeTool.toolKind)) {
        snapIndicator = resolveArchitecturalVertex(currentMap, hoverWorld.tx, hoverWorld.ty, {
          spatialSnap,
          angleSnap: 0,
          contextualSnap,
          altBypass: Boolean(hoverWorld.altKey),
        });
      } else if (activeTool.toolKind === 'surface_room_fill') {
        const enc = computeEnclosedRoomPolygon(currentMap, hoverWorld.tx, hoverWorld.ty);
        if (enc?.points?.length >= 3) {
          ghost = {
            kind: 'surface_poly',
            points: enc.points,
            materialId: activeSurfaceMaterial,
          };
        }
      } else if (activeTool.toolKind === 'opening') {
        const res = resolveOpeningPlacement(currentMap, hoverWorld.tx, hoverWorld.ty, {
          type: activeTool.openingType,
          width: activeTool.width,
          hingeSide: doorHingeSide,
          openDir: doorOpenDir,
          sillSide: doorOpenDir,
          spatialSnap,
          altBypass: Boolean(hoverWorld.altKey),
        });
        if (res) {
          effectivePreviewRotation = res.angleDeg;
          ghost = { kind: 'opening', opening: res.opening, hostWall: res.hostWall, invalid: !res.valid };
        }
      } else if (activeTool.toolKind === 'bay_window') {
        const res = resolveBayWindowPlacement(currentMap, hoverWorld.tx, hoverWorld.ty, {
          ...bayToolConfig,
          outwardDir: bayOutwardDir,
          spatialSnap,
          altBypass: Boolean(hoverWorld.altKey),
        });
        if (res) {
          effectivePreviewRotation = res.angleDeg;
          ghost = { kind: 'bay_window', geom: res.geom, invalid: !res.valid };
        }
      } else if (activeTool.toolKind === 'scene_asset' && activeTool.semAsset) {
        const sem = activeTool.semAsset;
        const objSpec = {
          w: sem.defaultDimensions?.w || 1,
          h: sem.defaultDimensions?.h || 1,
          attachment: sem.attachment,
          anchor: sem.anchor,
        };
        const resolved = resolveFurniturePlacement(
          currentMap,
          objSpec,
          hoverWorld.tx,
          hoverWorld.ty,
          toolRotation,
          {
            spatialSnap,
            contextualSnap,
            altBypass: Boolean(hoverWorld.altKey),
          }
        );
        effectivePreviewRotation = resolved.rotation;
        ghost = {
          kind: 'object',
          assetId: activeTool.id,
          x: resolved.x,
          y: resolved.y,
          w: objSpec.w,
          h: objSpec.h,
          rotation: resolved.rotation,
          wallSnapped: resolved.wallSnapped,
        };
      } else if (activeTool.toolKind === 'surface' || activeTool.toolKind === 'gameplay') {
        const r = Math.floor(hoverWorld.ty);
        const c = Math.floor(hoverWorld.tx);
        if (r >= 0 && r < currentMap.rows && c >= 0 && c < currentMap.cols) {
          ghost = {
            kind: 'cell',
            cell: { r, c },
            color: activeTool.color || activeTool.gameplay?.fill || 'rgba(212, 175, 55, 0.3)',
          };
        }
      }
    }

    updateRotationReadout();

    return {
      selection,
      snapStep: spatialSnap,
      showSubgridCell: hoverWorld ? { r: Math.floor(hoverWorld.ty), c: Math.floor(hoverWorld.tx) } : null,
      ghost,
      snapIndicator,
    };
  }

  function drawEditor() {
    if (!canvas || !currentMap) return;
    const metrics = getBoardMetrics(currentMap);
    if (canvas.width !== metrics.boardW || canvas.height !== metrics.boardH) {
      canvas.width = metrics.boardW;
      canvas.height = metrics.boardH;
    }
    renderMapToCanvas(canvas, currentMap, {
      isExport: false,
      camera,
      showHazardOverlay: toggleHazardEl ? toggleHazardEl.checked : true,
      showGridLines: toggleGridEl ? toggleGridEl.checked : true,
      overlay: buildCurrentOverlay(),
      onAssetLoad: () => drawEditor(),
    });
  }

  function applyCellBrushAt(r, c) {
    if (!currentMap || r < 0 || r >= currentMap.rows || c < 0 || c >= currentMap.cols) return;
    const cell = currentMap.grid[r][c];
    if (activeTool?.toolKind === 'surface') {
      cell.terrain = activeTool.surfaceId;
    } else if (activeTool?.toolKind === 'gameplay') {
      const g = activeTool.gameplay;
      if (g.kind === 'hazard') {
        if (!currentMap.metadata?.sourceCollection) cell.hazard = g.hazardId;
      } else if (g.kind === 'start_pawn') {
        if (!cell.excluded) currentMap.startCoord = { r, c };
      } else if (g.kind === 'room_label') {
        cell.label = roomLabelStampText.trim();
      }
    }
  }

  // ==================== POINTER, WHEEL & KEYBOARD INTERACTION ====================

  canvas?.addEventListener('contextmenu', (e) => e.preventDefault());

  canvas?.addEventListener('wheel', (e) => {
    if (!currentMap) return;
    ctrlTapCandidate = false;
    e.preventDefault();

    const shouldRotateObject =
      !e.ctrlKey &&
      (activeTool?.toolKind === 'scene_asset' ||
        Boolean(objectDrag) ||
        (e.altKey && selection?.kind === 'object'));

    if (shouldRotateObject) {
      const now = performance.now();
      if (now - lastWheelTime > 250) wheelAccum = 0;
      lastWheelTime = now;
      const mult = e.deltaMode === 1 ? 16 : (e.deltaMode === 2 ? 400 : 1);
      const dy = e.deltaY * mult;
      const dir = dy > 0 ? 1 : -1;
      if (dir !== lastWheelDir) {
        wheelAccum = 0;
        lastWheelDir = dir;
      }
      wheelAccum += Math.abs(dy);
      if (wheelAccum >= 55) {
        wheelAccum = 0;
        const step = e.shiftKey ? 5 : 15;
        rotateSelectedOrActiveTool(dir * step);
      }
      return;
    }

    const pt = eventToWorld(e, canvas, camera, getBoardMetrics(currentMap));
    const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
    zoomAroundCanvasPoint((camera.zoom || 1) * factor, pt.canvasX, pt.canvasY);
  }, { passive: false });

  canvas?.addEventListener('mousedown', (e) => {
    if (!currentMap) return;
    const pt = eventToWorld(e, canvas, camera, getBoardMetrics(currentMap));
    hoverWorld = { ...pt, altKey: e.altKey };

    if (e.button === 1 || (e.button === 0 && spacePanningHeld)) {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      panDrag = {
        startClientX: e.clientX,
        startClientY: e.clientY,
        scaleX: canvas.width / Math.max(1, rect.width),
        scaleY: canvas.height / Math.max(1, rect.height),
        origPanX: camera.panX,
        origPanY: camera.panY,
      };
      updateCanvasCursor();
      return;
    }

    if (e.button === 2) {
      if (!cancelActiveConstructionOnly() && activeTool) {
        setActiveTool(null);
      }
      drawEditor();
      return;
    }
    if (e.button !== 0) return;

    // 1. Wall Pencil (uses activeWallMaterial!)
    if (activeTool?.toolKind === 'wall_pencil') {
      const start = resolveArchitecturalVertex(currentMap, pt.tx, pt.ty, {
        spatialSnap,
        angleSnap: 0,
        contextualSnap,
        altBypass: e.altKey,
      });
      wallPencilDrag = { start, current: start, wallType: activeWallMaterial };
      drawEditor();
      return;
    }

    // 2. Connected Wall Pencil (uses activeWallMaterial!)
    if (activeTool?.toolKind === 'wall_chain') {
      if (!wallChainState) {
        const start = resolveArchitecturalVertex(currentMap, pt.tx, pt.ty, {
          spatialSnap,
          angleSnap: 0,
          contextualSnap,
          altBypass: e.altKey,
        });
        history.beginGesture(currentMap, 'Connected wall chain');
        wallChainState = {
          vertices: [start],
          current: start,
          wallType: activeWallMaterial,
          segmentsAdded: 0,
        };
        updateContextInspector();
        drawEditor();
        return;
      }
      const last = wallChainState.vertices[wallChainState.vertices.length - 1];
      const chainStart = wallChainState.vertices.length >= 2 ? wallChainState.vertices[0] : null;
      const nextPt = resolveArchitecturalVertex(currentMap, pt.tx, pt.ty, {
        anchor: last,
        chainStart,
        spatialSnap,
        angleSnap,
        contextualSnap,
        altBypass: e.altKey,
      });
      const res = addWallSegment(currentMap, {
        x1: last.x,
        y1: last.y,
        x2: nextPt.x,
        y2: nextPt.y,
        type: activeWallMaterial,
      });
      if (res.ok) {
        wallChainState.segmentsAdded += 1;
        wallChainState.vertices.push({ x: nextPt.x, y: nextPt.y });
        wallChainState.current = { x: nextPt.x, y: nextPt.y };
        statusBannerMsg = '';
        if (nextPt.closedChain) {
          wallChainState = null;
          history.commitGesture(currentMap, 'Closed connected wall polygon');
          persistCurrentMap('Closed wall polygon');
        }
      } else {
        statusBannerMsg = res.reason;
      }
      updateContextInspector();
      drawEditor();
      return;
    }

    // 3. Rectangular Room Builder (uses activeWallMaterial!)
    if (activeTool?.toolKind === 'rect_room') {
      const start = resolveArchitecturalVertex(currentMap, pt.tx, pt.ty, {
        spatialSnap,
        angleSnap: 0,
        contextualSnap,
        altBypass: e.altKey,
      });
      rectRoomDrag = { start, current: start, wallType: activeWallMaterial };
      drawEditor();
      return;
    }

    // 4. Visual Surface Tools (Polygon Surface Pencil, Rectangular Surface, Room-Fill)
    if (activeTool?.toolKind === 'surface_poly') {
      if (!surfacePolyState) {
        const start = resolveArchitecturalVertex(currentMap, pt.tx, pt.ty, {
          spatialSnap,
          angleSnap: 0,
          contextualSnap,
          altBypass: e.altKey,
        });
        surfacePolyState = {
          points: [{ x: start.x, y: start.y }],
          current: { x: start.x, y: start.y },
          materialId: activeSurfaceMaterial,
        };
        updateContextInspector();
        drawEditor();
        return;
      }
      const pts = surfacePolyState.points;
      const last = pts[pts.length - 1];
      const chainStart = pts.length >= 3 ? pts[0] : null;
      const nextPt = resolveArchitecturalVertex(currentMap, pt.tx, pt.ty, {
        anchor: last,
        chainStart,
        spatialSnap,
        angleSnap,
        contextualSnap,
        altBypass: e.altKey,
      });
      if (nextPt.closedChain || (chainStart && pointsEqual(nextPt.x, nextPt.y, chainStart.x, chainStart.y, 0.18))) {
        finishOrCancelSurfacePolygon(true);
      } else if (!pointsEqual(nextPt.x, nextPt.y, last.x, last.y, 0.05)) {
        surfacePolyState.points.push({ x: nextPt.x, y: nextPt.y });
        surfacePolyState.current = { x: nextPt.x, y: nextPt.y };
      }
      updateContextInspector();
      drawEditor();
      return;
    }

    if (activeTool?.toolKind === 'surface_rect') {
      const start = resolveArchitecturalVertex(currentMap, pt.tx, pt.ty, {
        spatialSnap,
        angleSnap: 0,
        contextualSnap,
        altBypass: e.altKey,
      });
      surfaceRectDrag = { start, current: start, materialId: activeSurfaceMaterial };
      drawEditor();
      return;
    }

    if (activeTool?.toolKind === 'surface_room_fill') {
      const enc = computeEnclosedRoomPolygon(currentMap, pt.tx, pt.ty);
      if (enc?.points?.length >= 3) {
        let createdId = null;
        history.pushSnapshotBeforeChange(currentMap, 'Room-fill surface region', (doc) => {
          if (!Array.isArray(doc.surfaceRegions)) doc.surfaceRegions = [];
          const maxZ = doc.surfaceRegions.reduce((m, r) => Math.max(m, r.zIndex || 0), 0);
          const reg = createSurfaceRegion({
            points: enc.points,
            materialId: activeSurfaceMaterial,
            zIndex: maxZ + 1,
            associatedWallIds: enc.associatedWallIds || [],
          });
          doc.surfaceRegions.push(reg);
          createdId = reg.id;
        });
        statusBannerMsg = enc.enclosed
          ? ''
          : 'Open boundary: filled target cell area (use Polygon Surface Pencil for open custom shapes).';
        if (createdId) persistCurrentMap('Filled room surface');
        updateContextInspector();
        drawEditor();
      }
      return;
    }

    // 5. Wall-Attached Openings
    if (activeTool?.toolKind === 'opening') {
      const res = resolveOpeningPlacement(currentMap, pt.tx, pt.ty, {
        type: activeTool.openingType,
        width: activeTool.width,
        hingeSide: doorHingeSide,
        openDir: doorOpenDir,
        sillSide: doorOpenDir,
        spatialSnap,
        altBypass: e.altKey,
      });
      if (!res || !res.valid) {
        statusBannerMsg = res?.reason || 'Hover an eligible wall segment to attach opening.';
        updateContextInspector();
        drawEditor();
        return;
      }
      let placed = null;
      history.pushSnapshotBeforeChange(currentMap, `Attach ${activeTool.openingType}`, (doc) => {
        placed = placeOpeningOnWall(doc, res);
      });
      if (placed?.ok) {
        statusBannerMsg = '';
        persistCurrentMap(`Attached ${activeTool.openingType}`);
      }
      updateContextInspector();
      drawEditor();
      return;
    }

    // 6. Parametric Victorian Bay Window Prefab
    if (activeTool?.toolKind === 'bay_window') {
      const res = resolveBayWindowPlacement(currentMap, pt.tx, pt.ty, {
        ...bayToolConfig,
        outwardDir: bayOutwardDir,
        spatialSnap,
        altBypass: e.altKey,
      });
      if (!res || !res.valid) {
        statusBannerMsg = res?.reason || 'Hover an eligible wall segment long enough for this bay window.';
        updateContextInspector();
        drawEditor();
        return;
      }
      let attached = null;
      history.pushSnapshotBeforeChange(currentMap, 'Attach Victorian bay window', (doc) => {
        attached = attachBayWindowToWall(doc, {
          wallId: res.hostWall.id,
          offset: res.offset,
          width: res.width,
          depth: res.depth,
          shoulderAngle: res.shoulderAngle,
          outwardDir: res.outwardDir,
          glazing: res.glazing,
        });
      });
      if (attached?.ok) {
        statusBannerMsg = '';
        persistCurrentMap('Attached Victorian bay window');
      } else {
        statusBannerMsg = attached?.reason || 'Could not attach bay window.';
      }
      updateContextInspector();
      drawEditor();
      return;
    }

    // 7. Furniture / Scene Object Placement (via Universal Asset Registry semantic definition!)
    if (activeTool?.toolKind === 'scene_asset' && activeTool.semAsset) {
      const sem = activeTool.semAsset;
      const objSpec = {
        w: sem.defaultDimensions?.w || 1,
        h: sem.defaultDimensions?.h || 1,
        attachment: sem.attachment,
        anchor: sem.anchor,
      };
      const resolved = resolveFurniturePlacement(currentMap, objSpec, pt.tx, pt.ty, toolRotation, {
        spatialSnap,
        contextualSnap,
        altBypass: e.altKey,
      });
      let createdId = null;
      history.pushSnapshotBeforeChange(currentMap, `Place ${sem.name}`, (doc) => {
        const obj = {
          id: nextMapEntityId('obj'),
          assetId: activeTool.id,
          x: resolved.x,
          y: resolved.y,
          w: objSpec.w,
          h: objSpec.h,
          rotation: resolved.rotation,
        };
        if (sem.defaultLayerRole === 'underlay') {
          doc.sceneObjects.unshift(obj);
        } else {
          doc.sceneObjects.push(obj);
        }
        createdId = obj.id;
      });
      if (createdId) {
        statusBannerMsg = '';
        persistCurrentMap(`Placed ${sem.name}`);
      }
      drawEditor();
      return;
    }

    // 8. Cell Terrain & Gameplay Brushes
    if (activeTool?.toolKind === 'surface' || activeTool?.toolKind === 'gameplay') {
      const r = Math.floor(pt.ty);
      const c = Math.floor(pt.tx);
      if (r >= 0 && r < currentMap.rows && c >= 0 && c < currentMap.cols) {
        selectedCell = { r, c };
        history.beginGesture(currentMap, `Paint ${activeTool.name}`);
        cellBrushDrag = { active: true };
        applyCellBrushAt(r, c);
        drawEditor();
      }
      return;
    }

    // 9. DIRECT MANIPULATION MODE (`activeTool === null`)
    if (selection?.kind === 'object') {
      const selObj = currentMap.sceneObjects.find((o) => o.id === selection.id);
      if (selObj && hitTestObjectResizeHandle(selObj, pt.tx, pt.ty)) {
        history.beginGesture(currentMap, 'Resize object');
        objectDrag = { kind: 'resize', objId: selObj.id };
        return;
      }
    }
    if (selection?.kind === 'wall') {
      const selWall = currentMap.walls.find((w) => w.id === selection.id);
      const epEnd = hitTestWallEndpoint(selWall, pt.tx, pt.ty, 0.22);
      if (selWall && epEnd && !selWall.assemblyId) {
        history.beginGesture(currentMap, 'Move wall endpoint');
        archEditDrag = {
          kind: 'wall_endpoint',
          wallId: selWall.id,
          endIndex: epEnd,
          anchor: epEnd === 1 ? { x: selWall.x2, y: selWall.y2 } : { x: selWall.x1, y: selWall.y1 },
        };
        return;
      }
    }
    if (selection?.kind === 'surface_region') {
      const selReg = (currentMap.surfaceRegions || []).find((sr) => sr.id === selection.id);
      const vIdx = hitTestSurfaceVertex(selReg, pt.tx, pt.ty, 0.24);
      if (selReg && vIdx >= 0) {
        history.beginGesture(currentMap, 'Move surface polygon vertex');
        archEditDrag = { kind: 'surface_vertex', regionId: selReg.id, vertexIndex: vIdx };
        return;
      }
    }

    const hitOp = hitTestOpening(currentMap, pt.tx, pt.ty);
    if (hitOp) {
      if (hitOp.assemblyId) {
        selection = { kind: 'assembly', id: hitOp.assemblyId };
      } else {
        selection = { kind: 'opening', id: hitOp.id };
        history.beginGesture(currentMap, 'Slide opening along wall');
        archEditDrag = { kind: 'opening_slide', openingId: hitOp.id, wallId: hitOp.wallId };
      }
      statusBannerMsg = '';
      updateRotationReadout();
      updateContextInspector();
      drawEditor();
      return;
    }

    const hitObj = hitTestSceneObject(currentMap, pt.tx, pt.ty);
    if (hitObj) {
      selection = { kind: 'object', id: hitObj.id };
      history.beginGesture(currentMap, 'Move furniture');
      objectDrag = {
        kind: 'move',
        objId: hitObj.id,
        offsetX: pt.tx - hitObj.x,
        offsetY: pt.ty - hitObj.y,
      };
      statusBannerMsg = '';
      updateRotationReadout();
      updateContextInspector();
      drawEditor();
      return;
    }

    const hitW = hitTestWall(currentMap, pt.tx, pt.ty);
    if (hitW) {
      if (hitW.wall.assemblyId) {
        selection = { kind: 'assembly', id: hitW.wall.assemblyId };
      } else {
        selection = { kind: 'wall', id: hitW.wall.id };
        history.beginGesture(currentMap, 'Move wall segment');
        archEditDrag = {
          kind: 'wall_move',
          wallId: hitW.wall.id,
          lastSnapped: {
            x: snapScalar(pt.tx, e.altKey ? 0 : spatialSnap),
            y: snapScalar(pt.ty, e.altKey ? 0 : spatialSnap),
          },
        };
      }
      statusBannerMsg = '';
      updateRotationReadout();
      updateContextInspector();
      drawEditor();
      return;
    }

    // Hit-test Polygonal Visual Surface Regions!
    const hitSurf = hitTestSurfaceRegion(currentMap, pt.tx, pt.ty);
    if (hitSurf) {
      selection = { kind: 'surface_region', id: hitSurf.id };
      statusBannerMsg = '';
      updateContextInspector();
      drawEditor();
      return;
    }

    selection = null;
    statusBannerMsg = '';
    const r = Math.floor(pt.ty);
    const c = Math.floor(pt.tx);
    if (r >= 0 && r < currentMap.rows && c >= 0 && c < currentMap.cols) {
      selectedCell = { r, c };
    }
    updateRotationReadout();
    updateContextInspector();
    drawEditor();
  });

  canvas?.addEventListener('mousemove', (e) => {
    if (!currentMap) return;

    if (panDrag) {
      camera.panX = panDrag.origPanX + (e.clientX - panDrag.startClientX) * panDrag.scaleX;
      camera.panY = panDrag.origPanY + (e.clientY - panDrag.startClientY) * panDrag.scaleY;
      drawEditor();
      return;
    }

    const pt = eventToWorld(e, canvas, camera, getBoardMetrics(currentMap));
    hoverWorld = { ...pt, altKey: e.altKey };

    const r = Math.floor(pt.ty);
    const c = Math.floor(pt.tx);
    if (hoverCoordEl) {
      if (r >= 0 && r < currentMap.rows && c >= 0 && c < currentMap.cols) {
        hoverCoordEl.textContent = `Cell: ${getRowLabel(r)}${c + 1} (${pt.tx.toFixed(2)}, ${pt.ty.toFixed(2)})`;
      } else {
        hoverCoordEl.textContent = `Pos: (${pt.tx.toFixed(2)}, ${pt.ty.toFixed(2)})`;
      }
    }

    if (cellBrushDrag?.active) {
      if (r >= 0 && r < currentMap.rows && c >= 0 && c < currentMap.cols) {
        applyCellBrushAt(r, c);
        drawEditor();
      }
      return;
    }

    if (objectDrag) {
      const obj = currentMap.sceneObjects.find((o) => o.id === objectDrag.objId);
      if (obj) {
        const sem = assetRegistry.getSemanticAsset(obj.assetId) || {};
        if (objectDrag.kind === 'resize') {
          const resized = computeRotatedLocalResize(obj, pt.tx, pt.ty, sem.placementConstraints || {});
          obj.w = resized.w;
          obj.h = resized.h;
          drawEditor();
          return;
        }
        if (objectDrag.kind === 'move') {
          const actualSpec = {
            w: obj.w,
            h: obj.h,
            attachment: sem.attachment,
            anchor: sem.anchor,
          };
          const resolved = resolveFurniturePlacement(
            currentMap,
            actualSpec,
            pt.tx - objectDrag.offsetX,
            pt.ty - objectDrag.offsetY,
            obj.rotation || 0,
            {
              spatialSnap,
              contextualSnap,
              altBypass: e.altKey,
            }
          );
          obj.x = resolved.x;
          obj.y = resolved.y;
          if (resolved.wallSnapped) obj.rotation = resolved.rotation;
          updateRotationReadout();
          drawEditor();
          return;
        }
      }
    }

    if (wallPencilDrag) {
      wallPencilDrag.current = resolveArchitecturalVertex(currentMap, pt.tx, pt.ty, {
        anchor: wallPencilDrag.start,
        spatialSnap,
        angleSnap,
        contextualSnap,
        altBypass: e.altKey,
      });
      drawEditor();
      return;
    }

    if (wallChainState && wallChainState.vertices.length > 0) {
      const last = wallChainState.vertices[wallChainState.vertices.length - 1];
      const chainStart = wallChainState.vertices.length >= 2 ? wallChainState.vertices[0] : null;
      wallChainState.current = resolveArchitecturalVertex(currentMap, pt.tx, pt.ty, {
        anchor: last,
        chainStart,
        spatialSnap,
        angleSnap,
        contextualSnap,
        altBypass: e.altKey,
      });
      drawEditor();
      return;
    }

    if (rectRoomDrag) {
      rectRoomDrag.current = resolveArchitecturalVertex(currentMap, pt.tx, pt.ty, {
        spatialSnap,
        angleSnap: 0,
        contextualSnap,
        altBypass: e.altKey,
      });
      drawEditor();
      return;
    }

    if (surfacePolyState && surfacePolyState.points.length > 0) {
      const pts = surfacePolyState.points;
      const last = pts[pts.length - 1];
      const chainStart = pts.length >= 3 ? pts[0] : null;
      surfacePolyState.current = resolveArchitecturalVertex(currentMap, pt.tx, pt.ty, {
        anchor: last,
        chainStart,
        spatialSnap,
        angleSnap,
        contextualSnap,
        altBypass: e.altKey,
      });
      drawEditor();
      return;
    }

    if (surfaceRectDrag) {
      surfaceRectDrag.current = resolveArchitecturalVertex(currentMap, pt.tx, pt.ty, {
        spatialSnap,
        angleSnap: 0,
        contextualSnap,
        altBypass: e.altKey,
      });
      drawEditor();
      return;
    }

    if (archEditDrag) {
      if (archEditDrag.kind === 'surface_vertex') {
        const reg = (currentMap.surfaceRegions || []).find((sr) => sr.id === archEditDrag.regionId);
        if (reg && reg.points[archEditDrag.vertexIndex]) {
          const snapped = resolveArchitecturalVertex(currentMap, pt.tx, pt.ty, {
            spatialSnap,
            angleSnap: 0,
            contextualSnap,
            altBypass: e.altKey,
          });
          reg.points[archEditDrag.vertexIndex] = { x: roundCoord(snapped.x), y: roundCoord(snapped.y) };
          drawEditor();
        }
        return;
      }
      if (archEditDrag.kind === 'wall_endpoint') {
        const resolved = resolveArchitecturalVertex(currentMap, pt.tx, pt.ty, {
          anchor: archEditDrag.anchor,
          spatialSnap,
          angleSnap,
          contextualSnap,
          altBypass: e.altKey,
          excludeWallIds: new Set([archEditDrag.wallId]),
        });
        const res = moveWallEndpoint(currentMap, archEditDrag.wallId, archEditDrag.endIndex, resolved.x, resolved.y, {
          keepConnected: !e.altKey && contextualSnap,
        });
        statusBannerMsg = res.ok ? '' : (res.reason || '');
        updateRotationReadout();
        drawEditor();
        return;
      }
      if (archEditDrag.kind === 'wall_move') {
        const curSnapped = {
          x: snapScalar(pt.tx, e.altKey ? 0 : spatialSnap),
          y: snapScalar(pt.ty, e.altKey ? 0 : spatialSnap),
        };
        const dx = curSnapped.x - archEditDrag.lastSnapped.x;
        const dy = curSnapped.y - archEditDrag.lastSnapped.y;
        if (Math.abs(dx) > 1e-5 || Math.abs(dy) > 1e-5) {
          const res = moveWallSegment(currentMap, archEditDrag.wallId, dx, dy, {
            keepConnected: !e.altKey && contextualSnap,
          });
          if (res.ok) {
            archEditDrag.lastSnapped = curSnapped;
            statusBannerMsg = '';
          } else {
            statusBannerMsg = res.reason || '';
          }
          drawEditor();
        }
        return;
      }
      if (archEditDrag.kind === 'opening_slide') {
        const op = currentMap.openings.find((o) => o.id === archEditDrag.openingId);
        if (op) {
          const res = resolveOpeningPlacement(currentMap, pt.tx, pt.ty, {
            type: op.type,
            width: op.width,
            hingeSide: op.hingeSide,
            openDir: op.openDir,
            sillSide: op.sillSide,
            spatialSnap,
            altBypass: e.altKey,
            ignoreOpeningId: op.id,
            lockWallId: archEditDrag.wallId,
          });
          if (res && res.valid) {
            op.offset = res.offset;
            statusBannerMsg = '';
          } else if (res) {
            statusBannerMsg = res.reason;
          }
          drawEditor();
        }
        return;
      }
    }

    drawEditor();
  });

  window.addEventListener('mouseup', () => {
    if (panDrag) {
      panDrag = null;
      updateCanvasCursor();
      return;
    }
    if (!currentMap) return;

    if (cellBrushDrag) {
      cellBrushDrag = null;
      if (history.commitGesture(currentMap)) {
        persistCurrentMap('Updated board cells');
        updateContextInspector();
      }
      drawEditor();
    }

    if (objectDrag) {
      objectDrag = null;
      if (history.commitGesture(currentMap)) {
        persistCurrentMap('Updated furniture');
        updateContextInspector();
      }
      drawEditor();
    }

    if (wallPencilDrag) {
      const { start, current, wallType } = wallPencilDrag;
      wallPencilDrag = null;
      if (Math.hypot(current.x - start.x, current.y - start.y) >= MIN_WALL_LENGTH) {
        history.pushSnapshotBeforeChange(currentMap, 'Construct wall', (doc) => {
          addWallSegment(doc, { x1: start.x, y1: start.y, x2: current.x, y2: current.y, type: wallType });
        });
        persistCurrentMap('Constructed wall');
      }
      drawEditor();
    }

    if (rectRoomDrag) {
      const { start, current, wallType } = rectRoomDrag;
      rectRoomDrag = null;
      if (Math.abs(current.x - start.x) >= MIN_WALL_LENGTH && Math.abs(current.y - start.y) >= MIN_WALL_LENGTH) {
        history.pushSnapshotBeforeChange(currentMap, 'Create rectangular room', (doc) => {
          commitRectangularRoom(doc, start, current, wallType);
        });
        persistCurrentMap('Created rectangular room');
      }
      drawEditor();
    }

    if (surfaceRectDrag) {
      const { start, current, materialId } = surfaceRectDrag;
      surfaceRectDrag = null;
      const pts = buildRectangularSurfacePoints(start, current);
      if (pts.length === 4) {
        history.pushSnapshotBeforeChange(currentMap, 'Create rectangular surface region', (doc) => {
          if (!Array.isArray(doc.surfaceRegions)) doc.surfaceRegions = [];
          const maxZ = doc.surfaceRegions.reduce((m, r) => Math.max(m, r.zIndex || 0), 0);
          doc.surfaceRegions.push(
            createSurfaceRegion({
              points: pts,
              materialId,
              zIndex: maxZ + 1,
            })
          );
        });
        persistCurrentMap('Created rectangular surface region');
      }
      drawEditor();
    }

    if (archEditDrag) {
      archEditDrag = null;
      if (history.commitGesture(currentMap)) {
        persistCurrentMap('Updated architecture / surface');
        updateContextInspector();
      }
      drawEditor();
    }
  });

  window.addEventListener('blur', () => {
    ctrlTapCandidate = false;
    spacePanningHeld = false;
    panDrag = null;
    wheelAccum = 0;
    updateCanvasCursor();
  });

  window.addEventListener('keydown', (e) => {
    if (!isMapEditorActive()) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.key === ' ') {
      e.preventDefault();
      spacePanningHeld = true;
      updateCanvasCursor();
      return;
    }

    if (e.key === 'Control' && !e.repeat) {
      ctrlTapCandidate = true;
      return;
    }
    ctrlTapCandidate = false;

    if (e.key === 'Alt' && hoverWorld) {
      hoverWorld.altKey = true;
      drawEditor();
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) btnRedo?.click();
      else btnUndo?.click();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      btnRedo?.click();
      return;
    }
    if (e.ctrlKey || e.metaKey) return;
    if (e.repeat) return;

    if (e.key.toLowerCase() === 'r') {
      const defaultStep =
        activeTool?.toolKind === 'scene_asset'
          ? (activeTool.semAsset?.rotationBehaviour?.step || 45)
          : (angleSnap > 0 ? angleSnap : 45);
      const step = e.shiftKey ? 15 : defaultStep;
      rotateSelectedOrActiveTool(step);
    } else if (e.key.toLowerCase() === 'f') {
      flipActiveOrSelected();
    } else if (e.key === 'Enter' && (wallChainState || surfacePolyState)) {
      e.preventDefault();
      if (surfacePolyState) finishOrCancelSurfacePolygon(true);
      else cancelActiveConstructionOnly();
      updateContextInspector();
      drawEditor();
    } else if (e.key === 'Escape') {
      if (!cancelActiveConstructionOnly()) {
        if (activeTool) {
          setActiveTool(null);
        } else if (selection) {
          selection = null;
          updateRotationReadout();
          updateContextInspector();
          drawEditor();
        }
      } else {
        updateContextInspector();
        drawEditor();
      }
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      if (selection) {
        e.preventDefault();
        deleteSelectedElement();
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.key === ' ') {
      spacePanningHeld = false;
      updateCanvasCursor();
      return;
    }
    if (e.key === 'Alt' && hoverWorld) {
      hoverWorld.altKey = false;
      drawEditor();
      return;
    }
    if (e.key === 'Control' && ctrlTapCandidate && isMapEditorActive()) {
      ctrlTapCandidate = false;
      const order = [1, 0.5, 0.25, 0.125, 0];
      const idx = order.indexOf(spatialSnap);
      spatialSnap = order[(idx + 1) % order.length];
      syncToolbarConstraintButtons();
      drawEditor();
    }
  });

  // ==================== TOOLBAR LISTENERS ====================

  mapThemeSelect?.addEventListener('change', () => {
    if (!currentMap) return;
    const chosenId = mapThemeSelect.value;
    history.pushSnapshotBeforeChange(currentMap, 'Switch map drawing style', (doc) => {
      doc.themeId = chosenId;
    });
    persistCurrentMap('Applied map drawing style');
    renderCatalogue();
    drawEditor();
  });

  document.querySelectorAll('#spatial-snap-group .snap-icon-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      spatialSnap = Number(btn.dataset.snap);
      syncToolbarConstraintButtons();
      drawEditor();
    });
  });

  document.querySelectorAll('#angle-snap-group .angle-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      angleSnap = Number(btn.dataset.angle);
      syncToolbarConstraintButtons();
      drawEditor();
    });
  });

  btnContextualSnap?.addEventListener('click', () => {
    contextualSnap = !contextualSnap;
    syncToolbarConstraintButtons();
    drawEditor();
  });

  document.getElementById('btn-rot-m45')?.addEventListener('click', () => rotateSelectedOrActiveTool(-45));
  document.getElementById('btn-rotate-fine')?.addEventListener('click', () => rotateSelectedOrActiveTool(15));
  document.getElementById('btn-rotate-45')?.addEventListener('click', () => rotateSelectedOrActiveTool(45));
  document.getElementById('btn-rotate-block')?.addEventListener('click', () => {
    const step = angleSnap > 0 ? angleSnap : 45;
    rotateSelectedOrActiveTool(step);
  });
  document.getElementById('btn-flip-elem')?.addEventListener('click', () => flipActiveOrSelected());

  btnZoomOut?.addEventListener('click', () => zoomAroundCanvasPoint((camera.zoom || 1) / 1.2));
  btnZoomIn?.addEventListener('click', () => zoomAroundCanvasPoint((camera.zoom || 1) * 1.2));
  btnZoomReset?.addEventListener('click', () => resetCameraView());
  btnZoomFit?.addEventListener('click', () => resetCameraView());
  btnZoomFocus?.addEventListener('click', () => focusSelectedElement());

  mmSearchInput?.addEventListener('input', () => renderMapManager());
  mmFilterSelect?.addEventListener('change', () => renderMapManager());
  mmShowArchived?.addEventListener('change', () => renderMapManager());

  const readNewMapDimensions = () => {
    const r = Math.max(2, Math.min(24, Number(document.getElementById('mm-new-rows')?.value) || 6));
    const c = Math.max(2, Math.min(24, Number(document.getElementById('mm-new-cols')?.value) || 12));
    return { rows: r, cols: c };
  };

  document.getElementById('btn-mm-new-empty')?.addEventListener('click', () => {
    const { rows, cols } = readNewMapDimensions();
    const created = mapStore.createBlankMap({
      name: `Empty Floorplan (${rows}×${cols})`,
      rows,
      cols,
      trulyEmpty: true,
      baseTerrain: 'floor_neutral',
    });
    openMapInEditor(created.id);
  });

  document.getElementById('btn-mm-new-blank')?.addEventListener('click', () => {
    const { rows, cols } = readNewMapDimensions();
    const created = mapStore.createBlankMap({
      rows,
      cols,
      trulyEmpty: false,
    });
    openMapInEditor(created.id);
  });

  document.getElementById('btn-mm-migration-report')?.addEventListener('click', () => {
    if (!mmMigrationPanel) return;
    const willOpen = mmMigrationPanel.hidden;
    if (willOpen) renderMigrationReportDrawer();
    mmMigrationPanel.hidden = !willOpen;
  });

  document.getElementById('btn-mm-close-report')?.addEventListener('click', () => {
    if (mmMigrationPanel) mmMigrationPanel.hidden = true;
  });

  document.getElementById('input-mm-import-json')?.addEventListener('change', (e) => {
    handleImportJsonFile(e.target.files?.[0], true);
    e.target.value = '';
  });

  document.getElementById('btn-me-back')?.addEventListener('click', () => showMapManager());

  titleInput?.addEventListener('change', () => {
    const next = titleInput.value.trim();
    if (!next || !currentMap || next === currentMap.name) return;
    history.pushSnapshotBeforeChange(currentMap, 'Rename map', (doc) => {
      doc.name = next;
    });
    persistCurrentMap('Saved title');
    drawEditor();
  });

  btnUndo?.addEventListener('click', () => {
    if (!currentMap) return;
    const undone = history.undo(currentMap);
    if (undone) {
      if (titleInput) titleInput.value = currentMap.name;
      populateMapThemeSelector();
      selection = null;
      persistCurrentMap(`Undid: ${undone}`);
      updateRotationReadout();
      updateContextInspector();
      drawEditor();
    }
  });

  btnRedo?.addEventListener('click', () => {
    if (!currentMap) return;
    const redone = history.redo(currentMap);
    if (redone) {
      if (titleInput) titleInput.value = currentMap.name;
      populateMapThemeSelector();
      selection = null;
      persistCurrentMap(`Redid: ${redone}`);
      updateRotationReadout();
      updateContextInspector();
      drawEditor();
    }
  });

  toggleHazardEl?.addEventListener('change', () => {
    if (currentMap?.presentation) currentMap.presentation.showHazardOverlay = toggleHazardEl.checked;
    drawEditor();
  });

  toggleGridEl?.addEventListener('change', () => {
    if (currentMap?.presentation) currentMap.presentation.showGridLines = toggleGridEl.checked;
    drawEditor();
  });

  document.getElementById('btn-map-save-json')?.addEventListener('click', () => {
    if (currentMap) downloadMapJson(currentMap);
  });

  document.getElementById('input-map-load-json')?.addEventListener('change', (e) => {
    handleImportJsonFile(e.target.files?.[0], true);
    e.target.value = '';
  });

  document.querySelectorAll('.me-cat-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.cat;
      syncCatalogueCategoryTabs();
      renderCatalogue();
    });
  });

  btnCancelTool?.addEventListener('click', () => setActiveTool(null));
  catSearchInput?.addEventListener('input', () => renderCatalogue());
  catThumbSize?.addEventListener('input', () => renderCatalogue());

  btnToggleDock?.addEventListener('click', () => {
    if (!catalogueDock) return;
    const collapsed = catalogueDock.classList.toggle('collapsed');
    btnToggleDock.textContent = collapsed ? '▴ Show Dock' : '▾ Hide Dock';
  });

  canvas?.addEventListener('mouseleave', () => {
    hoverWorld = null;
    effectivePreviewRotation = null;
    if (hoverCoordEl) hoverCoordEl.textContent = 'Cell: --';
    updateRotationReadout();
    drawEditor();
  });

  populateMapThemeSelector();
  showMapManager();

  return {
    exportPNG: () => {
      if (!currentMap) return;
      const m = getBoardMetrics(currentMap);
      const off = document.createElement('canvas');
      off.width = m.boardW;
      off.height = m.boardH;
      renderMapToCanvas(off, currentMap, {
        isExport: true,
        showHazardOverlay: toggleHazardEl ? toggleHazardEl.checked : true,
        showGridLines: toggleGridEl ? toggleGridEl.checked : true,
      });
      const a = document.createElement('a');
      a.href = off.toDataURL('image/png');
      const slug = (currentMap.name || 'retrofit-map').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      a.download = `${slug || 'retrofit-map'}.png`;
      a.click();
    },
    renderExportDataUrl: () => {
      if (!currentMap) return null;
      const m = getBoardMetrics(currentMap);
      const off = document.createElement('canvas');
      off.width = m.boardW;
      off.height = m.boardH;
      renderMapToCanvas(off, currentMap, { isExport: true });
      return off.toDataURL('image/png');
    },
    showMapManager,
    openMapInEditor,
    renderMapManager,
    getActiveMap: () => currentMap,
    applyThemeToMap: (mapId, themeId) => {
      const doc = mapStore.getMapById(mapId);
      if (!doc) return null;
      doc.themeId = themeId;
      const saved = mapStore.saveWorkingMap(doc, 'Applied map theme');
      if (currentMap && (currentMap.id === mapId || currentMap.id === saved.id)) {
        currentMap = saved;
        populateMapThemeSelector();
        renderCatalogue();
        drawEditor();
      } else if (activeView === 'manager') {
        renderMapManager();
      }
      return saved;
    },
    getStore: () => mapStore,
    getHistory: () => history,
    getActiveView: () => activeView,
    getActiveTool: () => activeTool,
    getSelection: () => selection,
    getCamera: () => ({ ...camera }),
    setCamera: (nextCam) => {
      camera = { ...camera, ...nextCam };
      updateZoomReadout();
      drawEditor();
    },
    canvasPxToWorld: (cx, cy) => canvasPxToWorld(cx, cy, camera, getBoardMetrics(currentMap)),
    setConstraints: ({ spatial, angle, contextual } = {}) => {
      if (spatial !== undefined) spatialSnap = Number(spatial);
      if (angle !== undefined) angleSnap = Number(angle);
      if (contextual !== undefined) contextualSnap = Boolean(contextual);
      syncToolbarConstraintButtons();
      drawEditor();
    },
    setActiveCategory: (cat) => {
      activeCat = cat;
      syncCatalogueCategoryTabs();
      renderCatalogue();
    },
    setActiveWallMaterial: (matId) => {
      activeWallMaterial = matId;
      renderCatalogue();
      updateContextInspector();
      drawEditor();
    },
    setActiveSurfaceMaterial: (matId) => {
      activeSurfaceMaterial = matId;
      renderCatalogue();
      updateContextInspector();
      drawEditor();
    },
    setActiveTool,
    setSelection: (sel) => {
      selection = sel;
      updateRotationReadout();
      updateContextInspector();
      drawEditor();
    },
    setHoverWorldForPreview: (hw) => {
      hoverWorld = hw;
      drawEditor();
    },
    setWallPencilPreviewForDiag: (drag) => {
      wallPencilDrag = drag;
      drawEditor();
    },
    deleteSelectedElement,
    drawEditor,
    refreshUI: () => {
      populateMapThemeSelector();
      if (activeView === 'editor') {
        renderCatalogue();
        updateContextInspector();
        drawEditor();
      } else {
        renderMapManager();
      }
    },
  };
}
