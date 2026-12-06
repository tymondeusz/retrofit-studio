import {
  SCENE_ASSETS,
  SURFACE_MATERIALS,
  GAMEPLAY_ELEMENTS,
  preloadAssets,
} from './assets.js';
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

export function initMapBuilder() {
  // Views
  const viewManager = document.getElementById('view-map-manager');
  const viewEditor = document.getElementById('view-map-editor');

  // Map Manager Elements
  const mmSummaryBadge = document.getElementById('mm-summary-badge');
  const mmSearchInput = document.getElementById('mm-search-input');
  const mmFilterSelect = document.getElementById('mm-filter-select');
  const mmShowArchived = document.getElementById('mm-show-archived');
  const mmGrid = document.getElementById('map-manager-grid');
  const mmMigrationPanel = document.getElementById('mm-migration-panel');
  const mmMigrationBody = document.getElementById('mm-migration-body');

  // Editor Elements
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

  // Editor State (declared prior to any function invocation — zero TDZ)
  const history = new MapHistory(80);
  let activeView = 'manager'; // 'manager' | 'editor'
  let currentMap = mapStore.getFactoryMaps()[0];
  let camera = { zoom: 1, panX: 0, panY: 0 };
  let spatialSnap = 0.25;
  let angleSnap = 45;
  let contextualSnap = true;
  let activeCat = 'furniture';
  let activeTool = null; // IMPORTANT: No preselected placement tool on editor open!
  let toolRotation = 0;
  let selection = null; // { kind: 'object'|'wall'|'opening'|'assembly', id }
  let selectedCell = { r: 0, c: 0 };
  let hoverWorld = null;

  preloadAssets(() => {
    if (activeView === 'manager') {
      refreshManagerThumbnails();
    } else {
      drawEditor();
    }
  });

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
      btnFork.title = 'Create an editable project copy from this factory preset';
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
      const hay = [
        m.name,
        m.sourcePresetId,
        m.metadata?.period,
        m.metadata?.buildingType,
      ]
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

  function showMapManager() {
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
    activeTool = null; // Always open with Furniture catalogue visible & NO active placement tool!
    selection = null;
    if (titleInput) titleInput.value = currentMap.name;
    if (toggleHazardEl) toggleHazardEl.checked = currentMap.presentation?.showHazardOverlay ?? true;
    if (toggleGridEl) toggleGridEl.checked = currentMap.presentation?.showGridLines ?? true;

    activeView = 'editor';
    if (viewManager) viewManager.style.display = 'none';
    if (viewEditor) viewEditor.style.display = 'flex';

    syncCatalogueCategoryTabs();
    renderCatalogue();
    updateSaveStatusUI();
    updateHistoryButtonsUI();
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
        if (openImmediately) {
          openMapInEditor(imported.id);
        } else {
          renderMapManager();
        }
      } catch (err) {
        window.alert(`Could not import map JSON: ${err.message || 'Invalid format'}`);
      }
    };
    reader.readAsText(file);
  }

  // ==================== EDITOR SHELL (EXPANDED IN STAGES 2 & 3) ====================

  function syncCatalogueCategoryTabs() {
    document.querySelectorAll('.me-cat-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.cat === activeCat);
    });
  }

  function setActiveTool(tool) {
    activeTool = tool;
    if (tool) selection = null;
    if (activeModePill) {
      activeModePill.textContent = tool ? `Placing: ${tool.name}` : 'Direct Select & Move';
      activeModePill.classList.toggle('placing', Boolean(tool));
    }
    if (btnCancelTool) {
      btnCancelTool.hidden = !tool;
    }
    renderCatalogue();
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
      const isActive = activeTool && activeTool.id === item.id && activeTool.toolKind === item.toolKind;
      card.className = `cat-asset-card ${isActive ? 'active' : ''}`;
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

  function updateContextInspector() {
    if (!contextInspectorEl || !currentMap) return;
    if (activeTool) {
      contextInspectorEl.innerHTML = `<span>Active Tool: <b>${escapeHtml(activeTool.name)}</b> · Click map to place · Press <b>Esc</b> or right-click to cancel.</span>`;
      return;
    }
    contextInspectorEl.innerHTML = `<span><b>Direct Manipulation:</b> Click any furniture, wall, door, window, or bay assembly to select &amp; edit, or choose an item from the catalogue below.</span>`;
  }

  function drawEditor() {
    if (!canvas || !currentMap) return;
    renderMapToCanvas(canvas, currentMap, {
      isExport: false,
      camera,
      showHazardOverlay: toggleHazardEl ? toggleHazardEl.checked : true,
      showGridLines: toggleGridEl ? toggleGridEl.checked : true,
      overlay: {
        selection,
        snapStep: spatialSnap,
        showSubgridCell: hoverWorld
          ? { r: Math.floor(hoverWorld.ty), c: Math.floor(hoverWorld.tx) }
          : null,
      },
    });
  }

  // ==================== WIRE STAGE 1 EVENT LISTENERS ====================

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
      persistCurrentMap(`Undid: ${undone}`);
      drawEditor();
    }
  });

  btnRedo?.addEventListener('click', () => {
    if (!currentMap) return;
    const redone = history.redo(currentMap);
    if (redone) {
      if (titleInput) titleInput.value = currentMap.name;
      persistCurrentMap(`Redid: ${redone}`);
      drawEditor();
    }
  });

  toggleHazardEl?.addEventListener('change', () => {
    if (currentMap?.presentation) {
      currentMap.presentation.showHazardOverlay = toggleHazardEl.checked;
    }
    drawEditor();
  });

  toggleGridEl?.addEventListener('change', () => {
    if (currentMap?.presentation) {
      currentMap.presentation.showGridLines = toggleGridEl.checked;
    }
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

  canvas?.addEventListener('mousemove', (e) => {
    if (!currentMap) return;
    const pt = eventToWorld(e, canvas, camera);
    hoverWorld = pt;
    const r = Math.floor(pt.ty);
    const c = Math.floor(pt.tx);
    if (hoverCoordEl) {
      if (r >= 0 && r < currentMap.rows && c >= 0 && c < currentMap.cols) {
        hoverCoordEl.textContent = `Cell: ${ROW_LABELS[r]}${c + 1} (${pt.tx.toFixed(2)}, ${pt.ty.toFixed(2)})`;
      } else {
        hoverCoordEl.textContent = `Pos: (${pt.tx.toFixed(2)}, ${pt.ty.toFixed(2)})`;
      }
    }
    drawEditor();
  });

  canvas?.addEventListener('mouseleave', () => {
    hoverWorld = null;
    if (hoverCoordEl) hoverCoordEl.textContent = 'Cell: --';
    drawEditor();
  });

  // Default landing view: Graphical Map Manager!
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
  };
}
