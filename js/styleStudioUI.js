import { themeRegistry } from './themeRegistry.js';
import { assetRegistry } from './assetRegistry.js';
import { renderMapToCanvas, getBoardMetrics } from './mapRenderer.js';
import { getV1Registry, renderResolvedCardSpec } from './v1Templates.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function downloadJson(obj, filename) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function initStyleStudioUI({ mapApi, cardApi }) {
  const rootEl = document.getElementById('tab-style-studio');
  if (!rootEl) return null;

  let activeSubView = 'manager'; // 'manager' | 'compare'
  let familyFilter = 'all'; // 'all' | 'map' | 'card'
  let selectedThemeId = 'theme.map.studio-deco';
  let bannerMsg = null;

  // Side-by-side comparison state (Sections 22 & 23)
  let compareMode = 'map'; // 'map' | 'card'
  let compareMapId = 'FP01';
  let compareCardId = 'EVT-1.1';
  let selectedCompareMapThemes = [
    'theme.map.studio-deco',
    'theme.map.architect-plan',
    'theme.map.heritage-engraving',
  ];
  let selectedCompareCardThemes = [
    'theme.card.studio-deco',
    'theme.card.heritage-parchment',
    'theme.card.architect-spec',
  ];
  let previewWidthPx = 430;

  // Non-destructive sandbox experiment state (never mutates underlying theme, card, deck, or map!)
  let experiment = {
    enabled: false,
    targetThemeId: '',
    accentColor: '#e6b84d',
    bgColor: '#162c3d',
    symbolVariant: 'ink',
    wallMode: 'cad-double',
  };

  // Non-destructive Revert stack when user clicks "Apply Theme to Map / Deck"
  let lastAppliedHistory = null; // { mode: 'map'|'card', targetId, targetName, previousThemeId, appliedThemeId }
  let enlargedModalState = null; // { title, subtitle, themeObj, mode }

  let redrawTimer = null;
  function scheduleCanvasRefresh() {
    if (redrawTimer) clearTimeout(redrawTimer);
    redrawTimer = setTimeout(() => {
      paintAllLiveCanvases();
    }, 80);
  }

  function getRepresentativeMap(preferredId = null) {
    const store = mapApi?.getStore?.();
    if (!store) return null;
    const all = store.getAllMaps({ includeArchived: false });
    if (preferredId) {
      const exact = store.getMapById(preferredId) || all.find((m) => m.id === preferredId || m.sourceFloorplanId === preferredId);
      if (exact) return exact;
    }
    return all.find((m) => m.sourceFloorplanId === 'FP01' || m.id === 'FP01') || all[0] || null;
  }

  function getRepresentativeCard(preferredId = null) {
    const store = cardApi?.store;
    if (!store) return null;
    const all = store.getAllCards();
    if (preferredId) {
      const exact = store.getCardById(preferredId);
      if (exact) return exact;
    }
    return (
      store.getCardById('EVT-1.1') ||
      all.find((c) => c.artDataUrl || c.artAssetId) ||
      all[0] ||
      null
    );
  }

  function buildEffectiveComparisonTheme(baseTheme) {
    if (!baseTheme) return null;
    if (!experiment.enabled) return baseTheme;
    if (experiment.targetThemeId && experiment.targetThemeId !== baseTheme.id) return baseTheme;

    const copy = deepClone(baseTheme);
    copy.name = `${copy.name} [Sandbox Experiment]`;
    if (copy.componentFamily === 'map') {
      copy.palette = {
        ...(copy.palette || {}),
        boardBackground: experiment.bgColor || copy.palette?.boardBackground,
        framePrimary: experiment.accentColor || copy.palette?.framePrimary,
        titleColor: experiment.accentColor || copy.palette?.titleColor,
      };
      copy.architectureStyle = {
        ...(copy.architectureStyle || {}),
        wallMode: experiment.wallMode || copy.architectureStyle?.wallMode || 'solid',
      };
    } else {
      copy.symbolVariant = experiment.symbolVariant || copy.symbolVariant || 'tile';
      copy.paletteOverrides = {
        ...(copy.paletteOverrides || {}),
        background: experiment.bgColor,
        navy: experiment.bgColor,
        antiqueGold: experiment.accentColor,
      };
      copy.cardTreatment = {
        ...(copy.cardTreatment || {}),
        borderAccent: {
          color: experiment.accentColor,
          inset: 22,
          width: 4,
          doubleRule: true,
        },
      };
    }
    return copy;
  }

  function renderThemePreviewToCanvas(canvas, themeObj, { mapDoc = null, cardObj = null } = {}) {
    if (!canvas || !themeObj) return;
    if (themeObj.componentFamily === 'map') {
      const doc = mapDoc || getRepresentativeMap('FP01');
      if (!doc) return;
      const m = getBoardMetrics(doc);
      const off = document.createElement('canvas');
      off.width = m.boardW;
      off.height = m.boardH;
      renderMapToCanvas(off, doc, {
        isExport: true,
        showHazardOverlay: true,
        showGridLines: true,
        themeOverride: themeObj,
        onAssetLoaded: scheduleCanvasRefresh,
      });
      const ratio = m.boardH / m.boardW;
      canvas.height = Math.max(120, Math.round(canvas.width * ratio));
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(off, 0, 0, canvas.width, canvas.height);
    } else {
      const card = cardObj || getRepresentativeCard('EVT-1.1');
      if (!card || !cardApi?.store) return;
      const spec = cardApi.store.resolveEffectiveCardSpec(card, getV1Registry(), {
        themeOverride: themeObj,
      });
      if (!spec) return;
      const du = spec.designUnits || { width: 1440, height: 1080 };
      canvas.height = Math.max(140, Math.round(canvas.width * (du.height / du.width)));
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      renderResolvedCardSpec(ctx, spec, 0, 0, canvas.width, canvas.height, {
        resolveAssetUrl: cardApi.resolveAssetUrl,
        showRegionHandles: false,
        onAssetLoaded: scheduleCanvasRefresh,
      });
    }
  }

  rootEl.innerHTML = `
    <div class="st-shell studio-subview">
      <div class="canvas-toolbar st-top-toolbar">
        <div class="btn-row" style="align-items:center;">
          <div class="am-subnav" role="tablist">
            <button type="button" class="btn btn-sm st-subtab-btn active" data-stview="manager">Graphical Style Manager</button>
            <button type="button" class="btn btn-sm st-subtab-btn" data-stview="compare">Style Comparison (Design Review)</button>
          </div>
          <span id="st-summary-badge" class="coord-badge">8 Themes</span>
        </div>
        <div class="btn-row" style="align-items:center;">
          <label class="btn btn-secondary btn-sm file-btn">
            Import .theme.json
            <input type="file" id="input-st-import-theme" accept=".json,.theme.json" hidden />
          </label>
          <button type="button" id="btn-st-new-map-theme" class="btn btn-secondary btn-sm">+ New Map Style</button>
          <button type="button" id="btn-st-new-card-theme" class="btn btn-gold btn-sm">+ New Card Theme</button>
        </div>
      </div>
      <div id="st-banner-slot"></div>
      <div id="st-modal-slot"></div>
      <div id="st-view-container" class="am-view-container"></div>
    </div>
  `;

  const summaryBadgeEl = rootEl.querySelector('#st-summary-badge');
  const bannerSlotEl = rootEl.querySelector('#st-banner-slot');
  const modalSlotEl = rootEl.querySelector('#st-modal-slot');
  const viewContainerEl = rootEl.querySelector('#st-view-container');

  function syncToolbar() {
    const mapThemes = themeRegistry.getThemesByFamily('map');
    const cardThemes = themeRegistry.getThemesByFamily('card');
    if (summaryBadgeEl) {
      summaryBadgeEl.textContent = `${mapThemes.length} Map Drawing Styles · ${cardThemes.length} Card Visual Themes`;
    }
    rootEl.querySelectorAll('.st-subtab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.stview === activeSubView);
    });
    if (bannerMsg) {
      bannerSlotEl.innerHTML = `
        <div class="am-banner am-banner-ok">
          <span>${escapeHtml(bannerMsg)}</span>
          <button type="button" id="btn-st-dismiss" class="btn btn-secondary btn-sm">Dismiss</button>
        </div>
      `;
      bannerSlotEl.querySelector('#btn-st-dismiss')?.addEventListener('click', () => {
        bannerMsg = null;
        syncToolbar();
      });
    } else {
      bannerSlotEl.innerHTML = '';
    }
  }

  function renderEnlargedModal() {
    if (!enlargedModalState) {
      modalSlotEl.innerHTML = '';
      return;
    }
    modalSlotEl.innerHTML = `
      <div class="st-enlarge-overlay">
        <div class="st-enlarge-dialog">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <div>
              <strong style="color:var(--gold-light);font-size:1rem;">${escapeHtml(enlargedModalState.title)}</strong>
              <span class="hint" style="margin-left:10px;">${escapeHtml(enlargedModalState.subtitle)}</span>
            </div>
            <button type="button" id="btn-close-enlarged" class="btn btn-gold btn-sm">Close Preview</button>
          </div>
          <div class="st-enlarge-canvas-wrap">
            <canvas id="st-enlarged-canvas" width="980" height="680"></canvas>
          </div>
        </div>
      </div>
    `;
    modalSlotEl.querySelector('#btn-close-enlarged')?.addEventListener('click', () => {
      enlargedModalState = null;
      renderEnlargedModal();
    });
    const cvs = modalSlotEl.querySelector('#st-enlarged-canvas');
    if (cvs) {
      renderThemePreviewToCanvas(cvs, enlargedModalState.themeObj, {
        mapDoc: enlargedModalState.mode === 'map' ? getRepresentativeMap(compareMapId) : null,
        cardObj: enlargedModalState.mode === 'card' ? getRepresentativeCard(compareCardId) : null,
      });
    }
  }

  // ==================== VIEW 1: GRAPHICAL STYLE MANAGER (SECTION 21) ====================
  function renderManagerView() {
    const allThemes = familyFilter === 'all'
      ? themeRegistry.getThemesByFamily()
      : themeRegistry.getThemesByFamily(familyFilter);

    if (!selectedThemeId || !themeRegistry.getThemeById(selectedThemeId)) {
      selectedThemeId = allThemes[0]?.id || 'theme.map.studio-deco';
    }
    const activeTheme = themeRegistry.getThemeById(selectedThemeId);
    const deps = activeTheme ? themeRegistry.inspectThemeDependencies(activeTheme.id) : null;

    viewContainerEl.innerHTML = `
      <div class="am-browser-layout">
        <div class="am-browser-main">
          <div class="am-filter-bar" style="justify-content:space-between;">
            <div class="btn-row">
              <button type="button" class="btn btn-sm ${familyFilter === 'all' ? 'btn-gold' : 'btn-secondary'} act-st-fam" data-fam="all">All Themes</button>
              <button type="button" class="btn btn-sm ${familyFilter === 'map' ? 'btn-gold' : 'btn-secondary'} act-st-fam" data-fam="map">Map Drawing Styles</button>
              <button type="button" class="btn btn-sm ${familyFilter === 'card' ? 'btn-gold' : 'btn-secondary'} act-st-fam" data-fam="card">Card Visual Themes</button>
            </div>
            <span class="hint">Live rendered previews from canonical Map &amp; Card pipelines (zero static screenshots)</span>
          </div>

          <div class="st-theme-grid">
            ${allThemes.map((th) => {
              const isSelected = th.id === selectedThemeId;
              const isProjDefault =
                (th.componentFamily === 'map' && themeRegistry.activeProjectMapThemeId === th.id) ||
                (th.componentFamily === 'card' && themeRegistry.activeProjectCardThemeId === th.id);
              return `
                <article class="deck-tile st-theme-card ${isSelected ? 'st-theme-selected' : ''}" data-theme-id="${escapeHtml(th.id)}">
                  <div class="st-preview-wrap">
                    <canvas class="st-live-canvas" data-theme-id="${escapeHtml(th.id)}" width="340" height="230"></canvas>
                  </div>
                  <div class="map-tile-title-row">
                    <div>
                      <div class="map-tile-title-text" style="min-height:auto;">${escapeHtml(th.name)}</div>
                      <div class="hint" style="font-size:0.7rem;">${escapeHtml(th.collection || 'Custom')} · v${escapeHtml(th.version || '1.0.0')}</div>
                    </div>
                    <span class="deck-tpl-pill">${th.componentFamily === 'map' ? 'Map Style' : 'Card Theme'}</span>
                  </div>
                  <p class="am-pack-desc">${escapeHtml(th.description || '')}</p>
                  <div class="btn-row" style="align-items:center;justify-content:space-between;margin-top:auto;">
                    <div class="btn-row">
                      ${isProjDefault ? `<span class="art-status-pill ok">★ Project Default</span>` : ''}
                      ${th.provisional ? `<span class="art-status-pill pending">Provisional</span>` : `<span class="art-status-pill ok">${th.isBuiltin ? 'Factory' : 'Custom'}</span>`}
                    </div>
                    <div class="btn-row">
                      <button type="button" class="btn btn-secondary btn-sm act-th-dup" data-id="${escapeHtml(th.id)}">Duplicate</button>
                      <button type="button" class="btn btn-gold btn-sm act-th-compare" data-id="${escapeHtml(th.id)}">Compare →</button>
                    </div>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </div>

        <aside class="am-inspector-pane">
          ${activeTheme ? buildThemeEditorHtml(activeTheme, deps) : ''}
        </aside>
      </div>
    `;

    viewContainerEl.querySelectorAll('.act-st-fam').forEach((btn) => {
      btn.addEventListener('click', () => {
        familyFilter = btn.dataset.fam;
        renderManagerView();
      });
    });

    viewContainerEl.querySelectorAll('.st-theme-card').forEach((cardEl) => {
      cardEl.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        selectedThemeId = cardEl.dataset.themeId;
        renderManagerView();
      });
    });

    viewContainerEl.querySelectorAll('.act-th-dup').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const created = themeRegistry.duplicateTheme(btn.dataset.id);
        selectedThemeId = created.id;
        bannerMsg = `Duplicated theme as "${created.name}" (${created.id}).`;
        mapApi?.refreshUI?.();
        cardApi?.refreshUI?.();
        renderActiveView();
      });
    });

    viewContainerEl.querySelectorAll('.act-th-compare').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const th = themeRegistry.getThemeById(btn.dataset.id);
        if (!th) return;
        compareMode = th.componentFamily;
        if (compareMode === 'map' && !selectedCompareMapThemes.includes(th.id)) {
          selectedCompareMapThemes = [...selectedCompareMapThemes.slice(0, 3), th.id];
        } else if (compareMode === 'card' && !selectedCompareCardThemes.includes(th.id)) {
          selectedCompareCardThemes = [...selectedCompareCardThemes.slice(0, 3), th.id];
        }
        activeSubView = 'compare';
        renderActiveView();
      });
    });

    wireThemeEditorEvents(activeTheme);
    paintAllLiveCanvases();
  }

  function buildThemeEditorHtml(th, deps) {
    const isMap = th.componentFamily === 'map';
    const allStyles = Array.from(
      new Set(['studio-deco', 'architect-schematic', 'heritage-engraved', 'conservatory-wicker', ...assetRegistry.getAllRepresentations().map((r) => r.drawingStyle)])
    ).filter(Boolean);
    const sofaReps = assetRegistry.getRepresentationsForSemantic('furniture.sofa', { includeDisabledPacks: false });

    return `
      <div class="am-insp-section">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
          <div>
            <div class="am-insp-kicker">${isMap ? 'MAP DRAWING STYLE DEFINITION' : 'CARD VISUAL THEME DEFINITION'}</div>
            <h3 style="color:var(--gold-light);font-size:0.96rem;">${escapeHtml(th.name)}</h3>
            <div class="hint" style="font-family:monospace;">${escapeHtml(th.id)}</div>
          </div>
          <span class="art-status-pill ${th.isBuiltin ? 'pending' : 'ok'}">${th.isBuiltin ? 'Built-in (Edits Fork Copy)' : 'Editable Custom'}</span>
        </div>

        <div class="am-form-grid-2" style="margin-top:8px;">
          <label class="field"><span>Theme Name</span><input type="text" id="the-name" value="${escapeHtml(th.name)}" /></label>
          <label class="field"><span>Collection</span><input type="text" id="the-coll" value="${escapeHtml(th.collection || 'User Custom Themes')}" /></label>
          <label class="field">
            <span>Preferred Asset Drawing Style</span>
            <select id="the-pref-style">
              ${allStyles.map((st) => `<option value="${escapeHtml(st)}" ${th.preferredDrawingStyle === st ? 'selected' : ''}>${escapeHtml(st)}</option>`).join('')}
            </select>
          </label>
          ${isMap ? `
            <label class="field">
              <span>Architectural Wall Mode</span>
              <select id="the-wall-mode">
                <option value="solid" ${th.architectureStyle?.wallMode === 'solid' ? 'selected' : ''}>Solid Architectural Fill</option>
                <option value="cad-double" ${th.architectureStyle?.wallMode === 'cad-double' ? 'selected' : ''}>Technical CAD Double-Line</option>
                <option value="engraved-masonry" ${th.architectureStyle?.wallMode === 'engraved-masonry' ? 'selected' : ''}>Heritage Engraved Masonry</option>
              </select>
            </label>
          ` : `
            <label class="field">
              <span>Gameplay Symbol Variant</span>
              <select id="the-sym-variant">
                <option value="tile" ${th.symbolVariant === 'tile' ? 'selected' : ''}>Colour Tile SVGs</option>
                <option value="ink" ${th.symbolVariant === 'ink' ? 'selected' : ''}>Dark Ink SVGs</option>
                <option value="pill" ${th.symbolVariant === 'pill' ? 'selected' : ''}>Compact Text Pills</option>
              </select>
            </label>
          `}
        </div>

        ${isMap ? `
          <div class="am-form-grid-3" style="margin-top:8px;">
            <label class="field"><span>Board Background</span><input type="color" id="the-map-bg" value="${escapeHtml(th.palette?.boardBackground || '#0d1f30')}" style="height:30px;padding:2px;" /></label>
            <label class="field"><span>Frame / Accent</span><input type="color" id="the-map-frame" value="${escapeHtml(th.palette?.framePrimary || '#d4af37')}" style="height:30px;padding:2px;" /></label>
            <label class="field"><span>Wall Fill</span><input type="color" id="the-map-wall" value="${escapeHtml(th.architectureStyle?.wallPrimary || '#1b3650')}" style="height:30px;padding:2px;" /></label>
          </div>
          <div class="am-form-grid-2" style="margin-top:8px;">
            <label class="field">
              <span>Board Frame Style</span>
              <select id="the-frame-style">
                <option value="art-deco-sunburst" ${th.boardDecoration?.frameStyle === 'art-deco-sunburst' ? 'selected' : ''}>Art Deco Sunburst Corners</option>
                <option value="architect-titleblock" ${th.boardDecoration?.frameStyle === 'architect-titleblock' ? 'selected' : ''}>Architect Technical Border</option>
                <option value="heritage-fleuron" ${th.boardDecoration?.frameStyle === 'heritage-fleuron' ? 'selected' : ''}>Heritage Engraved Double Rule</option>
                <option value="minimal" ${th.boardDecoration?.frameStyle === 'minimal' ? 'selected' : ''}>Minimal Border</option>
              </select>
            </label>
            <label class="field">
              <span>Sofa Representation Override</span>
              <select id="the-sofa-rep">
                <option value="">(Auto via Drawing Style)</option>
                ${sofaReps.map((r) => `<option value="${escapeHtml(r.id)}" ${th.representations?.['furniture.sofa'] === r.id ? 'selected' : ''}>${escapeHtml(r.label)}</option>`).join('')}
              </select>
            </label>
          </div>
        ` : `
          <div class="am-form-grid-3" style="margin-top:8px;">
            <label class="field"><span>Card Background</span><input type="color" id="the-card-bg" value="${escapeHtml(th.paletteOverrides?.background || '#091c2a')}" style="height:30px;padding:2px;" /></label>
            <label class="field"><span>Gold / Trim Accent</span><input type="color" id="the-card-gold" value="${escapeHtml(th.paletteOverrides?.antiqueGold || '#d4af37')}" style="height:30px;padding:2px;" /></label>
            <label class="field"><span>Rules Panel Ink</span><input type="color" id="the-card-ink" value="${escapeHtml(th.paletteOverrides?.rulesInk || '#102436')}" style="height:30px;padding:2px;" /></label>
          </div>
          <label class="field" style="margin-top:8px;">
            <span>Theme Heading / Body Typography</span>
            <select id="the-card-font">
              <option value="">(Inherit Master Template Fonts)</option>
              <option value="Libre Baskerville" ${th.typographyOverrides?.title?.font === 'Libre Baskerville' ? 'selected' : ''}>Libre Baskerville (Heritage Serif)</option>
              <option value="Barlow Condensed" ${th.typographyOverrides?.title?.font === 'Barlow Condensed' ? 'selected' : ''}>Barlow Condensed (Technical Spec)</option>
              <option value="Josefin Sans" ${th.typographyOverrides?.title?.font === 'Josefin Sans' ? 'selected' : ''}>Josefin Sans (Art Deco Geometric)</option>
            </select>
          </label>
        `}

        <div class="btn-row" style="margin-top:10px;">
          <button type="button" id="btn-the-save" class="btn btn-gold btn-sm">${th.isBuiltin ? 'Save as Forked Custom Theme' : 'Save Theme Changes'}</button>
          <button type="button" id="btn-the-proj-default" class="btn btn-secondary btn-sm">Set Project Default</button>
          <button type="button" id="btn-the-export" class="btn btn-secondary btn-sm">Export .theme.json</button>
          ${!th.isBuiltin ? `<button type="button" id="btn-the-delete" class="btn btn-secondary btn-sm" style="color:#feb2b2;">Delete</button>` : ''}
        </div>
      </div>

      <div class="am-insp-section">
        <div class="am-insp-kicker">THEME DEPENDENCY INSPECTOR</div>
        <div class="am-hash-box" style="margin-top:6px;">
          <div><b>Preferred Style:</b> ${escapeHtml(deps?.preferredDrawingStyle || 'none')}</div>
          <div><b>Referenced Packs (${deps?.packIds?.length || 0}):</b> ${escapeHtml((deps?.packIds || []).join(', ') || 'Built-in core fallbacks')}</div>
          <div><b>Explicit Asset Mappings:</b> ${deps?.representations?.length || 0} · <b>Missing:</b> ${deps?.missingRepresentations?.length || 0}</div>
        </div>
      </div>
    `;
  }

  function wireThemeEditorEvents(th) {
    if (!th) return;
    viewContainerEl.querySelector('#btn-the-save')?.addEventListener('click', () => {
      const isMap = th.componentFamily === 'map';
      const updated = themeRegistry.updateTheme(th.id, (draft) => {
        draft.name = viewContainerEl.querySelector('#the-name').value.trim() || draft.name;
        draft.collection = viewContainerEl.querySelector('#the-coll').value.trim() || 'User Custom Themes';
        draft.preferredDrawingStyle = viewContainerEl.querySelector('#the-pref-style').value;
        if (isMap) {
          draft.palette = {
            ...(draft.palette || {}),
            boardBackground: viewContainerEl.querySelector('#the-map-bg').value,
            framePrimary: viewContainerEl.querySelector('#the-map-frame').value,
            titleColor: viewContainerEl.querySelector('#the-map-frame').value,
          };
          draft.architectureStyle = {
            ...(draft.architectureStyle || {}),
            wallMode: viewContainerEl.querySelector('#the-wall-mode').value,
            wallPrimary: viewContainerEl.querySelector('#the-map-wall').value,
          };
          draft.boardDecoration = {
            ...(draft.boardDecoration || {}),
            frameStyle: viewContainerEl.querySelector('#the-frame-style').value,
          };
          const sofaRep = viewContainerEl.querySelector('#the-sofa-rep').value;
          draft.representations = { ...(draft.representations || {}) };
          if (sofaRep) draft.representations['furniture.sofa'] = sofaRep;
          else delete draft.representations['furniture.sofa'];
        } else {
          draft.symbolVariant = viewContainerEl.querySelector('#the-sym-variant').value;
          const bg = viewContainerEl.querySelector('#the-card-bg').value;
          const gold = viewContainerEl.querySelector('#the-card-gold').value;
          const ink = viewContainerEl.querySelector('#the-card-ink').value;
          draft.paletteOverrides = {
            ...(draft.paletteOverrides || {}),
            background: bg,
            navy: bg,
            antiqueGold: gold,
            rulesInk: ink,
          };
          const fontChoice = viewContainerEl.querySelector('#the-card-font').value;
          if (fontChoice) {
            draft.typographyOverrides = {
              title: { font: fontChoice, color: gold },
              cost: { font: fontChoice },
              effectHeading: { font: fontChoice },
              effect: { font: fontChoice, color: ink },
            };
          } else {
            draft.typographyOverrides = {};
          }
        }
      });
      selectedThemeId = updated.id;
      bannerMsg = `Saved theme "${updated.name}" (${updated.id}).`;
      mapApi?.refreshUI?.();
      cardApi?.refreshUI?.();
      renderActiveView();
    });

    viewContainerEl.querySelector('#btn-the-proj-default')?.addEventListener('click', () => {
      themeRegistry.setProjectDefaultTheme(th.componentFamily, th.id);
      bannerMsg = `Set "${th.name}" as project default ${th.componentFamily} theme.`;
      mapApi?.refreshUI?.();
      cardApi?.refreshUI?.();
      renderActiveView();
    });

    viewContainerEl.querySelector('#btn-the-export')?.addEventListener('click', () => {
      const payload = themeRegistry.exportThemeDefinition(th.id);
      const slug = th.id.replace(/[^a-z0-9._-]+/gi, '-').toLowerCase();
      downloadJson(payload, `${slug}.theme.json`);
      bannerMsg = `Exported "${slug}.theme.json".`;
      syncToolbar();
    });

    viewContainerEl.querySelector('#btn-the-delete')?.addEventListener('click', () => {
      themeRegistry.deleteTheme(th.id);
      selectedThemeId = 'theme.map.studio-deco';
      bannerMsg = `Deleted custom theme "${th.name}".`;
      mapApi?.refreshUI?.();
      cardApi?.refreshUI?.();
      renderActiveView();
    });
  }

  // ==================== VIEW 2: SIDE-BY-SIDE COMPARISON WORKSPACE (SECTIONS 22 & 23) ====================
  function renderCompareView() {
    const isMap = compareMode === 'map';
    const availableThemes = themeRegistry.getThemesByFamily(compareMode);
    const checkedIds = isMap ? selectedCompareMapThemes : selectedCompareCardThemes;

    const allMaps = mapApi?.getStore?.()?.getAllMaps?.({ includeArchived: false }) || [];
    const targetMap = getRepresentativeMap(compareMapId);
    if (targetMap) compareMapId = targetMap.id;

    const allCards = cardApi?.store?.getAllCards?.() || [];
    const targetCard = getRepresentativeCard(compareCardId);
    if (targetCard) compareCardId = targetCard.id;
    const targetDeck = targetCard ? cardApi?.store?.getDeckById?.(targetCard.deckId) : null;

    // Pick curated dropdown list of cards (prioritising illustrated cards + samples from every deck family)
    const featuredCards = [
      ...allCards.filter((c) => c.artDataUrl || c.artAssetId),
      ...allCards.filter((c) => ['REM-T1.1', 'REM-T1.10', 'SEA-WIN.1', 'SRG-1', 'EVT-2.1'].includes(c.id)),
    ];
    const seenCardIds = new Set();
    const pickerCards = [];
    featuredCards.concat(allCards.slice(0, 60)).forEach((c) => {
      if (c && !seenCardIds.has(c.id)) {
        seenCardIds.add(c.id);
        pickerCards.push(c);
      }
    });

    const selectedThemes = checkedIds
      .map((id) => themeRegistry.getThemeById(id))
      .filter(Boolean);

    const integritySummary = isMap && targetMap
      ? `Canonical Map "${targetMap.name}" · ${(targetMap.walls || []).length} walls · ${(targetMap.openings || []).length} openings · ${(targetMap.sceneObjects || []).length} objects · ${targetMap.grid?.rows || 6}×${targetMap.grid?.cols || 12} grid preserved`
      : targetCard
        ? `Canonical Card "${targetCard.id} — ${targetCard.title}" · Deck "${targetDeck?.name || targetCard.deckId}" · Main illustration & gameplay fields preserved`
        : '';

    viewContainerEl.innerHTML = `
      <div class="st-compare-shell">
        <div class="st-compare-controls">
          <div class="btn-row" style="align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
            <div class="btn-row" style="align-items:center;">
              <button type="button" class="btn btn-sm ${isMap ? 'btn-gold' : 'btn-secondary'}" id="btn-cmp-mode-map">Compare Map Drawing Styles</button>
              <button type="button" class="btn btn-sm ${!isMap ? 'btn-gold' : 'btn-secondary'}" id="btn-cmp-mode-card">Compare Card Visual Themes</button>

              ${isMap ? `
                <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.78rem;">
                  <span>Canonical Map:</span>
                  <select id="cmp-target-map" style="max-width:270px;">
                    ${allMaps.map((m) => `<option value="${escapeHtml(m.id)}" ${m.id === compareMapId ? 'selected' : ''}>${escapeHtml(m.sourceFloorplanId ? `${m.sourceFloorplanId} — ` : '')}${escapeHtml(m.name)}</option>`).join('')}
                  </select>
                </label>
              ` : `
                <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.78rem;">
                  <span>Canonical Card:</span>
                  <select id="cmp-target-card" style="max-width:290px;">
                    ${pickerCards.map((c) => `<option value="${escapeHtml(c.id)}" ${c.id === compareCardId ? 'selected' : ''}>${escapeHtml(c.id)} — ${escapeHtml(c.title)}${c.artDataUrl || c.artAssetId ? ' ★ Art' : ''}</option>`).join('')}
                  </select>
                </label>
              `}

              <label class="toggle-label">
                Preview Scale
                <input type="range" id="cmp-scale-slider" min="290" max="620" step="10" value="${previewWidthPx}" style="width:95px;" />
                <span>${previewWidthPx}px</span>
              </label>
            </div>

            <div class="btn-row" style="align-items:center;">
              ${lastAppliedHistory ? `
                <button type="button" id="btn-cmp-revert" class="btn btn-secondary btn-sm" style="border-color:#fbd38d;color:#fbd38d;">
                  ↩ Revert ${escapeHtml(lastAppliedHistory.targetName)} to Previous Theme
                </button>
              ` : ''}
              <button type="button" id="btn-cmp-export-sheet" class="btn btn-gold btn-sm">Export Comparison Contact Sheet PNG</button>
            </div>
          </div>

          <div class="st-theme-check-row">
            <span class="am-insp-kicker" style="margin-right:4px;">SELECT 2+ THEMES TO COMPARE:</span>
            ${availableThemes.map((th) => `
              <label class="st-theme-chip ${checkedIds.includes(th.id) ? 'checked' : ''}">
                <input type="checkbox" class="chk-cmp-theme" value="${escapeHtml(th.id)}" ${checkedIds.includes(th.id) ? 'checked' : ''} />
                <span>${escapeHtml(th.name)}</span>
              </label>
            `).join('')}
          </div>

          <div class="st-sandbox-bar">
            <label class="toggle-label">
              <input type="checkbox" id="chk-exp-enable" ${experiment.enabled ? 'checked' : ''} />
              <b>Non-Destructive Sandbox Experiment</b>
            </label>
            <select id="exp-target-theme" style="max-width:210px;">
              <option value="">Apply to All Compared Columns</option>
              ${selectedThemes.map((t) => `<option value="${escapeHtml(t.id)}" ${experiment.targetThemeId === t.id ? 'selected' : ''}>Only on: ${escapeHtml(t.name)}</option>`).join('')}
            </select>
            <label class="toggle-label">Bg <input type="color" id="exp-bg" value="${escapeHtml(experiment.bgColor)}" style="width:28px;height:22px;padding:0;border:none;" /></label>
            <label class="toggle-label">Accent <input type="color" id="exp-accent" value="${escapeHtml(experiment.accentColor)}" style="width:28px;height:22px;padding:0;border:none;" /></label>
            ${isMap ? `
              <select id="exp-wall-mode" title="Temporary Wall Mode">
                <option value="solid" ${experiment.wallMode === 'solid' ? 'selected' : ''}>Walls: Solid</option>
                <option value="cad-double" ${experiment.wallMode === 'cad-double' ? 'selected' : ''}>Walls: CAD Double</option>
                <option value="engraved-masonry" ${experiment.wallMode === 'engraved-masonry' ? 'selected' : ''}>Walls: Engraved</option>
              </select>
            ` : `
              <select id="exp-sym-var" title="Temporary Symbol Variant">
                <option value="tile" ${experiment.symbolVariant === 'tile' ? 'selected' : ''}>Symbols: Colour Tile</option>
                <option value="ink" ${experiment.symbolVariant === 'ink' ? 'selected' : ''}>Symbols: Dark Ink</option>
                <option value="pill" ${experiment.symbolVariant === 'pill' ? 'selected' : ''}>Symbols: Text Pill</option>
              </select>
            `}
            <button type="button" id="btn-exp-save-theme" class="btn btn-secondary btn-sm">Save Experiment as New Theme</button>
            <span class="hint" style="margin-left:auto;">${escapeHtml(integritySummary)}</span>
          </div>
        </div>

        <div class="st-compare-stage">
          ${selectedThemes.length < 2
            ? `<div class="am-banner am-banner-warn" style="margin:16px;">Select at least two themes above to compare side-by-side.</div>`
            : `<div class="st-compare-columns" style="--cmp-col-w:${previewWidthPx}px;">
                ${selectedThemes.map((th) => {
                  const effectiveTh = buildEffectiveComparisonTheme(th);
                  const isCurrentlyApplied = isMap
                    ? (targetMap?.themeId || 'theme.map.studio-deco') === th.id
                    : (targetDeck?.themeId || 'theme.card.studio-deco') === th.id;
                  return `
                    <div class="st-compare-col" data-theme-id="${escapeHtml(th.id)}">
                      <div class="st-col-header">
                        <div>
                          <div class="st-col-title">${escapeHtml(effectiveTh.name)}</div>
                          <div class="hint">${escapeHtml(th.collection || 'Custom')} · Style: <b>${escapeHtml(th.preferredDrawingStyle || 'default')}</b>${!isMap ? ` · Symbols: <b>${escapeHtml(effectiveTh.symbolVariant || 'tile')}</b>` : ` · Walls: <b>${escapeHtml(effectiveTh.architectureStyle?.wallMode || 'solid')}</b>`}</div>
                        </div>
                        ${isCurrentlyApplied ? `<span class="art-status-pill ok">Active on ${isMap ? 'Map' : 'Deck'}</span>` : ''}
                      </div>
                      <div class="st-col-canvas-box">
                        <canvas class="st-compare-canvas" data-theme-id="${escapeHtml(th.id)}" width="${previewWidthPx}" height="${Math.round(previewWidthPx * 0.72)}"></canvas>
                      </div>
                      <div class="st-col-footer">
                        <span class="hint">${isMap ? 'Identical geometry &amp; 6×12 hazards' : 'Identical text, illustration &amp; rules'}</span>
                        <div class="btn-row">
                          <button type="button" class="btn btn-secondary btn-sm act-cmp-enlarge" data-id="${escapeHtml(th.id)}">Enlarge</button>
                          <button type="button" class="btn btn-secondary btn-sm act-cmp-dup" data-id="${escapeHtml(th.id)}">Duplicate</button>
                          <button type="button" class="btn btn-gold btn-sm act-cmp-apply" data-id="${escapeHtml(th.id)}">
                            ${isCurrentlyApplied ? '✓ Applied' : `Apply to ${isMap ? 'Map' : 'Deck'}`}
                          </button>
                        </div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>`
          }
        </div>
      </div>
    `;

    viewContainerEl.querySelector('#btn-cmp-mode-map')?.addEventListener('click', () => {
      compareMode = 'map';
      renderCompareView();
    });
    viewContainerEl.querySelector('#btn-cmp-mode-card')?.addEventListener('click', () => {
      compareMode = 'card';
      renderCompareView();
    });
    viewContainerEl.querySelector('#cmp-target-map')?.addEventListener('change', (e) => {
      compareMapId = e.target.value;
      renderCompareView();
    });
    viewContainerEl.querySelector('#cmp-target-card')?.addEventListener('change', (e) => {
      compareCardId = e.target.value;
      renderCompareView();
    });
    viewContainerEl.querySelector('#cmp-scale-slider')?.addEventListener('input', (e) => {
      previewWidthPx = Number(e.target.value) || 430;
      renderCompareView();
    });

    viewContainerEl.querySelectorAll('.chk-cmp-theme').forEach((chk) => {
      chk.addEventListener('change', () => {
        const next = Array.from(viewContainerEl.querySelectorAll('.chk-cmp-theme'))
          .filter((c) => c.checked)
          .map((c) => c.value);
        if (isMap) selectedCompareMapThemes = next;
        else selectedCompareCardThemes = next;
        renderCompareView();
      });
    });

    // Sandbox experiment controls
    viewContainerEl.querySelector('#chk-exp-enable')?.addEventListener('change', (e) => {
      experiment.enabled = e.target.checked;
      renderCompareView();
    });
    viewContainerEl.querySelector('#exp-target-theme')?.addEventListener('change', (e) => {
      experiment.targetThemeId = e.target.value;
      renderCompareView();
    });
    viewContainerEl.querySelector('#exp-bg')?.addEventListener('input', (e) => {
      experiment.bgColor = e.target.value;
      experiment.enabled = true;
      renderCompareView();
    });
    viewContainerEl.querySelector('#exp-accent')?.addEventListener('input', (e) => {
      experiment.accentColor = e.target.value;
      experiment.enabled = true;
      renderCompareView();
    });
    viewContainerEl.querySelector('#exp-wall-mode')?.addEventListener('change', (e) => {
      experiment.wallMode = e.target.value;
      experiment.enabled = true;
      renderCompareView();
    });
    viewContainerEl.querySelector('#exp-sym-var')?.addEventListener('change', (e) => {
      experiment.symbolVariant = e.target.value;
      experiment.enabled = true;
      renderCompareView();
    });

    viewContainerEl.querySelector('#btn-exp-save-theme')?.addEventListener('click', () => {
      const baseId = experiment.targetThemeId || selectedThemes[0]?.id;
      const base = themeRegistry.getThemeById(baseId);
      if (!base) return;
      const expSnapshot = buildEffectiveComparisonTheme(base);
      const created = themeRegistry.createTheme({
        name: `${base.name} (Experiment v2)`,
        componentFamily: base.componentFamily,
        baseThemeId: base.id,
      });
      themeRegistry.updateTheme(created.id, (draft) => {
        draft.palette = expSnapshot.palette;
        draft.paletteOverrides = expSnapshot.paletteOverrides;
        draft.architectureStyle = expSnapshot.architectureStyle;
        draft.symbolVariant = expSnapshot.symbolVariant;
        draft.cardTreatment = expSnapshot.cardTreatment;
      });
      if (isMap) selectedCompareMapThemes.push(created.id);
      else selectedCompareCardThemes.push(created.id);
      experiment.enabled = false;
      bannerMsg = `Saved non-destructive sandbox experiment as new theme "${created.name}" (${created.id}). Original project and factory themes remain untouched.`;
      mapApi?.refreshUI?.();
      cardApi?.refreshUI?.();
      renderCompareView();
      syncToolbar();
    });

    // Per-column actions: Enlarge, Duplicate, Apply, Revert
    viewContainerEl.querySelectorAll('.act-cmp-enlarge').forEach((btn) => {
      btn.addEventListener('click', () => {
        const base = themeRegistry.getThemeById(btn.dataset.id);
        if (!base) return;
        enlargedModalState = {
          title: buildEffectiveComparisonTheme(base).name,
          subtitle: integritySummary,
          themeObj: buildEffectiveComparisonTheme(base),
          mode: compareMode,
        };
        renderEnlargedModal();
      });
    });

    viewContainerEl.querySelectorAll('.act-cmp-dup').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dup = themeRegistry.duplicateTheme(btn.dataset.id);
        if (isMap) selectedCompareMapThemes.push(dup.id);
        else selectedCompareCardThemes.push(dup.id);
        bannerMsg = `Duplicated "${dup.name}" and added to active comparison.`;
        syncToolbar();
        renderCompareView();
      });
    });

    viewContainerEl.querySelectorAll('.act-cmp-apply').forEach((btn) => {
      btn.addEventListener('click', () => {
        const themeId = btn.dataset.id;
        const th = themeRegistry.getThemeById(themeId);
        if (!th) return;
        if (isMap && targetMap) {
          const prevThemeId = targetMap.themeId || 'theme.map.studio-deco';
          const saved = mapApi.applyThemeToMap(targetMap.id, themeId);
          compareMapId = saved?.id || targetMap.id;
          lastAppliedHistory = {
            mode: 'map',
            targetId: compareMapId,
            targetName: saved?.name || targetMap.name,
            previousThemeId: prevThemeId,
            appliedThemeId: themeId,
          };
          bannerMsg = `Applied "${th.name}" to map "${saved?.name || targetMap.name}" without altering walls, objects, or gameplay grid.`;
        } else if (!isMap && targetDeck) {
          const prevThemeId = targetDeck.themeId || 'theme.card.studio-deco';
          cardApi.store.updateDeck(targetDeck.id, { themeId });
          cardApi.refreshUI?.();
          lastAppliedHistory = {
            mode: 'card',
            targetId: targetDeck.id,
            targetName: targetDeck.name,
            previousThemeId: prevThemeId,
            appliedThemeId: themeId,
          };
          bannerMsg = `Applied "${th.name}" to deck "${targetDeck.name}" while preserving all card illustrations and gameplay text.`;
        }
        syncToolbar();
        renderCompareView();
      });
    });

    viewContainerEl.querySelector('#btn-cmp-revert')?.addEventListener('click', () => {
      if (!lastAppliedHistory) return;
      if (lastAppliedHistory.mode === 'map') {
        mapApi.applyThemeToMap(lastAppliedHistory.targetId, lastAppliedHistory.previousThemeId);
      } else {
        cardApi.store.updateDeck(lastAppliedHistory.targetId, { themeId: lastAppliedHistory.previousThemeId });
        cardApi.refreshUI?.();
      }
      const revertedTarget = lastAppliedHistory.targetName;
      const revertedTo = themeRegistry.getThemeById(lastAppliedHistory.previousThemeId)?.name || lastAppliedHistory.previousThemeId;
      lastAppliedHistory = null;
      bannerMsg = `Reverted "${revertedTarget}" back to "${revertedTo}".`;
      syncToolbar();
      renderCompareView();
    });

    viewContainerEl.querySelector('#btn-cmp-export-sheet')?.addEventListener('click', () => {
      exportComparisonContactSheetPng(selectedThemes, isMap ? targetMap : targetCard, isMap);
    });

    paintAllLiveCanvases();
  }

  function exportComparisonContactSheetPng(themes, targetObj, isMap) {
    const canvases = Array.from(viewContainerEl.querySelectorAll('.st-compare-canvas'));
    if (canvases.length === 0) return;
    const pad = 28;
    const headerH = 74;
    const captionH = 44;
    const colW = canvases[0].width;
    const colH = canvases[0].height;
    const totalW = pad + canvases.length * (colW + pad);
    const totalH = headerH + colH + captionH + pad;

    const sheet = document.createElement('canvas');
    sheet.width = totalW;
    sheet.height = totalH;
    const ctx = sheet.getContext('2d');
    ctx.fillStyle = '#081019';
    ctx.fillRect(0, 0, totalW, totalH);
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, totalW - 16, totalH - 16);

    ctx.fillStyle = '#f0d77a';
    ctx.font = '700 20px Cinzel, Georgia, serif';
    const title = isMap
      ? `STYLE COMPARISON CONTACT SHEET — MAP: ${targetObj?.name || 'FP01'}`
      : `STYLE COMPARISON CONTACT SHEET — CARD: ${targetObj?.id || ''} ${targetObj?.title || ''}`;
    ctx.fillText(title, pad, 42);

    ctx.fillStyle = '#94a8be';
    ctx.font = '400 12px Inter, system-ui, sans-serif';
    ctx.fillText(`Non-destructive canonical comparison · Generated ${new Date().toISOString().slice(0, 19).replace('T', ' ')} UTC`, pad, 62);

    canvases.forEach((cvs, idx) => {
      const x = pad + idx * (colW + pad);
      const y = headerH;
      ctx.drawImage(cvs, x, y);
      ctx.strokeStyle = '#26425c';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, cvs.width, cvs.height);
      const th = themes[idx];
      ctx.fillStyle = '#f5f0e1';
      ctx.font = '700 14px Inter, system-ui, sans-serif';
      ctx.fillText(th ? buildEffectiveComparisonTheme(th).name : `Variant ${idx + 1}`, x, y + colH + 24);
    });

    const a = document.createElement('a');
    a.href = sheet.toDataURL('image/png');
    a.download = `retrofit-style-comparison-${isMap ? 'map' : 'card'}.png`;
    a.click();
    bannerMsg = `Exported side-by-side comparison contact sheet PNG (${canvases.length} variants at ${totalW}×${totalH}px).`;
    syncToolbar();
  }

  function paintAllLiveCanvases() {
    if (activeSubView === 'manager') {
      const sampleMap = getRepresentativeMap('FP01');
      const sampleCard = getRepresentativeCard('EVT-1.1');
      viewContainerEl.querySelectorAll('.st-live-canvas').forEach((cvs) => {
        const th = themeRegistry.getThemeById(cvs.dataset.themeId);
        if (th) renderThemePreviewToCanvas(cvs, th, { mapDoc: sampleMap, cardObj: sampleCard });
      });
    } else if (activeSubView === 'compare') {
      const targetMap = compareMode === 'map' ? getRepresentativeMap(compareMapId) : null;
      const targetCard = compareMode === 'card' ? getRepresentativeCard(compareCardId) : null;
      viewContainerEl.querySelectorAll('.st-compare-canvas').forEach((cvs) => {
        const base = themeRegistry.getThemeById(cvs.dataset.themeId);
        if (base) {
          const effective = buildEffectiveComparisonTheme(base);
          renderThemePreviewToCanvas(cvs, effective, { mapDoc: targetMap, cardObj: targetCard });
        }
      });
    }
    if (enlargedModalState) {
      const cvs = modalSlotEl.querySelector('#st-enlarged-canvas');
      if (cvs) {
        renderThemePreviewToCanvas(cvs, enlargedModalState.themeObj, {
          mapDoc: enlargedModalState.mode === 'map' ? getRepresentativeMap(compareMapId) : null,
          cardObj: enlargedModalState.mode === 'card' ? getRepresentativeCard(compareCardId) : null,
        });
      }
    }
  }

  function renderActiveView() {
    syncToolbar();
    renderEnlargedModal();
    if (activeSubView === 'manager') renderManagerView();
    else renderCompareView();
  }

  rootEl.querySelectorAll('.st-subtab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeSubView = btn.dataset.stview;
      renderActiveView();
    });
  });

  rootEl.querySelector('#btn-st-new-map-theme')?.addEventListener('click', () => {
    const created = themeRegistry.createTheme({
      name: 'Custom Map Drawing Style',
      componentFamily: 'map',
      baseThemeId: 'theme.map.studio-deco',
    });
    activeSubView = 'manager';
    familyFilter = 'map';
    selectedThemeId = created.id;
    bannerMsg = `Created editable map drawing style "${created.name}".`;
    mapApi?.refreshUI?.();
    renderActiveView();
  });

  rootEl.querySelector('#btn-st-new-card-theme')?.addEventListener('click', () => {
    const created = themeRegistry.createTheme({
      name: 'Custom Card Visual Theme',
      componentFamily: 'card',
      baseThemeId: 'theme.card.studio-deco',
    });
    activeSubView = 'manager';
    familyFilter = 'card';
    selectedThemeId = created.id;
    bannerMsg = `Created editable card visual theme "${created.name}".`;
    cardApi?.refreshUI?.();
    renderActiveView();
  });

  rootEl.querySelector('#input-st-import-theme')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const imported = themeRegistry.importThemeDefinition(parsed, { forceNewId: false });
        selectedThemeId = imported.id;
        bannerMsg = `Imported visual theme "${imported.name}" (${imported.id}).`;
        mapApi?.refreshUI?.();
        cardApi?.refreshUI?.();
        renderActiveView();
      } catch (err) {
        bannerMsg = `Theme import error: ${err.message}`;
        syncToolbar();
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  });

  // URL deep-links for direct review & screenshots
  const params = new URLSearchParams(window.location.search);
  if (params.get('stview') && ['manager', 'compare'].includes(params.get('stview'))) {
    activeSubView = params.get('stview');
  }
  if (params.get('stfamily') && ['all', 'map', 'card'].includes(params.get('stfamily'))) {
    familyFilter = params.get('stfamily');
  }
  if (params.get('stmode') && ['map', 'card'].includes(params.get('stmode'))) {
    compareMode = params.get('stmode');
  }
  if (params.get('sttarget')) {
    if (compareMode === 'map') compareMapId = params.get('sttarget');
    else compareCardId = params.get('sttarget');
  }
  if (params.get('stthemes')) {
    const ids = params.get('stthemes').split(',').filter(Boolean);
    if (ids.length >= 2) {
      if (compareMode === 'map') selectedCompareMapThemes = ids;
      else selectedCompareCardThemes = ids;
    }
  }
  if (params.get('stscale')) {
    previewWidthPx = Math.max(280, Math.min(620, Number(params.get('stscale')) || 430));
  }
  if (params.get('stexp') === '1') {
    experiment.enabled = true;
    experiment.targetThemeId = compareMode === 'map' ? 'theme.map.heritage-engraving' : 'theme.card.heritage-parchment';
  }

  window.addEventListener('load', () => paintAllLiveCanvases());
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => paintAllLiveCanvases());
  }

  renderActiveView();

  return {
    showSubView: (view) => {
      activeSubView = view;
      renderActiveView();
    },
    openComparison: ({ mode = 'map', targetId = null, themeIds = null } = {}) => {
      activeSubView = 'compare';
      compareMode = mode;
      if (targetId) {
        if (mode === 'map') compareMapId = targetId;
        else compareCardId = targetId;
      }
      if (Array.isArray(themeIds) && themeIds.length >= 2) {
        if (mode === 'map') selectedCompareMapThemes = themeIds;
        else selectedCompareCardThemes = themeIds;
      }
      renderActiveView();
    },
    refreshUI: renderActiveView,
  };
}
