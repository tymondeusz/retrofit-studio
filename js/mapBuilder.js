import {
  SCENE_ASSETS,
  SURFACE_MATERIALS,
  WALL_MATERIALS,
  GAMEPLAY_ELEMENTS,
  preloadAssets,
  getWallMaterial,
} from './assets.js';
import {
  MIN_WALL_LENGTH,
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
  hitTestOpening,
  hitTestWallEndpoint,
  hitTestWall,
  projectPointToSegment,
  snapScalar,
} from './mapGeometry.js';
import { getMigrationDiagnosticsReport, formatCoordString } from './mapMigration.js';
import { mapStore, MapHistory } from './mapStore.js';
import {
  BOARD_W,
  BOARD_H,
  ROW_LABELS,
  eventToWorld,
  renderMapToCanvas,
  renderMapThumbnail,
} from './mapRenderer.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const ARCHITECTURE_CATALOGUE_TOOLS = [
  {
    toolKind: 'wall_pencil',
    id: 'tool_wall_pencil',
    name: 'Wall Pencil',
    sub: 'Drag single wall',
    wallType: 'wall',
    svg: `<svg viewBox="0 0 64 40" width="56" height="36"><line x1="8" y1="32" x2="54" y2="10" stroke="#1b3650" stroke-width="7" stroke-linecap="round"/><line x1="8" y1="32" x2="54" y2="10" stroke="#d4af37" stroke-width="1.5" stroke-dasharray="3 2"/><circle cx="8" cy="32" r="4" fill="#f0d77a"/><circle cx="54" cy="10" r="4" fill="#68d391"/></svg>`,
  },
  {
    toolKind: 'wall_chain',
    id: 'tool_wall_chain',
    name: 'Connected Wall Pencil',
    sub: 'Click vertices (45°/poly)',
    wallType: 'wall',
    svg: `<svg viewBox="0 0 64 40" width="56" height="36"><polyline points="8,32 24,12 44,12 56,28" fill="none" stroke="#1b3650" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><polyline points="8,32 24,12 44,12 56,28" fill="none" stroke="#f0d77a" stroke-width="1.4"/><circle cx="8" cy="32" r="3.5" fill="#f0d77a"/><circle cx="24" cy="12" r="3.5" fill="#f0d77a"/><circle cx="44" cy="12" r="3.5" fill="#f0d77a"/><circle cx="56" cy="28" r="3.5" fill="#68d391"/></svg>`,
  },
  {
    toolKind: 'rect_room',
    id: 'tool_rect_room',
    name: 'Rectangular Room',
    sub: 'Drag 4-wall room',
    wallType: 'wall',
    svg: `<svg viewBox="0 0 64 40" width="56" height="36"><rect x="10" y="7" width="44" height="26" fill="rgba(244,235,217,0.22)" stroke="#1b3650" stroke-width="5"/><rect x="10" y="7" width="44" height="26" fill="none" stroke="#f0d77a" stroke-width="1.3" stroke-dasharray="3 2"/></svg>`,
  },
  {
    toolKind: 'wall_pencil',
    id: 'tool_party_wall',
    name: 'Party Wall Pencil',
    sub: 'Double-leaf structural',
    wallType: 'wall_party',
    svg: `<svg viewBox="0 0 64 40" width="56" height="36"><line x1="8" y1="20" x2="56" y2="20" stroke="#0f2336" stroke-width="10" stroke-linecap="round"/><line x1="8" y1="20" x2="56" y2="20" stroke="#d4af37" stroke-width="2.2"/></svg>`,
  },
  {
    toolKind: 'wall_pencil',
    id: 'tool_yard_wall',
    name: 'Boundary / Yard Wall',
    sub: 'Exterior brick wall',
    wallType: 'wall_yard',
    svg: `<svg viewBox="0 0 64 40" width="56" height="36"><line x1="8" y1="20" x2="56" y2="20" stroke="#4a5568" stroke-width="7" stroke-linecap="round"/></svg>`,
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
  const btnUndo = document.getElementById('btn-me-undo');
  const btnRedo = document.getElementById('btn-me-redo');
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

  // State
  const history = new MapHistory(80);
  let activeView = 'manager';
  let currentMap = mapStore.getFactoryMaps()[0];
  let camera = { zoom: 1, panX: 0, panY: 0 };
  let spatialSnap = 0.25;
  let angleSnap = 45;
  let contextualSnap = true;
  let activeCat = 'furniture';
  let activeTool = null;
  let toolRotation = 0;
  let doorHingeSide = 'start';
  let doorOpenDir = 1;
  let bayOutwardDir = 1;
  let bayToolConfig = { width: 1.5, depth: 0.375, shoulderAngle: 45, glazing: 'all' };

  let selection = null; // { kind: 'wall'|'opening'|'assembly'|'object', id }
  let hoverWorld = null;
  let statusBannerMsg = '';

  // Construction & Drag States
  let wallPencilDrag = null; // { start, current, wallType }
  let wallChainState = null; // { vertices: [{x,y}], current: {x,y}, wallType, segmentsAdded: number }
  let rectRoomDrag = null;   // { start, current, wallType }
  let archEditDrag = null;   // { kind: 'wall_endpoint'|'wall_move'|'opening_slide', ... }

  preloadAssets(() => {
    if (activeView === 'manager') refreshManagerThumbnails();
    else drawEditor();
  });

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
    if (selection?.kind === 'wall') {
      const w = currentMap.walls.find((item) => item.id === selection.id);
      if (w) deg = getWallMetrics(w).angleDeg;
    } else if (selection?.kind === 'opening') {
      const op = currentMap.openings.find((item) => item.id === selection.id);
      const w = op ? currentMap.walls.find((item) => item.id === op.wallId) : null;
      if (w) deg = getWallMetrics(w).angleDeg;
    } else if (selection?.kind === 'object') {
      const o = currentMap.sceneObjects.find((item) => item.id === selection.id);
      if (o) deg = o.rotation || 0;
    }
    rotateAngleEl.textContent = `${Math.round(((deg % 360) + 360) % 360)}°`;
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
    titleEl.className = 'deck-tile-title';
    titleEl.innerHTML = `
      <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escapeHtml(mapDoc.name)}">${escapeHtml(mapDoc.name)}</span>
      <span class="deck-tpl-pill">${escapeHtml(badgeText)}</span>
    `;

    const period = mapDoc.metadata?.period || 'Custom Era';
    const bType = mapDoc.metadata?.buildingType || 'Floorplan';
    const derivedProjects = mapDoc.isFactoryPreset
      ? mapStore.findUserProjectsForPreset(mapDoc.sourcePresetId).length
      : 0;
    const statusLabel = mapDoc.archived
      ? 'Archived'
      : (mapDoc.isFactoryPreset
        ? (derivedProjects > 0 ? `Factory Preset (${derivedProjects} project${derivedProjects > 1 ? 's' : ''})` : 'Factory Starting Point')
        : 'Editable Project · Saved');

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
    const startStr = mapDoc.startCoord ? formatCoordString(mapDoc.startCoord.r, mapDoc.startCoord.c) : '--';

    const metaRow2 = document.createElement('div');
    metaRow2.className = 'map-tile-meta-row';
    metaRow2.innerHTML = `
      <span>${wallsCount} Walls · ${opsCount} Openings${baysCount ? ` · ${baysCount} Bay${baysCount > 1 ? 's' : ''}` : ''} · ${objsCount} Objects</span>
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
      const hay = [m.name, m.sourcePresetId, m.metadata?.period, m.metadata?.buildingType]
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

    if (visibleFactory.length > 0) {
      const sec = document.createElement('section');
      sec.className = 'deck-group-section';
      sec.innerHTML = `<h3><span>Chronological Factory Floorplans (CSV Source Starting Points)</span><span class="coord-badge">${visibleFactory.length}</span></h3>`;
      const grid = document.createElement('div');
      grid.className = 'map-tiles-grid';
      visibleFactory.forEach((m) => grid.appendChild(createMapTileElement(m)));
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

  function cancelActiveConstructionOnly() {
    wallPencilDrag = null;
    rectRoomDrag = null;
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
    selection = null;
    statusBannerMsg = '';
    wallPencilDrag = null;
    wallChainState = null;
    rectRoomDrag = null;
    archEditDrag = null;

    if (titleInput) titleInput.value = currentMap.name;
    if (toggleHazardEl) toggleHazardEl.checked = currentMap.presentation?.showHazardOverlay ?? true;
    if (toggleGridEl) toggleGridEl.checked = currentMap.presentation?.showGridLines ?? true;

    activeView = 'editor';
    if (viewManager) viewManager.style.display = 'none';
    if (viewEditor) viewEditor.style.display = 'flex';

    syncToolbarConstraintButtons();
    syncCatalogueCategoryTabs();
    renderCatalogue();
    updateSaveStatusUI();
    updateHistoryButtonsUI();
    updateRotationReadout();
    updateContextInspector();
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

  // ==================== ARCHITECTURAL CATALOGUE & INSPECTOR ====================

  function syncCatalogueCategoryTabs() {
    document.querySelectorAll('.me-cat-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.cat === activeCat);
    });
  }

  function setActiveTool(tool) {
    cancelActiveConstructionOnly();
    activeTool = tool;
    statusBannerMsg = '';
    if (tool) selection = null;
    if (activeModePill) {
      activeModePill.textContent = tool ? `Tool: ${tool.name}` : 'Direct Select & Move';
      activeModePill.classList.toggle('placing', Boolean(tool));
    }
    if (btnCancelTool) btnCancelTool.hidden = !tool;
    renderCatalogue();
    updateRotationReadout();
    updateContextInspector();
    drawEditor();
  }

  function renderCatalogue() {
    if (!paletteEl) return;
    const size = Number(catThumbSize?.value || 108);
    paletteEl.style.setProperty('--cat-card-w', `${size}px`);
    paletteEl.style.setProperty('--cat-thumb-h', `${Math.round(size * 0.54)}px`);
    paletteEl.innerHTML = '';

    const q = (catSearchInput?.value || '').trim().toLowerCase();
    let items = [];

    if (['furniture', 'hvac', 'appliances', 'kitchen_bath', 'exterior'].includes(activeCat)) {
      items = SCENE_ASSETS.filter((a) => a.catalogueCategory === activeCat).map((a) => ({
        toolKind: 'scene_asset',
        id: a.id,
        name: a.name,
        sub: `${a.w}×${a.h} tiles`,
        asset: a,
        thumbHtml: `<img src="${a.src}" alt="${escapeHtml(a.name)}" />`,
      }));
    } else if (activeCat === 'architecture') {
      items = ARCHITECTURE_CATALOGUE_TOOLS.map((t) => ({
        ...t,
        thumbHtml: t.svg,
      }));
      const stairAsset = SCENE_ASSETS.find((a) => a.id === 'stairs');
      if (stairAsset) {
        items.push({
          toolKind: 'scene_asset',
          id: stairAsset.id,
          name: stairAsset.name,
          sub: `${stairAsset.w}×${stairAsset.h} tiles`,
          asset: stairAsset,
          thumbHtml: `<img src="${stairAsset.src}" alt="${escapeHtml(stairAsset.name)}" />`,
        });
      }
    } else if (activeCat === 'surfaces') {
      items = SURFACE_MATERIALS.map((mat) => ({
        toolKind: 'surface',
        id: mat.id,
        name: mat.name,
        sub: 'Cell terrain',
        surfaceId: mat.id,
        color: mat.color,
        thumbHtml: `<div style="width:100%;height:100%;border-radius:3px;background:${mat.color};border:1px solid rgba(255,255,255,0.28);"></div>`,
      }));
    } else if (activeCat === 'gameplay') {
      items = GAMEPLAY_ELEMENTS.map((g) => ({
        toolKind: 'gameplay',
        id: g.id,
        name: g.name,
        sub: g.kind === 'start_pawn' ? 'Board origin' : '6×12 Grid property',
        gameplay: g,
        thumbHtml: `<div style="width:36px;height:36px;border-radius:50%;background:${g.color};border:2px solid #f5f0e1;display:grid;place-items:center;color:#081019;font-weight:800;font-size:0.65rem;">${escapeHtml(g.badge || '◆')}</div>`,
      }));
    }

    if (q) {
      items = items.filter((it) => it.name.toLowerCase().includes(q) || it.id.toLowerCase().includes(q));
    }

    items.forEach((item) => {
      const card = document.createElement('button');
      card.type = 'button';
      const isActive = activeTool && activeTool.id === item.id;
      card.className = `cat-asset-card ${isActive ? 'active' : ''}`;
      card.dataset.toolId = item.id;
      card.innerHTML = `
        <div class="cat-asset-thumb">${item.thumbHtml}</div>
        <div class="cat-asset-name">${escapeHtml(item.name)}</div>
        <div class="cat-asset-sub">${escapeHtml(item.sub || '')}</div>
      `;
      card.addEventListener('click', () => {
        if (isActive) setActiveTool(null);
        else setActiveTool(item);
      });
      paletteEl.appendChild(card);
    });
  }

  function deleteSelectedElement() {
    if (!selection || !currentMap) return false;
    if (selection.kind === 'wall') {
      history.pushSnapshotBeforeChange(currentMap, 'Delete wall segment', (doc) => {
        deleteWallSegment(doc, selection.id);
      });
      selection = null;
      persistCurrentMap('Deleted wall segment');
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
      updateContextInspector();
      drawEditor();
      return true;
    }
    if (selection.kind === 'object') {
      history.pushSnapshotBeforeChange(currentMap, 'Delete object', (doc) => {
        doc.sceneObjects = doc.sceneObjects.filter((o) => o.id !== selection.id);
      });
      selection = null;
      persistCurrentMap('Deleted object');
      updateContextInspector();
      drawEditor();
      return true;
    }
    return false;
  }

  function flipActiveOrSelected() {
    if (activeTool?.toolKind === 'opening') {
      if (activeTool.openingType === 'door') {
        // Cycle through all 4 hinge/swing combinations cleanly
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
    }
  }

  function updateContextInspector() {
    if (!contextInspectorEl || !currentMap) return;
    const warnHtml = statusBannerMsg
      ? `<span style="color:#fbd38d;margin-left:8px;">⚠ ${escapeHtml(statusBannerMsg)}</span>`
      : '';

    // 1. Active Tool Inspector
    if (activeTool) {
      if (activeTool.toolKind === 'wall_pencil') {
        contextInspectorEl.innerHTML = `<span><b>${escapeHtml(activeTool.name)}:</b> Click &amp; drag between two vertices · Hold <b>Alt</b> to bypass snapping · <b>Esc</b> cancels.</span>${warnHtml}`;
        return;
      }
      if (activeTool.toolKind === 'wall_chain') {
        const count = wallChainState?.vertices?.length || 0;
        contextInspectorEl.innerHTML = `<span><b>Connected Wall Pencil:</b> Click successive vertices (${count} active) · Snap to start or press <b>Enter</b> to finish · <b>Esc</b> cancels unfinished segment.</span>${warnHtml}`;
        return;
      }
      if (activeTool.toolKind === 'rect_room') {
        contextInspectorEl.innerHTML = `<span><b>Rectangular Room Builder:</b> Click &amp; drag opposite corners to preview and commit 4 connected walls.</span>${warnHtml}`;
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
          <span><b>Victorian Bay Prefab:</b> Hover host wall to attach &amp; interrupt wall</span>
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
      contextInspectorEl.innerHTML = `<span>Active Tool: <b>${escapeHtml(activeTool.name)}</b> · Click map to apply · <b>Esc</b> cancels.</span>${warnHtml}`;
      return;
    }

    // 2. Selected Wall Inspector
    if (selection?.kind === 'wall') {
      const wall = currentMap.walls.find((w) => w.id === selection.id);
      if (wall) {
        const m = getWallMetrics(wall);
        const matOpts = WALL_MATERIALS.map(
          (wm) => `<option value="${wm.id}" ${wm.id === wall.type ? 'selected' : ''}>${escapeHtml(wm.name)}</option>`
        ).join('');
        contextInspectorEl.innerHTML = `
          <span><b>Selected Wall:</b> ${m.length.toFixed(2)} tiles · ${Math.round(m.angleDeg)}° (${wall.openingIds?.length || 0} openings)</span>
          <select id="ctx-wall-type" style="padding:2px 6px;">${matOpts}</select>
          <label style="display:inline-flex;align-items:center;gap:4px;">Thick
            <input type="number" id="ctx-wall-thick" min="0.05" max="0.25" step="0.01" value="${Number(wall.thickness || 0.1).toFixed(2)}" style="width:58px;padding:2px 5px;" />
          </label>
          <button type="button" id="ctx-wall-split" class="btn btn-secondary btn-sm">Split Midpoint</button>
          <button type="button" id="ctx-wall-del" class="btn btn-secondary btn-sm" style="color:#fc8181;">Delete Wall</button>
          <span style="font-size:0.7rem;">Tip: Drag endpoints or wall body (hold <b>Alt</b> to detach from neighbours).</span>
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

    // 3. Selected Opening Inspector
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

    // 4. Selected Bay Window Prefab Inspector
    if (selection?.kind === 'assembly') {
      const asm = (currentMap.assemblies || []).find((a) => a.id === selection.id);
      if (asm) {
        contextInspectorEl.innerHTML = `
          <span><b>Victorian Bay Prefab:</b></span>
          <label style="display:inline-flex;align-items:center;gap:3px;">W
            <input type="number" id="ctx-asm-w" min="0.6" max="3.5" step="0.25" value="${asm.width}" style="width:56px;padding:2px 5px;" />
          </label>
          <label style="display:inline-flex;align-items:center;gap:3px;">Depth
            <input type="number" id="ctx-asm-d" min="0.15" max="1.25" step="0.125" value="${asm.depth}" style="width:60px;padding:2px 5px;" />
          </label>
          <label style="display:inline-flex;align-items:center;gap:3px;">Angle
            <select id="ctx-asm-ang" style="padding:2px 5px;">
              <option value="45" ${Math.round(asm.shoulderAngle) === 45 ? 'selected' : ''}>45°</option>
              <option value="60" ${Math.round(asm.shoulderAngle) === 60 ? 'selected' : ''}>60°</option>
              <option value="90" ${Math.round(asm.shoulderAngle) === 90 ? 'selected' : ''}>90°</option>
            </select>
          </label>
          <label style="display:inline-flex;align-items:center;gap:3px;">Glazing
            <select id="ctx-asm-glaze" style="padding:2px 5px;">
              <option value="all" ${asm.glazing === 'all' ? 'selected' : ''}>All 3 Facets</option>
              <option value="front_only" ${asm.glazing === 'front_only' ? 'selected' : ''}>Front Only</option>
              <option value="shoulders_only" ${asm.glazing === 'shoulders_only' ? 'selected' : ''}>Shoulders Only</option>
              <option value="none" ${asm.glazing === 'none' ? 'selected' : ''}>Solid Masonry</option>
            </select>
          </label>
          <button type="button" id="ctx-asm-flip" class="btn btn-secondary btn-sm">Flip (F)</button>
          <button type="button" id="ctx-asm-ungroup" class="btn btn-secondary btn-sm">Ungroup Prefab</button>
          <button type="button" id="ctx-asm-del" class="btn btn-secondary btn-sm" style="color:#fc8181;">Delete Bay</button>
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

    contextInspectorEl.innerHTML = `<span><b>Direct Manipulation:</b> Click any furniture, wall, door, window, or bay assembly to select &amp; edit, or choose an item from the catalogue below.</span>${warnHtml}`;
  }

  // ==================== GHOST PREVIEW & RENDER ====================

  function buildCurrentOverlay() {
    let ghost = null;
    let snapIndicator = null;

    if (wallPencilDrag) {
      const { start, current, wallType } = wallPencilDrag;
      const seg = createCanonicalWall({ id: 'ghost-pencil', x1: start.x, y1: start.y, x2: current.x, y2: current.y, type: wallType });
      const m = getWallMetrics(seg);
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
    } else if (hoverWorld && activeTool) {
      if (['wall_pencil', 'wall_chain', 'rect_room'].includes(activeTool.toolKind)) {
        snapIndicator = resolveArchitecturalVertex(currentMap, hoverWorld.tx, hoverWorld.ty, {
          spatialSnap,
          angleSnap: 0,
          contextualSnap,
          altBypass: Boolean(hoverWorld.altKey),
        });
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
          ghost = { kind: 'bay_window', geom: res.geom, invalid: !res.valid };
        }
      }
    }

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
    renderMapToCanvas(canvas, currentMap, {
      isExport: false,
      camera,
      showHazardOverlay: toggleHazardEl ? toggleHazardEl.checked : true,
      showGridLines: toggleGridEl ? toggleGridEl.checked : true,
      overlay: buildCurrentOverlay(),
    });
  }

  // ==================== ARCHITECTURAL CANVAS POINTER & KEYBOARD INTERACTION ====================

  canvas?.addEventListener('contextmenu', (e) => e.preventDefault());

  canvas?.addEventListener('mousedown', (e) => {
    if (!currentMap) return;
    const pt = eventToWorld(e, canvas, camera);
    hoverWorld = { ...pt, altKey: e.altKey };

    // Right-click cancels active construction or placement tool without deleting any data!
    if (e.button === 2) {
      if (!cancelActiveConstructionOnly() && activeTool) {
        setActiveTool(null);
      }
      drawEditor();
      return;
    }
    if (e.button !== 0) return;

    // 1. Wall Pencil
    if (activeTool?.toolKind === 'wall_pencil') {
      const start = resolveArchitecturalVertex(currentMap, pt.tx, pt.ty, {
        spatialSnap,
        angleSnap: 0,
        contextualSnap,
        altBypass: e.altKey,
      });
      wallPencilDrag = { start, current: start, wallType: activeTool.wallType || 'wall' };
      drawEditor();
      return;
    }

    // 2. Connected Wall Pencil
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
          wallType: activeTool.wallType || 'wall',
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
        type: wallChainState.wallType,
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

    // 3. Rectangular Room Builder
    if (activeTool?.toolKind === 'rect_room') {
      const start = resolveArchitecturalVertex(currentMap, pt.tx, pt.ty, {
        spatialSnap,
        angleSnap: 0,
        contextualSnap,
        altBypass: e.altKey,
      });
      rectRoomDrag = { start, current: start, wallType: activeTool.wallType || 'wall' };
      drawEditor();
      return;
    }

    // 4. Wall-Attached Windows & Doors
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
        statusBannerMsg = res?.reason || 'Move cursor onto an eligible wall segment to attach opening.';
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

    // 5. Parametric Victorian Bay Window Prefab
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

    // 6. Direct Selection & Editing of Existing Architecture (when no placement tool is active)
    if (!activeTool) {
      // Check endpoint handle of currently selected wall first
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

      // Hit test openings (windows & doors)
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

      // Hit test walls (or bay assemblies)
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

      // Empty canvas click deselects
      selection = null;
      statusBannerMsg = '';
      updateRotationReadout();
      updateContextInspector();
      drawEditor();
    }
  });

  canvas?.addEventListener('mousemove', (e) => {
    if (!currentMap) return;
    const pt = eventToWorld(e, canvas, camera);
    hoverWorld = { ...pt, altKey: e.altKey };

    const r = Math.floor(pt.ty);
    const c = Math.floor(pt.tx);
    if (hoverCoordEl) {
      if (r >= 0 && r < currentMap.rows && c >= 0 && c < currentMap.cols) {
        hoverCoordEl.textContent = `Cell: ${ROW_LABELS[r]}${c + 1} (${pt.tx.toFixed(2)}, ${pt.ty.toFixed(2)})`;
      } else {
        hoverCoordEl.textContent = `Pos: (${pt.tx.toFixed(2)}, ${pt.ty.toFixed(2)})`;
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

    if (archEditDrag) {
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
    if (!currentMap) return;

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

    if (archEditDrag) {
      archEditDrag = null;
      if (history.commitGesture(currentMap)) {
        persistCurrentMap('Updated architecture');
        updateContextInspector();
      }
      drawEditor();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (!isMapEditorActive()) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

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

    if (e.key === 'Enter' && wallChainState) {
      e.preventDefault();
      cancelActiveConstructionOnly();
      updateContextInspector();
      drawEditor();
    } else if (e.key === 'Escape') {
      if (!cancelActiveConstructionOnly()) {
        if (activeTool) setActiveTool(null);
        else {
          selection = null;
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
    } else if (e.key.toLowerCase() === 'f') {
      flipActiveOrSelected();
    }
  });

  // ==================== TOOLBAR CONTROLS ====================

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

  document.getElementById('btn-flip-elem')?.addEventListener('click', () => flipActiveOrSelected());

  mmSearchInput?.addEventListener('input', () => renderMapManager());
  mmFilterSelect?.addEventListener('change', () => renderMapManager());
  mmShowArchived?.addEventListener('change', () => renderMapManager());

  document.getElementById('btn-mm-new-blank')?.addEventListener('click', () => {
    const created = mapStore.createBlankMap();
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
      selection = null;
      persistCurrentMap(`Undid: ${undone}`);
      updateContextInspector();
      drawEditor();
    }
  });

  btnRedo?.addEventListener('click', () => {
    if (!currentMap) return;
    const redone = history.redo(currentMap);
    if (redone) {
      if (titleInput) titleInput.value = currentMap.name;
      selection = null;
      persistCurrentMap(`Redid: ${redone}`);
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
    if (hoverCoordEl) hoverCoordEl.textContent = 'Cell: --';
    drawEditor();
  });

  showMapManager();

  return {
    exportPNG: () => {
      if (!currentMap) return;
      const off = document.createElement('canvas');
      off.width = BOARD_W;
      off.height = BOARD_H;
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
    showMapManager,
    openMapInEditor,
    getActiveMap: () => currentMap,
    getStore: () => mapStore,
    getHistory: () => history,
    getActiveView: () => activeView,
    setActiveCategory: (cat) => {
      activeCat = cat;
      syncCatalogueCategoryTabs();
      renderCatalogue();
    },
    setActiveTool,
    setSelection: (sel) => {
      selection = sel;
      updateRotationReadout();
      updateContextInspector();
      drawEditor();
    },
    drawEditor,
  };
}
