import { FONT_REGISTRY, DEFAULT_CARD_STYLES } from './typography.js';
import {
  initV1ArtworkSystem,
  getV1Manifest,
  getV1Registry,
  getAllFactoryManifestsMap,
  renderResolvedCardSpec,
  renderV1Card,
  normalizeManifestStyle,
  loadCachedImage,
} from './v1Templates.js';
import { FIELD_SCHEMAS, getSchemaForCard, getEffectiveCardFields, resolveCardDisplayContent } from './cardContent.js';
import { createDeckStore } from './deckStore.js';
import { getAllSymbols, updateSymbolDefinition } from './symbols.js';
import { themeRegistry } from './themeRegistry.js';

export function initCardStudio() {
  const store = createDeckStore();

  // Subviews
  const views = {
    'deck-manager': document.getElementById('view-deck-manager'),
    'deck-collection': document.getElementById('view-deck-collection'),
    'deck-config': document.getElementById('view-deck-config'),
    'card-editor': document.getElementById('view-card-editor'),
    'symbols': document.getElementById('view-symbol-glossary'),
  };

  let currentView = 'deck-manager';
  let activeDeckId = 'deck-evt-1';
  let activeCollectionMode = 'deck'; // 'deck' | 'all' | 'masters'
  let activeCardId = null;
  let explorerScrollTop = 0;

  // Deck Config state
  let cfgDeckId = 'deck-evt-1';
  let cfgSampleCardId = null;
  let cfgSelectedLayerId = null;
  let cfgSelectedRegionId = 'title';
  let cfgDragState = null; // { mode: 'move'|'nw'|'ne'|'sw'|'se', startX, startY, origRect }

  // Print Sheet state
  let sheetCardIds = [];
  let sheetPage = 0;

  // Track last focused gameplay input for symbol insertion
  let lastFocusedFieldInput = null;

  // Canvases
  const cfgCanvas = document.getElementById('deck-config-canvas');
  const cfgCtx = cfgCanvas.getContext('2d');
  const cardCanvas = document.getElementById('card-canvas');
  const cardCtx = cardCanvas.getContext('2d');

  let initialized = false;
  initV1ArtworkSystem(() => {
    if (!initialized) return;
    refreshActiveView();
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (initialized) refreshActiveView();
    });
  }
  window.addEventListener('load', () => {
    if (initialized) refreshActiveView();
  });

  store.registerFactoryTemplates(getAllFactoryManifestsMap());
  store.loadState();

  function resolveAssetUrlBound(assetId) {
    return store.resolveAssetUrl(assetId, getV1Registry());
  }

  function showView(viewName) {
    currentView = viewName;
    Object.entries(views).forEach(([k, el]) => {
      if (!el) return;
      if (k === viewName) {
        el.style.display = 'flex';
      } else {
        el.style.display = 'none';
      }
    });
    refreshActiveView();
  }

  function refreshActiveView() {
    if (currentView === 'deck-manager') renderDeckManager();
    else if (currentView === 'deck-collection') renderExplorer();
    else if (currentView === 'deck-config') renderDeckConfigCanvas();
    else if (currentView === 'card-editor') renderCardEditorCanvas();
    else if (currentView === 'symbols') renderSymbolGlossary();
  }

  // ==================== 5 MASTER VISUAL TEST FIXTURES ====================
  function getMasterExamples() {
    return ['remedy', 'opportunity', 'challenge', 'weather', 'surge'].map((fam) => {
      const m = getV1Manifest(fam);
      const s = m?.sampleCard || {};
      return {
        id: `MASTER-${fam}`,
        displayNumber: s.number || s.id || '',
        template: fam,
        title: s.title || fam.toUpperCase(),
        cost: s.cost || '',
        effectHeading: s.effectHeading || '',
        effect: s.effect || '',
        choiceA: s.choiceA || '',
        choiceB: s.choiceB || '',
        artDataUrl: m?.illustration?.defaultAsset ? `assets/retrofit-artwork/v1/templates/${fam}/${m.illustration.defaultAsset}` : null,
        _isMasterDemo: true,
      };
    }).filter((c) => getV1Manifest(c.template));
  }

  function renderAnyCardToCanvas(targetCtx, card, x, y, w, h, extraOpts = {}) {
    if (card._isMasterDemo) {
      return renderV1Card(targetCtx, card, x, y, w, h, null, () => refreshActiveView());
    }
    const spec = store.resolveEffectiveCardSpec(card, getV1Registry());
    if (!spec) return { rendered: false, overflow: false };
    return renderResolvedCardSpec(targetCtx, spec, x, y, w, h, {
      onAssetLoaded: () => refreshActiveView(),
      resolveAssetUrl: resolveAssetUrlBound,
      ...extraOpts,
    });
  }

  function getCardDesignUnits(card) {
    if (card._isMasterDemo) {
      const m = getV1Manifest(card.template);
      return m?.designUnits || { width: 1440, height: 1080 };
    }
    const spec = store.resolveEffectiveCardSpec(card, getV1Registry());
    return spec?.designUnits || { width: 1440, height: 1080 };
  }

  // ==================== 1. DECK MANAGER VIEW ====================
  const dmGridEl = document.getElementById('deck-manager-grid');
  const dmSummaryEl = document.getElementById('dm-summary-badge');
  const dmGroupFilterEl = document.getElementById('dm-group-filter');
  const dmShowArchivedEl = document.getElementById('dm-show-archived');

  function renderDeckManager() {
    if (!dmGridEl) return;
    const includeArchived = Boolean(dmShowArchivedEl?.checked);
    const groupFilter = dmGroupFilterEl?.value || 'all';
    const allDecks = store.getDecks({ includeArchived });
    const allCards = store.getAllCards();

    if (dmSummaryEl) {
      dmSummaryEl.textContent = `${allDecks.length} Decks · ${allCards.length} Cards`;
    }

    const filteredDecks = groupFilter === 'all'
      ? allDecks
      : allDecks.filter((d) => (d.group || 'Custom Decks') === groupFilter);

    // Group decks in display order
    const groupOrder = ['Landscape Events', 'Remedies', 'Seasonal Weather', 'Lightning Surges', 'Custom Decks'];
    const grouped = new Map();
    filteredDecks.forEach((d) => {
      const g = d.group || 'Custom Decks';
      if (!grouped.has(g)) grouped.set(g, []);
      grouped.get(g).push(d);
    });

    const sortedGroups = Array.from(grouped.keys()).sort((a, b) => {
      const ia = groupOrder.indexOf(a);
      const ib = groupOrder.indexOf(b);
      if (ia >= 0 && ib >= 0) return ia - ib;
      if (ia >= 0) return -1;
      if (ib >= 0) return 1;
      return a.localeCompare(b);
    });

    dmGridEl.innerHTML = '';
    sortedGroups.forEach((groupName) => {
      const groupDecks = grouped.get(groupName);
      const groupCardTotal = groupDecks.reduce((acc, d) => acc + store.getCardsByDeck(d.id).length, 0);

      const section = document.createElement('div');
      section.className = 'deck-group-section';
      section.innerHTML = `<h3><span>${groupName}</span><span class="coord-badge">${groupDecks.length} Decks · ${groupCardTotal} Cards</span></h3>`;

      const grid = document.createElement('div');
      grid.className = 'deck-tiles-grid';

      groupDecks.forEach((deck) => {
        const dCards = store.getCardsByDeck(deck.id);
        const illusCount = dCards.filter((c) => Boolean(c.artDataUrl || c.artAssetId)).length;
        const pct = dCards.length > 0 ? Math.round((illusCount / dCards.length) * 100) : 0;
        const repCard = dCards.find((c) => c.artDataUrl || c.artAssetId) || dCards[0] || null;
        const master = store.getMasterTemplate(deck.masterTemplateId);
        const du = master?.designUnits || { width: 1440, height: 1080 };
        const isPortrait = du.height > du.width;

        const tile = document.createElement('div');
        tile.className = `deck-tile ${deck.archived ? 'archived' : ''}`;
        tile.dataset.deckId = deck.id;

        const prevWrap = document.createElement('div');
        prevWrap.className = 'deck-tile-preview';
        const cvs = document.createElement('canvas');
        cvs.width = isPortrait ? 240 : 320;
        cvs.height = Math.round(cvs.width * (du.height / du.width));
        prevWrap.appendChild(cvs);
        prevWrap.addEventListener('click', () => openDeckCollection(deck.id));

        if (repCard) {
          renderAnyCardToCanvas(cvs.getContext('2d'), repCard, 0, 0, cvs.width, cvs.height);
        } else {
          // Render empty template preview using temporary placeholder card
          const tempCard = { id: 'PREVIEW', deckId: deck.id, title: deck.name, displayNumber: '1', customFields: { RulesText: 'Empty deck preview' }, overrides: {} };
          renderAnyCardToCanvas(cvs.getContext('2d'), tempCard, 0, 0, cvs.width, cvs.height);
        }

        const titleRow = document.createElement('div');
        titleRow.className = 'deck-tile-title';
        titleRow.innerHTML = `<span>${deck.name}</span><span class="deck-tpl-pill">${master?.name || deck.masterTemplateId}</span>`;

        const statsRow = document.createElement('div');
        statsRow.className = 'deck-stats-row';
        statsRow.innerHTML = `<span><b>${dCards.length}</b> cards</span><span>${illusCount} / ${dCards.length} illustrated (${pct}%)</span>`;

        const prog = document.createElement('div');
        prog.className = 'deck-progress-bar';
        prog.innerHTML = `<div class="deck-progress-fill" style="width:${pct}%"></div>`;

        const actions = document.createElement('div');
        actions.className = 'btn-row';
        actions.innerHTML = `
          <button class="btn btn-gold btn-sm act-open">Open</button>
          <button class="btn btn-secondary btn-sm act-cfg">Configure</button>
          <button class="btn btn-secondary btn-sm act-dup" title="Duplicate Deck">Dup</button>
          <button class="btn btn-secondary btn-sm act-ren" title="Rename Deck">Rename</button>
          <button class="btn btn-secondary btn-sm act-exp" title="Export Deck Package">Export</button>
          <button class="btn btn-secondary btn-sm act-arc">${deck.archived ? 'Restore' : 'Archive'}</button>
        `;

        actions.querySelector('.act-open').addEventListener('click', () => openDeckCollection(deck.id));
        actions.querySelector('.act-cfg').addEventListener('click', () => openDeckConfigurator(deck.id));
        actions.querySelector('.act-dup').addEventListener('click', () => {
          store.duplicateDeck(deck.id, { includeCards: false });
          renderDeckManager();
        });
        actions.querySelector('.act-ren').addEventListener('click', () => {
          const nextName = prompt('Rename Deck:', deck.name);
          if (nextName && nextName.trim()) {
            store.updateDeck(deck.id, { name: nextName.trim() });
            renderDeckManager();
          }
        });
        actions.querySelector('.act-exp').addEventListener('click', () => downloadDeckPackage(deck.id));
        actions.querySelector('.act-arc').addEventListener('click', () => {
          store.updateDeck(deck.id, { archived: !deck.archived });
          renderDeckManager();
        });

        tile.appendChild(prevWrap);
        tile.appendChild(titleRow);
        tile.appendChild(statsRow);
        tile.appendChild(prog);
        tile.appendChild(actions);
        grid.appendChild(tile);
      });

      section.appendChild(grid);
      dmGridEl.appendChild(section);
    });
  }

  function downloadJson(obj, filename) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
  }

  function downloadDeckPackage(deckId) {
    const pkg = store.exportDeckPackage(deckId);
    const slug = (pkg.deck.name || deckId).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadJson(pkg, `${slug}.deck.json`);
  }

  dmGroupFilterEl?.addEventListener('change', renderDeckManager);
  dmShowArchivedEl?.addEventListener('change', renderDeckManager);

  document.getElementById('btn-dm-all-cards')?.addEventListener('click', () => {
    activeCollectionMode = 'all';
    showView('deck-collection');
  });
  document.getElementById('btn-dm-masters')?.addEventListener('click', () => {
    activeCollectionMode = 'masters';
    showView('deck-collection');
  });
  document.getElementById('btn-dm-symbols')?.addEventListener('click', () => {
    showView('symbols');
  });
  document.getElementById('btn-dm-new-deck')?.addEventListener('click', () => {
    const name = prompt('New Deck Name:', 'Custom Expansion Deck');
    if (!name) return;
    const deck = store.createDeck({ name: name.trim(), group: 'Custom Decks', masterTemplateId: 'opportunity-green-deco-v1' });
    openDeckConfigurator(deck.id);
  });
  document.getElementById('btn-dm-new-template')?.addEventListener('click', () => {
    const name = prompt('Blank Master Template Name:', 'Custom Portrait Template');
    if (!name) return;
    const dims = prompt('Dimensions width x height (in design units):', '1024x1536') || '1440x1080';
    const [w, h] = dims.toLowerCase().split('x').map((n) => parseInt(n.trim(), 10));
    const tpl = store.createBlankMasterTemplate({ name: name.trim(), width: w || 1440, height: h || 1080 });
    const deck = store.createDeck({ name: `${name.trim()} Deck`, group: 'Custom Decks', masterTemplateId: tpl.templateId });
    openDeckConfigurator(deck.id);
  });

  document.getElementById('input-dm-import-deck')?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (parsed.packageType === 'retrofit-deck-package') {
          let mode = 'duplicate';
          if (store.getDeckById(parsed.deck?.id)) {
            const ans = prompt(
              `Deck "${parsed.deck.name}" (${parsed.deck.id}) already exists.\nType "overwrite", "duplicate", or "keep":`,
              'duplicate'
            );
            if (ans === 'overwrite') mode = 'overwrite';
            else if (ans === 'keep') mode = 'keep-existing';
          }
          const imp = store.importDeckPackage(parsed, { conflictMode: mode });
          openDeckCollection(imp.id);
        } else {
          alert('Unrecognized deck package JSON.');
        }
      } catch (err) {
        alert(`Deck import failed: ${err.message}`);
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  });

  // ==================== 2. DECK COLLECTION EXPLORER VIEW ====================
  const expGridEl = document.getElementById('explorer-grid');
  const expTitleEl = document.getElementById('exp-deck-title');
  const expCountEl = document.getElementById('exp-count');
  const expSearchEl = document.getElementById('exp-search');
  const expFilterTplEl = document.getElementById('exp-filter-tpl');
  const expFilterArtEl = document.getElementById('exp-filter-art');
  const expSortEl = document.getElementById('exp-sort');
  const expThumbSizeEl = document.getElementById('exp-thumb-size');
  const btnColCfgDeck = document.getElementById('btn-col-configure-deck');
  const btnColExportDeck = document.getElementById('btn-col-export-deck');

  function openDeckCollection(deckId) {
    activeDeckId = deckId;
    activeCollectionMode = 'deck';
    explorerScrollTop = 0;
    showView('deck-collection');
  }

  function getExplorerSourcePool() {
    if (activeCollectionMode === 'masters') return getMasterExamples();
    if (activeCollectionMode === 'all') return store.getAllCards();
    return store.getCardsByDeck(activeDeckId);
  }

  function getFilteredCollection() {
    const pool = getExplorerSourcePool();
    if (activeCollectionMode === 'masters') return pool;

    const q = (expSearchEl?.value || '').toLowerCase().trim();
    const tplFilter = expFilterTplEl?.value || 'all';
    const artFilter = expFilterArtEl?.value || 'all';
    const sortBy = expSortEl?.value || 'id';

    const list = pool.filter((c) => {
      const spec = store.resolveEffectiveCardSpec(c, getV1Registry());
      const fam = spec?.master?.family || 'custom';
      if (tplFilter !== 'all' && fam !== tplFilter) return false;
      const hasArt = Boolean(c.artDataUrl || c.artAssetId);
      if (artFilter === 'illustrated' && !hasArt) return false;
      if (artFilter === 'pending' && hasArt) return false;
      if (q) {
        const disp = resolveCardDisplayContent(c);
        const hay = `${c.id} ${c.title} ${disp.cost} ${disp.effect} ${JSON.stringify(c.sourceData || {})}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'title') {
      list.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    }
    return list;
  }

  const thumbObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const cvs = entry.target;
      thumbObserver.unobserve(cvs);
      const pool = getExplorerSourcePool();
      const card = pool.find((c) => c.id === cvs.dataset.cardId);
      if (!card) return;
      renderAnyCardToCanvas(cvs.getContext('2d'), card, 0, 0, cvs.width, cvs.height);
    });
  }, { root: expGridEl, rootMargin: '240px' });

  function renderExplorer() {
    if (!expGridEl) return;
    const pool = getExplorerSourcePool();
    const filtered = getFilteredCollection();

    if (activeCollectionMode === 'masters') {
      expTitleEl.textContent = '5 Artistic Master Examples (Test Fixtures)';
      btnColCfgDeck.style.display = 'none';
      btnColExportDeck.style.display = 'none';
    } else if (activeCollectionMode === 'all') {
      expTitleEl.textContent = 'All Game Cards';
      btnColCfgDeck.style.display = 'none';
      btnColExportDeck.style.display = 'none';
    } else {
      const deck = store.getDeckById(activeDeckId);
      expTitleEl.textContent = deck ? deck.name : 'Deck';
      btnColCfgDeck.style.display = 'inline-flex';
      btnColExportDeck.style.display = 'inline-flex';
    }

    if (expCountEl) expCountEl.textContent = `${filtered.length} / ${pool.length} Cards`;
    expGridEl.innerHTML = '';

    filtered.forEach((c) => {
      const wrap = document.createElement('div');
      wrap.className = 'explorer-card';
      const du = getCardDesignUnits(c);
      const isPortrait = du.height > du.width;
      const cvs = document.createElement('canvas');
      cvs.width = isPortrait ? 280 : 400;
      cvs.height = Math.round(cvs.width * (du.height / du.width));
      cvs.dataset.cardId = c.id;

      const hasArt = Boolean(c.artDataUrl || c.artAssetId);
      const meta = document.createElement('div');
      meta.className = 'explorer-card-meta';
      meta.innerHTML = `
        <b>${c.id}</b>
        <span title="${c.title}">${c.title}</span>
        <small class="art-status-pill ${hasArt ? 'ok' : 'pending'}">${hasArt ? 'Art' : 'Pending'}</small>
      `;
      wrap.appendChild(cvs);
      wrap.appendChild(meta);
      wrap.addEventListener('click', () => {
        if (c._isMasterDemo) return;
        openCardInEditor(c.id);
      });
      expGridEl.appendChild(wrap);
      thumbObserver.observe(cvs);
    });
  }

  [expSearchEl, expFilterTplEl, expFilterArtEl, expSortEl].forEach((el) => {
    el?.addEventListener('input', renderExplorer);
    el?.addEventListener('change', renderExplorer);
  });
  expThumbSizeEl?.addEventListener('input', () => {
    if (expGridEl) expGridEl.style.setProperty('--thumb-w', `${expThumbSizeEl.value}px`);
  });

  document.getElementById('btn-col-back-dm')?.addEventListener('click', () => showView('deck-manager'));
  btnColCfgDeck?.addEventListener('click', () => openDeckConfigurator(activeDeckId));
  btnColExportDeck?.addEventListener('click', () => downloadDeckPackage(activeDeckId));

  document.getElementById('btn-new-card')?.addEventListener('click', () => {
    const targetDeckId = activeCollectionMode === 'deck' ? activeDeckId : store.getDecks()[0]?.id;
    const card = store.createCardInDeck(targetDeckId, { title: 'NEW RETROFIT CARD' });
    openCardInEditor(card.id);
  });

  // ==================== 3. DECK CONFIGURATION & VISUAL REGION EDITOR ====================
  const cfgNameEl = document.getElementById('cfg-deck-name');
  const cfgGroupEl = document.getElementById('cfg-deck-group');
  const cfgMasterTplEl = document.getElementById('cfg-master-template');
  const cfgCardThemeEl = document.getElementById('cfg-card-theme');
  const cfgSampleCardEl = document.getElementById('cfg-sample-card');
  const cfgShowHandlesEl = document.getElementById('cfg-show-handles');
  const cfgRegCoordEl = document.getElementById('cfg-region-coord');
  const cfgOverflowBadgeEl = document.getElementById('cfg-overflow-badge');

  // Aperture & Pre-prompt
  const cfgApX = document.getElementById('cfg-ap-x');
  const cfgApY = document.getElementById('cfg-ap-y');
  const cfgApW = document.getElementById('cfg-ap-w');
  const cfgApH = document.getElementById('cfg-ap-h');
  const cfgApFit = document.getElementById('cfg-ap-fit');
  const cfgBgColor = document.getElementById('cfg-bg-color');
  const cfgPrePrompt = document.getElementById('cfg-preprompt');

  // Layers controls
  const cfgLayerSelectEl = document.getElementById('cfg-layer-select');
  const cfgLayerEnabledEl = document.getElementById('cfg-layer-enabled');
  const cfgLayerAssetEl = document.getElementById('cfg-layer-asset');
  const cfgLayerX = document.getElementById('cfg-layer-x');
  const cfgLayerY = document.getElementById('cfg-layer-y');
  const cfgLayerW = document.getElementById('cfg-layer-w');
  const cfgLayerH = document.getElementById('cfg-layer-h');
  const cfgLayerFit = document.getElementById('cfg-layer-fit');
  const cfgLayerRot = document.getElementById('cfg-layer-rot');
  const cfgLayerMx = document.getElementById('cfg-layer-mx');
  const cfgLayerMy = document.getElementById('cfg-layer-my');
  const cfgSlotBox = document.getElementById('cfg-slot-box');
  const cfgSlotSelect = document.getElementById('cfg-slot-select');
  const cfgSlotOpt = document.getElementById('cfg-slot-option');

  // Regions & Deck Typography controls
  const cfgRegSelectEl = document.getElementById('cfg-region-select');
  const cfgRegInheritBadge = document.getElementById('cfg-reg-inherit-badge');
  const cfgRegEnabled = document.getElementById('cfg-reg-enabled');
  const cfgRegPills = document.getElementById('cfg-reg-pills');
  const cfgRegUpper = document.getElementById('cfg-reg-upper');
  const cfgRegBindingPreset = document.getElementById('cfg-reg-binding-preset');
  const cfgRegBinding = document.getElementById('cfg-reg-binding');
  const cfgRegX = document.getElementById('cfg-reg-x');
  const cfgRegY = document.getElementById('cfg-reg-y');
  const cfgRegW = document.getElementById('cfg-reg-w');
  const cfgRegH = document.getElementById('cfg-reg-h');
  const cfgRegFitMode = document.getElementById('cfg-reg-fitmode');
  const cfgRegMinSize = document.getElementById('cfg-reg-minsize');
  const cfgRegPad = document.getElementById('cfg-reg-pad');
  const cfgRegParaSp = document.getElementById('cfg-reg-parasp');

  const cfgTypoFont = document.getElementById('cfg-typo-font');
  const cfgTypoSize = document.getElementById('cfg-typo-size');
  const cfgTypoBold = document.getElementById('cfg-typo-bold');
  const cfgTypoItalic = document.getElementById('cfg-typo-italic');
  const cfgTypoUnderline = document.getElementById('cfg-typo-underline');
  const cfgTypoColor = document.getElementById('cfg-typo-color');
  const cfgTypoAlign = document.getElementById('cfg-typo-align');
  const cfgTypoVAlign = document.getElementById('cfg-typo-valign');
  const cfgTypoLh = document.getElementById('cfg-typo-lh');
  const cfgTypoLs = document.getElementById('cfg-typo-ls');

  FONT_REGISTRY.forEach((f) => {
    const o1 = document.createElement('option');
    o1.value = f.id;
    o1.textContent = f.label;
    cfgTypoFont?.appendChild(o1);
  });

  // Switch Deck Config subtabs
  document.querySelectorAll('#cfg-subtabs .tool-cat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#cfg-subtabs .tool-cat-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.dataset.cfgtab;
      document.getElementById('cfg-panel-general').style.display = tab === 'general' ? 'block' : 'none';
      document.getElementById('cfg-panel-layers').style.display = tab === 'layers' ? 'block' : 'none';
      document.getElementById('cfg-panel-regions').style.display = tab === 'regions' ? 'block' : 'none';
    });
  });

  function getCfgPreviewCard() {
    const dCards = store.getCardsByDeck(cfgDeckId);
    let card = dCards.find((c) => c.id === cfgSampleCardId) || dCards[0];
    if (!card) {
      card = {
        id: 'SAMPLE-PREVIEW',
        deckId: cfgDeckId,
        displayNumber: '1',
        title: 'DECK DESIGN PREVIEW',
        sourceTable: 'custom',
        customFields: {
          Subtitle: 'SAMPLE SUBTITLE',
          CostText: 'Cost: £500 | 1 AP',
          RulesText: 'Sample gameplay description with [Draught-Seal] and E -1.',
        },
        overrides: {},
      };
    }
    return card;
  }

  function openDeckConfigurator(deckId) {
    cfgDeckId = deckId;
    activeDeckId = deckId;
    const dCards = store.getCardsByDeck(deckId);
    const illusCard = dCards.find((c) => c.artDataUrl || c.artAssetId);
    cfgSampleCardId = illusCard ? illusCard.id : (dCards[0]?.id || null);
    syncDeckConfigUI();
    showView('deck-config');
  }

  function syncDeckConfigUI() {
    const deck = store.getDeckById(cfgDeckId);
    if (!deck) return;

    cfgNameEl.value = deck.name || '';
    cfgGroupEl.value = deck.group || '';

    // Populate master templates
    cfgMasterTplEl.innerHTML = '';
    store.getAllMasterTemplates().forEach((t) => {
      const opt = document.createElement('option');
      opt.value = t.templateId;
      opt.textContent = `${t.name || t.templateId} (${t.designUnits.width}×${t.designUnits.height})${t.isFactory ? '' : ' [Custom]'}`;
      cfgMasterTplEl.appendChild(opt);
    });
    cfgMasterTplEl.value = deck.masterTemplateId;

    // Populate card visual themes
    if (cfgCardThemeEl) {
      cfgCardThemeEl.innerHTML = '';
      themeRegistry.getThemes({ componentType: 'card' }).forEach((th) => {
        const opt = document.createElement('option');
        opt.value = th.themeId;
        opt.textContent = `${th.name}${th.provisional ? ' (Provisional)' : ''}`;
        cfgCardThemeEl.appendChild(opt);
      });
      cfgCardThemeEl.value = deck.themeId || 'theme.card.studio-deco';
    }

    // Sample card selector
    const dCards = store.getCardsByDeck(cfgDeckId);
    cfgSampleCardEl.innerHTML = '';
    if (dCards.length === 0) {
      cfgSampleCardEl.innerHTML = '<option value="">(Synthetic Sample Card)</option>';
    } else {
      dCards.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = `${c.id}: ${c.title}`;
        cfgSampleCardEl.appendChild(opt);
      });
      if (cfgSampleCardId) cfgSampleCardEl.value = cfgSampleCardId;
    }

    const spec = store.resolveEffectiveCardSpec(getCfgPreviewCard(), getV1Registry());
    if (!spec) return;

    // Aperture & Pre-prompt
    cfgApX.value = spec.aperture.x;
    cfgApY.value = spec.aperture.y;
    cfgApW.value = spec.aperture.width;
    cfgApH.value = spec.aperture.height;
    cfgApFit.value = spec.aperture.fit || 'cover';
    cfgBgColor.value = spec.palette?.background || spec.palette?.navy || '#091c2a';
    cfgPrePrompt.value = deck.designPreset?.prePromptOverride ?? spec.master.illustration?.generation?.prePrompt ?? '';

    syncCfgLayersUI(spec);
    syncCfgSlotsUI(spec);
    syncCfgRegionsUI(spec);
  }

  function syncCfgLayersUI(spec) {
    const drawableLayers = spec.layers.filter((l) => l.kind !== 'editableText');
    cfgLayerSelectEl.innerHTML = '';
    drawableLayers.forEach((l) => {
      const opt = document.createElement('option');
      opt.value = l.id;
      opt.textContent = `${l.enabled === false ? '[Off] ' : ''}${l.label || l.id} (${l.inheritance})`;
      cfgLayerSelectEl.appendChild(opt);
    });
    if (!cfgSelectedLayerId || !drawableLayers.some((l) => l.id === cfgSelectedLayerId)) {
      cfgSelectedLayerId = drawableLayers[0]?.id || null;
    }
    if (cfgSelectedLayerId) cfgLayerSelectEl.value = cfgSelectedLayerId;
    syncSelectedLayerFields(spec);
  }

  function syncSelectedLayerFields(spec) {
    const layer = spec?.layers?.find((l) => l.id === cfgSelectedLayerId);
    if (!layer) return;
    cfgLayerEnabledEl.checked = layer.enabled !== false;
    const r = layer.placementRect || { x: 0, y: 0, width: spec.designUnits.width, height: spec.designUnits.height };
    cfgLayerX.value = Math.round(r.x);
    cfgLayerY.value = Math.round(r.y);
    cfgLayerW.value = Math.round(r.width);
    cfgLayerH.value = Math.round(r.height);
    cfgLayerFit.value = layer.fit || 'template';
    cfgLayerRot.value = layer.rotation || 0;
    cfgLayerMx.checked = Boolean(layer.mirrorX);
    cfgLayerMy.checked = Boolean(layer.mirrorY);

    // Populate asset replacement options (custom assets + v1 registry)
    const reg = getV1Registry();
    cfgLayerAssetEl.innerHTML = '<option value="">-- Inherited / Current Layer Asset --</option>';
    const customList = store.getAllCustomAssets();
    if (customList.length > 0) {
      const cGrp = document.createElement('optgroup');
      cGrp.label = 'Imported Custom Assets';
      customList.forEach((ca) => {
        const opt = document.createElement('option');
        opt.value = ca.id;
        opt.textContent = `${ca.label} (${ca.format.toUpperCase()})`;
        cGrp.appendChild(opt);
      });
      cfgLayerAssetEl.appendChild(cGrp);
    }
    if (reg?.assets) {
      const rGrp = document.createElement('optgroup');
      rGrp.label = 'Shared v1 Artwork Registry';
      reg.assets.slice(0, 120).forEach((ra) => {
        const opt = document.createElement('option');
        opt.value = ra.id;
        opt.textContent = `${ra.id} (${ra.role})`;
        rGrp.appendChild(opt);
      });
      cfgLayerAssetEl.appendChild(rGrp);
    }
    const dOv = spec.deck?.designPreset?.layerOverrides?.[layer.id];
    cfgLayerAssetEl.value = dOv?.assetId || (layer.source === 'deck' ? layer.assetId : '') || '';
  }

  function syncCfgSlotsUI(spec) {
    const slots = spec.master.sharedAssetSlots || [];
    if (slots.length === 0) {
      cfgSlotBox.style.display = 'none';
      return;
    }
    cfgSlotBox.style.display = 'block';
    cfgSlotSelect.innerHTML = '';
    slots.forEach((s) => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.id;
      cfgSlotSelect.appendChild(opt);
    });
    populateCfgSlotOptions(spec);
  }

  function populateCfgSlotOptions(spec) {
    const slot = (spec.master.sharedAssetSlots || []).find((s) => s.id === cfgSlotSelect.value);
    if (!slot) return;
    const reg = getV1Registry();
    cfgSlotOpt.innerHTML = '<option value="original-layers">Original Template Layer</option>';
    (slot.options || []).forEach((optId) => {
      const asset = reg?.assets?.find((a) => a.id === optId);
      const opt = document.createElement('option');
      opt.value = optId;
      opt.textContent = asset ? (asset.label || asset.id) : optId;
      cfgSlotOpt.appendChild(opt);
    });
    cfgSlotOpt.value = spec.deck?.designPreset?.slotReplacements?.[slot.id] || 'original-layers';
  }

  function syncCfgRegionsUI(spec) {
    const regionEntries = Object.entries(spec.regions || {});
    cfgRegSelectEl.innerHTML = '';
    regionEntries.forEach(([rKey, reg]) => {
      const opt = document.createElement('option');
      opt.value = rKey;
      opt.textContent = `${reg.label || rKey} [${reg.inheritance}]`;
      cfgRegSelectEl.appendChild(opt);
    });
    if (!cfgSelectedRegionId || !spec.regions[cfgSelectedRegionId]) {
      cfgSelectedRegionId = regionEntries[0]?.[0] || 'title';
    }
    if (cfgSelectedRegionId) cfgRegSelectEl.value = cfgSelectedRegionId;

    // Populate field binding preset dropdown for the deck's schema
    const schema = getSchemaForCard(spec.card, spec.deck);
    cfgRegBindingPreset.innerHTML = `
      <option value="auto">Auto (Standard Region Role)</option>
      <option value="field:Title">Field: Card Title</option>
      <option value="field:DisplayNumber">Field: Display Number</option>
    `;
    schema.forEach((f) => {
      const opt = document.createElement('option');
      opt.value = `field:${f.key}`;
      opt.textContent = `Field: ${f.label} (${f.key})`;
      cfgRegBindingPreset.appendChild(opt);
    });
    const customOpt = document.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom Template / Static Expression...';
    cfgRegBindingPreset.appendChild(customOpt);

    syncSelectedRegionFields(spec);
  }

  function syncSelectedRegionFields(spec) {
    const reg = spec?.regions?.[cfgSelectedRegionId];
    if (!reg) return;
    cfgRegInheritBadge.textContent = reg.inheritance === 'deck' ? '(Deck Preset)' : '(Template Default)';
    cfgRegEnabled.checked = reg.enabled !== false;
    cfgRegBinding.value = reg.binding || 'auto';
    if (Array.from(cfgRegBindingPreset.options).some((o) => o.value === cfgRegBinding.value)) {
      cfgRegBindingPreset.value = cfgRegBinding.value;
    } else {
      cfgRegBindingPreset.value = '__custom__';
    }
    cfgRegX.value = Math.round(reg.x);
    cfgRegY.value = Math.round(reg.y);
    cfgRegW.value = Math.round(reg.width);
    cfgRegH.value = Math.round(reg.height);
    cfgRegPad.value = reg.padding || 0;
    cfgRegParaSp.value = reg.paragraphSpacing || 0;

    const baseStyle = normalizeManifestStyle(reg.baseDef, cfgSelectedRegionId, spec.master.family);
    const effStyle = { ...baseStyle, ...(reg.deckStyle || {}) };
    if (cfgRegPills) cfgRegPills.checked = effStyle.inlinePills !== false;
    if (cfgRegUpper) cfgRegUpper.checked = effStyle.textTransform === 'uppercase';
    cfgRegFitMode.value = effStyle.fitMode || 'multiline-autofit';
    cfgRegMinSize.value = effStyle.minSize || 20;
    cfgTypoFont.value = effStyle.font;
    cfgTypoSize.value = effStyle.size;
    cfgTypoColor.value = effStyle.color;
    cfgTypoAlign.value = effStyle.align || 'center';
    cfgTypoVAlign.value = effStyle.vAlign || 'top';
    cfgTypoLh.value = effStyle.lineHeight || 1.15;
    cfgTypoLs.value = effStyle.letterSpacing || 0;
    cfgTypoBold.style.opacity = String(effStyle.weight) === '700' ? '1' : '0.5';
    cfgTypoItalic.style.opacity = effStyle.italic ? '1' : '0.5';
    cfgTypoUnderline.style.opacity = effStyle.underline ? '1' : '0.5';

    if (cfgRegCoordEl) {
      cfgRegCoordEl.textContent = `${cfgSelectedRegionId}: (${Math.round(reg.x)}, ${Math.round(reg.y)}) ${Math.round(reg.width)}×${Math.round(reg.height)}`;
    }
  }

  function renderDeckConfigCanvas() {
    const sampleCard = getCfgPreviewCard();
    const spec = store.resolveEffectiveCardSpec(sampleCard, getV1Registry());
    if (!spec) return;
    const { width: dw, height: dh } = spec.designUnits;
    const isPortrait = dh > dw;
    cfgCanvas.width = isPortrait ? 520 : 760;
    cfgCanvas.height = Math.round(cfgCanvas.width * (dh / dw));

    const res = renderResolvedCardSpec(cfgCtx, spec, 0, 0, cfgCanvas.width, cfgCanvas.height, {
      onAssetLoaded: () => renderDeckConfigCanvas(),
      resolveAssetUrl: resolveAssetUrlBound,
      showRegionHandles: Boolean(cfgShowHandlesEl?.checked),
      selectedRegionId: cfgSelectedRegionId,
    });

    if (cfgOverflowBadgeEl) {
      cfgOverflowBadgeEl.style.display = res.overflow ? 'inline-block' : 'none';
      if (res.overflow) cfgOverflowBadgeEl.textContent = `⚠ Overflow (${res.overflowRegions.join(', ')})`;
    }
  }

  // Deck General & Template handlers
  cfgNameEl?.addEventListener('input', () => {
    store.updateDeck(cfgDeckId, { name: cfgNameEl.value });
  });
  cfgGroupEl?.addEventListener('input', () => {
    store.updateDeck(cfgDeckId, { group: cfgGroupEl.value || 'Custom Decks' });
  });
  cfgMasterTplEl?.addEventListener('change', () => {
    store.updateDeck(cfgDeckId, { masterTemplateId: cfgMasterTplEl.value });
    syncDeckConfigUI();
    renderDeckConfigCanvas();
  });
  cfgCardThemeEl?.addEventListener('change', () => {
    store.updateDeck(cfgDeckId, { themeId: cfgCardThemeEl.value });
    syncDeckConfigUI();
    renderDeckConfigCanvas();
  });
  cfgSampleCardEl?.addEventListener('change', () => {
    cfgSampleCardId = cfgSampleCardEl.value;
    renderDeckConfigCanvas();
  });
  cfgShowHandlesEl?.addEventListener('change', renderDeckConfigCanvas);

  document.getElementById('btn-cfg-dup-template')?.addEventListener('click', () => {
    const deck = store.getDeckById(cfgDeckId);
    if (!deck) return;
    const name = prompt('Name for Duplicated Custom Master Template:', `${deck.name} Master`);
    if (!name) return;
    const cloned = store.duplicateMasterTemplate(deck.masterTemplateId, name.trim());
    store.updateDeck(cfgDeckId, { masterTemplateId: cloned.templateId });
    syncDeckConfigUI();
    renderDeckConfigCanvas();
  });

  document.getElementById('btn-cfg-blank-template')?.addEventListener('click', () => {
    const name = prompt('Name for Blank Master Template:', 'Blank Landscape 1440x1080');
    if (!name) return;
    const tpl = store.createBlankMasterTemplate({ name: name.trim(), width: 1440, height: 1080 });
    store.updateDeck(cfgDeckId, { masterTemplateId: tpl.templateId });
    syncDeckConfigUI();
    renderDeckConfigCanvas();
  });

  [cfgApX, cfgApY, cfgApW, cfgApH, cfgApFit].forEach((el) => {
    el?.addEventListener('input', () => {
      store.mutateDeckPreset(cfgDeckId, (p) => {
        p.apertureOverride = {
          x: Number(cfgApX.value) || 0,
          y: Number(cfgApY.value) || 0,
          width: Math.max(20, Number(cfgApW.value) || 200),
          height: Math.max(20, Number(cfgApH.value) || 200),
          fit: cfgApFit.value,
        };
      });
      renderDeckConfigCanvas();
    });
  });

  cfgBgColor?.addEventListener('input', () => {
    store.mutateDeckPreset(cfgDeckId, (p) => {
      p.paletteOverrides = { ...(p.paletteOverrides || {}), background: cfgBgColor.value, navy: cfgBgColor.value };
    });
    renderDeckConfigCanvas();
  });

  document.getElementById('btn-cfg-reset-aperture')?.addEventListener('click', () => {
    store.mutateDeckPreset(cfgDeckId, (p) => {
      p.apertureOverride = null;
      p.paletteOverrides = {};
    });
    syncDeckConfigUI();
    renderDeckConfigCanvas();
  });

  cfgPrePrompt?.addEventListener('input', () => {
    store.mutateDeckPreset(cfgDeckId, (p) => {
      p.prePromptOverride = cfgPrePrompt.value;
    });
  });
  document.getElementById('btn-cfg-copy-preprompt')?.addEventListener('click', () => {
    const spec = store.resolveEffectiveCardSpec(getCfgPreviewCard(), getV1Registry());
    if (spec?.prePrompt && navigator.clipboard) navigator.clipboard.writeText(spec.prePrompt);
  });
  document.getElementById('btn-cfg-reset-preprompt')?.addEventListener('click', () => {
    store.mutateDeckPreset(cfgDeckId, (p) => {
      p.prePromptOverride = null;
    });
    syncDeckConfigUI();
  });

  document.getElementById('btn-cfg-export-preset')?.addEventListener('click', () => {
    const pkg = store.exportDesignPreset(cfgDeckId);
    const slug = (pkg.name || cfgDeckId).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadJson(pkg, `${slug}.preset.json`);
  });
  document.getElementById('input-cfg-import-preset')?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        store.applyDesignPresetToDeck(cfgDeckId, parsed);
        syncDeckConfigUI();
        renderDeckConfigCanvas();
      } catch (err) {
        alert(`Preset import failed: ${err.message}`);
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  });

  // Deck Layer handlers
  cfgLayerSelectEl?.addEventListener('change', () => {
    cfgSelectedLayerId = cfgLayerSelectEl.value;
    const spec = store.resolveEffectiveCardSpec(getCfgPreviewCard(), getV1Registry());
    syncSelectedLayerFields(spec);
  });

  function updateSelectedDeckLayer(patch) {
    if (!cfgSelectedLayerId) return;
    store.mutateDeckPreset(cfgDeckId, (p) => {
      const addedIdx = (p.addedLayers || []).findIndex((l) => l.id === cfgSelectedLayerId);
      if (addedIdx >= 0) {
        const target = p.addedLayers[addedIdx];
        if (patch.x !== undefined || patch.y !== undefined || patch.width !== undefined || patch.height !== undefined) {
          target.placementRect = {
            ...target.placementRect,
            ...(patch.x !== undefined ? { x: patch.x } : {}),
            ...(patch.y !== undefined ? { y: patch.y } : {}),
            ...(patch.width !== undefined ? { width: patch.width } : {}),
            ...(patch.height !== undefined ? { height: patch.height } : {}),
          };
        }
        Object.assign(target, patch);
      } else {
        p.layerOverrides[cfgSelectedLayerId] = {
          ...(p.layerOverrides[cfgSelectedLayerId] || {}),
          ...patch,
        };
      }
    });
    const spec = store.resolveEffectiveCardSpec(getCfgPreviewCard(), getV1Registry());
    syncCfgLayersUI(spec);
    renderDeckConfigCanvas();
  }

  cfgLayerEnabledEl?.addEventListener('change', () => updateSelectedDeckLayer({ enabled: cfgLayerEnabledEl.checked }));
  cfgLayerAssetEl?.addEventListener('change', () => {
    updateSelectedDeckLayer({ assetId: cfgLayerAssetEl.value || null, customSrc: null });
  });
  [cfgLayerX, cfgLayerY, cfgLayerW, cfgLayerH, cfgLayerFit, cfgLayerRot, cfgLayerMx, cfgLayerMy].forEach((el) => {
    el?.addEventListener('input', () => {
      updateSelectedDeckLayer({
        x: Number(cfgLayerX.value) || 0,
        y: Number(cfgLayerY.value) || 0,
        width: Math.max(10, Number(cfgLayerW.value) || 100),
        height: Math.max(10, Number(cfgLayerH.value) || 100),
        fit: cfgLayerFit.value,
        rotation: Number(cfgLayerRot.value) || 0,
        mirrorX: cfgLayerMx.checked,
        mirrorY: cfgLayerMy.checked,
      });
    });
  });

  document.getElementById('input-cfg-add-layer')?.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const asset = await store.registerCustomAssetFromFile(file);
      loadCachedImage(asset.dataUrl, () => renderDeckConfigCanvas());
      const spec = store.resolveEffectiveCardSpec(getCfgPreviewCard(), getV1Registry());
      const newLayerId = `custom-layer-${Date.now().toString(36).slice(-4)}`;
      store.mutateDeckPreset(cfgDeckId, (p) => {
        p.addedLayers.push({
          id: newLayerId,
          label: file.name,
          kind: 'customLayer',
          assetId: asset.id,
          placementRect: { x: 0, y: 0, width: spec.designUnits.width, height: spec.designUnits.height },
          fit: 'template',
          rotation: 0,
          mirrorX: false,
          mirrorY: false,
          enabled: true,
        });
      });
      cfgSelectedLayerId = newLayerId;
      syncDeckConfigUI();
      renderDeckConfigCanvas();
    } catch (err) {
      alert(err.message);
    }
    e.target.value = '';
  });

  document.getElementById('input-cfg-replace-layer')?.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file || !cfgSelectedLayerId) return;
    try {
      const asset = await store.registerCustomAssetFromFile(file);
      loadCachedImage(asset.dataUrl, () => renderDeckConfigCanvas());
      updateSelectedDeckLayer({ assetId: asset.id, customSrc: null });
    } catch (err) {
      alert(err.message);
    }
    e.target.value = '';
  });

  document.getElementById('btn-cfg-layer-reset')?.addEventListener('click', () => {
    if (!cfgSelectedLayerId) return;
    store.mutateDeckPreset(cfgDeckId, (p) => {
      delete p.layerOverrides[cfgSelectedLayerId];
      p.addedLayers = (p.addedLayers || []).filter((l) => l.id !== cfgSelectedLayerId);
    });
    syncDeckConfigUI();
    renderDeckConfigCanvas();
  });

  function moveCfgLayer(dir) {
    const spec = store.resolveEffectiveCardSpec(getCfgPreviewCard(), getV1Registry());
    if (!spec || !cfgSelectedLayerId) return;
    const ids = spec.layers.map((l) => l.id);
    const idx = ids.indexOf(cfgSelectedLayerId);
    const swapIdx = idx + dir;
    if (idx < 0 || swapIdx < 0 || swapIdx >= ids.length) return;
    [ids[idx], ids[swapIdx]] = [ids[swapIdx], ids[idx]];
    store.mutateDeckPreset(cfgDeckId, (p) => {
      p.layerOrder = ids;
    });
    syncDeckConfigUI();
    renderDeckConfigCanvas();
  }
  document.getElementById('btn-cfg-layer-up')?.addEventListener('click', () => moveCfgLayer(-1));
  document.getElementById('btn-cfg-layer-down')?.addEventListener('click', () => moveCfgLayer(1));

  cfgSlotSelect?.addEventListener('change', () => {
    const spec = store.resolveEffectiveCardSpec(getCfgPreviewCard(), getV1Registry());
    populateCfgSlotOptions(spec);
  });
  cfgSlotOpt?.addEventListener('change', () => {
    store.mutateDeckPreset(cfgDeckId, (p) => {
      p.slotReplacements[cfgSlotSelect.value] = cfgSlotOpt.value;
    });
    renderDeckConfigCanvas();
  });

  // Deck Regions & Typography handlers
  cfgRegSelectEl?.addEventListener('change', () => {
    cfgSelectedRegionId = cfgRegSelectEl.value;
    const spec = store.resolveEffectiveCardSpec(getCfgPreviewCard(), getV1Registry());
    syncSelectedRegionFields(spec);
    renderDeckConfigCanvas();
  });

  function updateSelectedDeckRegion(patch, stylePatch = null) {
    if (!cfgSelectedRegionId) return;
    store.mutateDeckPreset(cfgDeckId, (p) => {
      const prev = p.regionOverrides[cfgSelectedRegionId] || {};
      const nextStyle = stylePatch ? { ...(prev.style || {}), ...stylePatch } : prev.style;
      p.regionOverrides[cfgSelectedRegionId] = {
        ...prev,
        ...patch,
        ...(nextStyle ? { style: nextStyle } : {}),
      };
    });
    const spec = store.resolveEffectiveCardSpec(getCfgPreviewCard(), getV1Registry());
    syncSelectedRegionFields(spec);
    renderDeckConfigCanvas();
  }

  cfgRegEnabled?.addEventListener('change', () => updateSelectedDeckRegion({ enabled: cfgRegEnabled.checked }));
  cfgRegPills?.addEventListener('change', () => updateSelectedDeckRegion({}, { inlinePills: cfgRegPills.checked }));
  cfgRegUpper?.addEventListener('change', () => updateSelectedDeckRegion({}, { textTransform: cfgRegUpper.checked ? 'uppercase' : 'none' }));
  cfgRegBindingPreset?.addEventListener('change', () => {
    if (cfgRegBindingPreset.value !== '__custom__') {
      cfgRegBinding.value = cfgRegBindingPreset.value;
      updateSelectedDeckRegion({ binding: cfgRegBinding.value });
    }
  });
  cfgRegBinding?.addEventListener('input', () => updateSelectedDeckRegion({ binding: cfgRegBinding.value.trim() || 'auto' }));

  [cfgRegX, cfgRegY, cfgRegW, cfgRegH, cfgRegPad, cfgRegParaSp].forEach((el) => {
    el?.addEventListener('input', () => {
      updateSelectedDeckRegion({
        x: Number(cfgRegX.value) || 0,
        y: Number(cfgRegY.value) || 0,
        width: Math.max(24, Number(cfgRegW.value) || 100),
        height: Math.max(20, Number(cfgRegH.value) || 60),
        padding: Math.max(0, Number(cfgRegPad.value) || 0),
        paragraphSpacing: Math.max(0, Number(cfgRegParaSp.value) || 0),
      });
    });
  });

  cfgRegFitMode?.addEventListener('change', () => updateSelectedDeckRegion({}, { fitMode: cfgRegFitMode.value }));
  cfgRegMinSize?.addEventListener('input', () => updateSelectedDeckRegion({}, { minSize: Number(cfgRegMinSize.value) || 16 }));
  cfgTypoFont?.addEventListener('change', () => updateSelectedDeckRegion({}, { font: cfgTypoFont.value }));
  cfgTypoSize?.addEventListener('input', () => updateSelectedDeckRegion({}, { size: Number(cfgTypoSize.value) || 32 }));
  cfgTypoColor?.addEventListener('input', () => updateSelectedDeckRegion({}, { color: cfgTypoColor.value }));
  cfgTypoAlign?.addEventListener('change', () => updateSelectedDeckRegion({}, { align: cfgTypoAlign.value }));
  cfgTypoVAlign?.addEventListener('change', () => updateSelectedDeckRegion({}, { vAlign: cfgTypoVAlign.value }));
  cfgTypoLh?.addEventListener('input', () => updateSelectedDeckRegion({}, { lineHeight: parseFloat(cfgTypoLh.value) || 1.15 }));
  cfgTypoLs?.addEventListener('input', () => updateSelectedDeckRegion({}, { letterSpacing: parseFloat(cfgTypoLs.value) || 0 }));
  cfgTypoBold?.addEventListener('click', () => {
    const spec = store.resolveEffectiveCardSpec(getCfgPreviewCard(), getV1Registry());
    const reg = spec?.regions?.[cfgSelectedRegionId];
    const base = normalizeManifestStyle(reg?.baseDef, cfgSelectedRegionId, spec?.master?.family);
    const curW = String(reg?.deckStyle?.weight ?? base.weight);
    updateSelectedDeckRegion({}, { weight: curW === '700' ? '400' : '700' });
  });
  cfgTypoItalic?.addEventListener('click', () => {
    const spec = store.resolveEffectiveCardSpec(getCfgPreviewCard(), getV1Registry());
    const reg = spec?.regions?.[cfgSelectedRegionId];
    updateSelectedDeckRegion({}, { italic: !reg?.deckStyle?.italic });
  });
  cfgTypoUnderline?.addEventListener('click', () => {
    const spec = store.resolveEffectiveCardSpec(getCfgPreviewCard(), getV1Registry());
    const reg = spec?.regions?.[cfgSelectedRegionId];
    updateSelectedDeckRegion({}, { underline: !reg?.deckStyle?.underline });
  });

  document.getElementById('btn-cfg-reg-add')?.addEventListener('click', () => {
    const name = prompt('New Region Identifier (e.g. badgeTag or footerNote):', `region_${Date.now().toString(36).slice(-3)}`);
    if (!name) return;
    const key = name.trim().replace(/[^A-Za-z0-9_\-]/g, '_');
    const spec = store.resolveEffectiveCardSpec(getCfgPreviewCard(), getV1Registry());
    store.mutateDeckPreset(cfgDeckId, (p) => {
      p.customRegions[key] = {
        label: name.trim(),
        binding: 'static:Custom Region',
        x: Math.round(spec.designUnits.width * 0.15),
        y: Math.round(spec.designUnits.height * 0.52),
        width: Math.round(spec.designUnits.width * 0.7),
        height: 90,
        fontFamily: 'Libre Baskerville',
        fontSize: 38,
        weight: 700,
        align: 'center',
        vAlign: 'middle',
        color: '#fae9c3',
      };
    });
    cfgSelectedRegionId = key;
    syncDeckConfigUI();
    renderDeckConfigCanvas();
  });

  document.getElementById('btn-cfg-reg-dup')?.addEventListener('click', () => {
    const spec = store.resolveEffectiveCardSpec(getCfgPreviewCard(), getV1Registry());
    const src = spec?.regions?.[cfgSelectedRegionId];
    if (!src) return;
    const key = `${cfgSelectedRegionId}_copy_${Date.now().toString(36).slice(-2)}`;
    store.mutateDeckPreset(cfgDeckId, (p) => {
      p.customRegions[key] = {
        ...(src.baseDef || {}),
        label: `${src.label || cfgSelectedRegionId} Copy`,
        binding: src.binding,
        x: src.x + 30,
        y: src.y + 30,
        width: src.width,
        height: src.height,
      };
      if (src.deckStyle) {
        p.regionOverrides[key] = { style: { ...src.deckStyle } };
      }
    });
    cfgSelectedRegionId = key;
    syncDeckConfigUI();
    renderDeckConfigCanvas();
  });

  document.getElementById('btn-cfg-reg-del')?.addEventListener('click', () => {
    if (!cfgSelectedRegionId) return;
    store.mutateDeckPreset(cfgDeckId, (p) => {
      if (p.customRegions?.[cfgSelectedRegionId]) {
        delete p.customRegions[cfgSelectedRegionId];
      } else if (!p.deletedRegions.includes(cfgSelectedRegionId)) {
        p.deletedRegions.push(cfgSelectedRegionId);
      }
      delete p.regionOverrides[cfgSelectedRegionId];
    });
    cfgSelectedRegionId = null;
    syncDeckConfigUI();
    renderDeckConfigCanvas();
  });

  document.getElementById('btn-cfg-reg-reset')?.addEventListener('click', () => {
    store.mutateDeckPreset(cfgDeckId, (p) => {
      if (cfgSelectedRegionId) delete p.regionOverrides[cfgSelectedRegionId];
      p.deletedRegions = [];
    });
    syncDeckConfigUI();
    renderDeckConfigCanvas();
  });

  // Direct Canvas Manipulation for Visual Region Editor
  function getNativeCoordsOnCfgCanvas(e) {
    const spec = store.resolveEffectiveCardSpec(getCfgPreviewCard(), getV1Registry());
    if (!spec) return null;
    const rect = cfgCanvas.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * spec.designUnits.width;
    const ny = ((e.clientY - rect.top) / rect.height) * spec.designUnits.height;
    return { nx, ny, spec };
  }

  cfgCanvas?.addEventListener('mousedown', (e) => {
    if (!cfgShowHandlesEl?.checked) return;
    const pt = getNativeCoordsOnCfgCanvas(e);
    if (!pt) return;
    const { nx, ny, spec } = pt;
    const curReg = spec.regions?.[cfgSelectedRegionId];

    // 1. Check resize handles of currently selected region first
    if (curReg && curReg.enabled !== false) {
      const tol = 26;
      const corners = [
        ['nw', curReg.x, curReg.y],
        ['ne', curReg.x + curReg.width, curReg.y],
        ['sw', curReg.x, curReg.y + curReg.height],
        ['se', curReg.x + curReg.width, curReg.y + curReg.height],
      ];
      for (const [mode, cx, cy] of corners) {
        if (Math.hypot(nx - cx, ny - cy) <= tol) {
          cfgDragState = { mode, startX: nx, startY: ny, orig: { x: curReg.x, y: curReg.y, width: curReg.width, height: curReg.height } };
          return;
        }
      }
    }

    // 2. Hit-test any region box
    const entries = Object.entries(spec.regions || {}).reverse();
    for (const [rKey, reg] of entries) {
      if (reg.enabled === false) continue;
      if (nx >= reg.x && nx <= reg.x + reg.width && ny >= reg.y && ny <= reg.y + reg.height) {
        cfgSelectedRegionId = rKey;
        document.querySelector('#cfg-subtabs .tool-cat-btn[data-cfgtab="regions"]')?.click();
        syncCfgRegionsUI(spec);
        renderDeckConfigCanvas();
        cfgDragState = { mode: 'move', startX: nx, startY: ny, orig: { x: reg.x, y: reg.y, width: reg.width, height: reg.height } };
        return;
      }
    }
  });

  window.addEventListener('mousemove', (e) => {
    if (!cfgDragState || currentView !== 'deck-config') return;
    const pt = getNativeCoordsOnCfgCanvas(e);
    if (!pt) return;
    const dx = Math.round(pt.nx - cfgDragState.startX);
    const dy = Math.round(pt.ny - cfgDragState.startY);
    const o = cfgDragState.orig;
    let next = { ...o };
    if (cfgDragState.mode === 'move') {
      next.x = o.x + dx;
      next.y = o.y + dy;
    } else if (cfgDragState.mode === 'se') {
      next.width = Math.max(40, o.width + dx);
      next.height = Math.max(24, o.height + dy);
    } else if (cfgDragState.mode === 'nw') {
      next.x = o.x + dx;
      next.y = o.y + dy;
      next.width = Math.max(40, o.width - dx);
      next.height = Math.max(24, o.height - dy);
    } else if (cfgDragState.mode === 'ne') {
      next.y = o.y + dy;
      next.width = Math.max(40, o.width + dx);
      next.height = Math.max(24, o.height - dy);
    } else if (cfgDragState.mode === 'sw') {
      next.x = o.x + dx;
      next.width = Math.max(40, o.width - dx);
      next.height = Math.max(24, o.height + dy);
    }
    updateSelectedDeckRegion(next);
  });

  window.addEventListener('mouseup', () => {
    cfgDragState = null;
  });

  document.getElementById('btn-cfg-back-deck')?.addEventListener('click', () => openDeckCollection(cfgDeckId));
  document.getElementById('btn-cfg-back-dm')?.addEventListener('click', () => showView('deck-manager'));

  // ==================== 4. SIMPLIFIED INDIVIDUAL CARD EDITOR ====================
  const titleEl = document.getElementById('card-title');
  const numberEl = document.getElementById('card-number');
  const qtyEl = document.getElementById('card-qty');
  const cardDeckSelectEl = document.getElementById('card-deck-select');
  const structuredFieldsEl = document.getElementById('card-structured-fields');
  const insertSymSelectEl = document.getElementById('card-insert-symbol');
  const builtinArtEl = document.getElementById('card-builtin-art');
  const ornamentFieldEl = document.getElementById('field-ornament-slot');
  const ornamentSlotEl = document.getElementById('v1-ornament-slot');
  const ornamentOptEl = document.getElementById('v1-ornament-option');
  const surgeVarFieldEl = document.getElementById('field-surge-variant');
  const surgeVarSelectEl = document.getElementById('card-surge-variant');
  const templateOverrideEl = document.getElementById('card-template');
  const overrideIndicatorEl = document.getElementById('card-override-indicator');
  const editorIdBadge = document.getElementById('editor-card-id-badge');
  const btnDelCard = document.getElementById('btn-del-card');

  // Card-level Typography override controls
  const typoTargetEl = document.getElementById('typo-target');
  const typoFontEl = document.getElementById('typo-font');
  const typoSizeEl = document.getElementById('typo-size');
  const typoBoldEl = document.getElementById('typo-bold');
  const typoItalicEl = document.getElementById('typo-italic');
  const typoUnderlineEl = document.getElementById('typo-underline');
  const typoColorEl = document.getElementById('typo-color');
  const typoAlignEl = document.getElementById('typo-align');
  const typoLhEl = document.getElementById('typo-lh');
  const typoLsEl = document.getElementById('typo-ls');
  const typoWarnEl = document.getElementById('typo-overflow-warn');

  const sheetToggle = document.getElementById('toggle-sheet-mode');
  const sheetListEl = document.getElementById('sheet-list');
  const sheetCountBadge = document.getElementById('sheet-count-badge');
  const sheetPageLabel = document.getElementById('sheet-page-label');

  FONT_REGISTRY.forEach((f) => {
    const opt = document.createElement('option');
    opt.value = f.id;
    opt.textContent = f.label;
    typoFontEl?.appendChild(opt);
  });

  function populateInsertSymbolDropdown() {
    if (!insertSymSelectEl) return;
    insertSymSelectEl.innerHTML = '<option value="">Insert Semantic Symbol / Tag...</option>';
    getAllSymbols().forEach((s) => {
      const opt = document.createElement('option');
      opt.value = s.token;
      opt.textContent = `${s.token} — ${s.name}`;
      insertSymSelectEl.appendChild(opt);
    });
  }

  function populateBuiltinArtSelector() {
    if (!builtinArtEl) return;
    const reg = getV1Registry();
    const v1Illus = (reg?.assets || []).filter((a) => a.role === 'illustration' || (a.path && a.path.includes('/illustrations/')));
    builtinArtEl.innerHTML = '<option value="">-- Pending / Custom Upload --</option>';
    if (v1Illus.length > 0) {
      const grp = document.createElement('optgroup');
      grp.label = 'v1 Master Illustrations';
      v1Illus.forEach((a) => {
        const opt = document.createElement('option');
        opt.value = `assets/retrofit-artwork/v1/${a.path}`;
        opt.textContent = a.label || a.id;
        grp.appendChild(opt);
      });
      builtinArtEl.appendChild(grp);
    }
    const customList = store.getAllCustomAssets();
    if (customList.length > 0) {
      const cgrp = document.createElement('optgroup');
      cgrp.label = 'Imported Custom Assets';
      customList.forEach((ca) => {
        const opt = document.createElement('option');
        opt.value = ca.dataUrl;
        opt.textContent = ca.label;
        cgrp.appendChild(opt);
      });
      builtinArtEl.appendChild(cgrp);
    }
  }

  function openCardInEditor(cardId) {
    const card = store.getCardById(cardId);
    if (!card) return;
    if (expGridEl && currentView === 'deck-collection') explorerScrollTop = expGridEl.scrollTop;
    activeCardId = card.id;
    populateBuiltinArtSelector();
    populateInsertSymbolDropdown();
    loadCardIntoEditorUI(card);
    showView('card-editor');
  }

  function loadCardIntoEditorUI(card) {
    if (!card) return;
    editorIdBadge.textContent = `${card.id}${card.sourceData ? ' · Authoritative Source' : ' · User Card'}`;
    btnDelCard.style.display = card.sourceData ? 'none' : 'inline-flex';

    titleEl.value = card.title || '';
    numberEl.value = card.displayNumber ?? '';
    qtyEl.value = card.quantity || 1;

    // Deck membership dropdown
    cardDeckSelectEl.innerHTML = '';
    store.getDecks({ includeArchived: true }).forEach((d) => {
      const opt = document.createElement('option');
      opt.value = d.id;
      opt.textContent = `${d.group ? d.group + ' › ' : ''}${d.name}`;
      cardDeckSelectEl.appendChild(opt);
    });
    cardDeckSelectEl.value = card.deckId;

    // Template override dropdown
    templateOverrideEl.innerHTML = '<option value="">Inherit from Deck</option>';
    store.getAllMasterTemplates().forEach((t) => {
      const opt = document.createElement('option');
      opt.value = t.templateId;
      opt.textContent = t.name || t.templateId;
      templateOverrideEl.appendChild(opt);
    });
    templateOverrideEl.value = card.overrides?.templateId || '';

    renderStructuredFieldInputs(card);
    builtinArtEl.value = card.artDataUrl || '';

    const spec = store.resolveEffectiveCardSpec(card, getV1Registry());
    syncCardOrnamentUI(card, spec);
    syncCardTypoUI(card, spec);
    updateCardOverrideIndicator(card);
    renderCardEditorCanvas();
  }

  function renderStructuredFieldInputs(card) {
    structuredFieldsEl.innerHTML = '';
    const deck = store.getDeckById(card.deckId);
    const schema = getSchemaForCard(card, deck);
    const raw = card.sourceData || {};
    const ov = card.fieldOverrides || {};
    const custom = card.customFields || {};

    const allKeys = [...schema.map((s) => ({ ...s, isCustom: false }))];
    Object.keys(custom).forEach((ck) => {
      if (!allKeys.some((x) => x.key === ck)) {
        allKeys.push({ key: ck, label: ck, multiline: true, isCustom: true });
      }
    });

    allKeys.forEach((fieldDef) => {
      const key = fieldDef.key;
      const isOverridden = ov[key] !== undefined;
      const val = isOverridden ? ov[key] : (raw[key] !== undefined ? raw[key] : (custom[key] ?? ''));

      const wrap = document.createElement('label');
      wrap.className = 'field';
      const head = document.createElement('div');
      head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;';
      head.innerHTML = `<span>${fieldDef.label}${isOverridden && raw[key] !== undefined ? ' <b style="color:var(--gold-light);">(Edited)</b>' : ''}</span>`;

      if (isOverridden && raw[key] !== undefined) {
        const rst = document.createElement('button');
        rst.type = 'button';
        rst.className = 'btn btn-secondary btn-sm';
        rst.style.padding = '1px 6px';
        rst.textContent = '↺ Reset';
        rst.addEventListener('click', (ev) => {
          ev.preventDefault();
          const nextOv = { ...(card.fieldOverrides || {}) };
          delete nextOv[key];
          store.updateCard(card.id, { fieldOverrides: nextOv });
          renderStructuredFieldInputs(store.getCardById(card.id));
          renderCardEditorCanvas();
        });
        head.appendChild(rst);
      }

      const input = fieldDef.multiline
        ? document.createElement('textarea')
        : document.createElement('input');
      if (fieldDef.multiline) input.rows = 2;
      else input.type = 'text';
      input.value = val;
      input.dataset.fieldKey = key;

      input.addEventListener('focus', () => {
        lastFocusedFieldInput = input;
      });
      input.addEventListener('input', () => {
        const latest = store.getCardById(card.id);
        if (latest.sourceData && raw[key] !== undefined) {
          const nextOv = { ...(latest.fieldOverrides || {}), [key]: input.value };
          store.updateCard(card.id, { fieldOverrides: nextOv });
        } else {
          const nextCustom = { ...(latest.customFields || {}), [key]: input.value };
          store.updateCard(card.id, { customFields: nextCustom });
        }
        renderCardEditorCanvas();
      });

      wrap.appendChild(head);
      wrap.appendChild(input);
      structuredFieldsEl.appendChild(wrap);
    });
  }

  function syncCardOrnamentUI(card, spec) {
    if (!spec) return;
    const slots = spec.master.sharedAssetSlots || [];
    if (slots.length === 0) {
      ornamentFieldEl.style.display = 'none';
    } else {
      ornamentFieldEl.style.display = 'flex';
      ornamentSlotEl.innerHTML = '';
      slots.forEach((s) => {
        const opt = document.createElement('option');
        opt.value = s.id;
        opt.textContent = s.id;
        ornamentSlotEl.appendChild(opt);
      });
      populateCardOrnamentOptions(card, spec);
    }

    if (spec.master.family === 'surge') {
      surgeVarFieldEl.style.display = 'flex';
      surgeVarSelectEl.value = card.overrides?.variantSelections?.hazardEmblem || '';
    } else {
      surgeVarFieldEl.style.display = 'none';
    }
  }

  function populateCardOrnamentOptions(card, spec) {
    const slot = (spec.master.sharedAssetSlots || []).find((s) => s.id === ornamentSlotEl.value);
    if (!slot) return;
    const reg = getV1Registry();
    ornamentOptEl.innerHTML = '<option value="">Inherit from Deck / Template</option><option value="original-layers">Original Template Layer</option>';
    (slot.options || []).forEach((optId) => {
      const asset = reg?.assets?.find((a) => a.id === optId);
      const opt = document.createElement('option');
      opt.value = optId;
      opt.textContent = asset ? (asset.label || asset.id) : optId;
      ornamentOptEl.appendChild(opt);
    });
    ornamentOptEl.value = card.overrides?.slotReplacements?.[slot.id] || '';
  }

  function syncCardTypoUI(card, spec) {
    if (!spec || !typoTargetEl) return;
    // Populate region options from effective spec
    const prevKey = typoTargetEl.value;
    typoTargetEl.innerHTML = '';
    Object.entries(spec.regions || {}).forEach(([rk, r]) => {
      const opt = document.createElement('option');
      opt.value = rk;
      opt.textContent = `${r.label || rk} (${r.inheritance})`;
      typoTargetEl.appendChild(opt);
    });
    if (spec.regions[prevKey]) typoTargetEl.value = prevKey;

    const rKey = typoTargetEl.value;
    const reg = spec.regions?.[rKey];
    if (!reg) return;
    const base = normalizeManifestStyle(reg.baseDef, rKey, spec.master.family);
    const eff = { ...base, ...(reg.deckStyle || {}), ...(reg.cardStyle || {}) };

    typoFontEl.value = eff.font;
    typoSizeEl.value = eff.size;
    typoColorEl.value = eff.color;
    typoAlignEl.value = eff.align || 'center';
    typoLhEl.value = eff.lineHeight || 1.15;
    typoLsEl.value = eff.letterSpacing || 0;
    typoBoldEl.style.opacity = String(eff.weight) === '700' ? '1' : '0.5';
    typoItalicEl.style.opacity = eff.italic ? '1' : '0.5';
    typoUnderlineEl.style.opacity = eff.underline ? '1' : '0.5';
  }

  function updateCardOverrideIndicator(card) {
    if (!overrideIndicatorEl || !card) return;
    const ov = card.overrides || {};
    const hasAny = Boolean(
      ov.templateId ||
      Object.keys(ov.styles || {}).length > 0 ||
      Object.keys(ov.slotReplacements || {}).length > 0 ||
      Object.keys(ov.variantSelections || {}).length > 0
    );
    overrideIndicatorEl.textContent = hasAny ? '(Card Overrides Active)' : '(Inherited from Deck)';
    overrideIndicatorEl.style.color = hasAny ? 'var(--gold-light)' : 'var(--text-muted)';
  }

  function renderCardEditorCanvas() {
    if (sheetToggle?.checked) {
      const ids = sheetCardIds.length > 0 ? sheetCardIds : (activeCardId ? [activeCardId] : []);
      const list = ids.map((id) => store.getCardById(id)).filter(Boolean);
      const perPage = 6;
      const totalPages = Math.max(1, Math.ceil(list.length / perPage));
      sheetPage = Math.min(sheetPage, totalPages - 1);
      if (sheetPageLabel) sheetPageLabel.textContent = `${sheetPage + 1} / ${totalPages}`;
      const pageCards = list.slice(sheetPage * perPage, (sheetPage + 1) * perPage);

      cardCanvas.width = 1800;
      cardCanvas.height = 1280;
      cardCtx.fillStyle = '#f5f0e1';
      cardCtx.fillRect(0, 0, cardCanvas.width, cardCanvas.height);

      const cols = 3, rows = 2;
      const slotW = 560, slotH = 600;
      const gapX = 30, gapY = 24;
      const startX = (cardCanvas.width - (cols * slotW + (cols - 1) * gapX)) / 2;
      const startY = (cardCanvas.height - (rows * slotH + (rows - 1) * gapY)) / 2;

      pageCards.forEach((c, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const du = getCardDesignUnits(c);
        const ratio = du.width / du.height;
        let cw = slotW, ch = slotW / ratio;
        if (ch > slotH) {
          ch = slotH;
          cw = slotH * ratio;
        }
        const x = startX + col * (slotW + gapX) + (slotW - cw) / 2;
        const y = startY + row * (slotH + gapY) + (slotH - ch) / 2;
        renderAnyCardToCanvas(cardCtx, c, x, y, cw, ch);
      });
      return;
    }

    const card = store.getCardById(activeCardId);
    if (!card) return;
    const du = getCardDesignUnits(card);
    const isPortrait = du.height > du.width;
    cardCanvas.width = isPortrait ? 520 : 760;
    cardCanvas.height = Math.round(cardCanvas.width * (du.height / du.width));

    const res = renderAnyCardToCanvas(cardCtx, card, 0, 0, cardCanvas.width, cardCanvas.height);
    if (typoWarnEl) {
      typoWarnEl.style.display = res.overflow ? 'inline-block' : 'none';
    }
  }

  // Card Editor input listeners
  titleEl?.addEventListener('input', () => {
    if (!activeCardId) return;
    store.updateCard(activeCardId, { title: titleEl.value });
    renderCardEditorCanvas();
  });
  numberEl?.addEventListener('input', () => {
    if (!activeCardId) return;
    store.updateCard(activeCardId, { displayNumber: numberEl.value });
    renderCardEditorCanvas();
  });
  qtyEl?.addEventListener('input', () => {
    if (!activeCardId) return;
    store.updateCard(activeCardId, { quantity: Math.max(1, parseInt(qtyEl.value, 10) || 1) });
  });
  cardDeckSelectEl?.addEventListener('change', () => {
    if (!activeCardId) return;
    activeDeckId = cardDeckSelectEl.value;
    const updated = store.updateCard(activeCardId, { deckId: cardDeckSelectEl.value });
    loadCardIntoEditorUI(updated);
  });

  document.getElementById('btn-card-add-custom-field')?.addEventListener('click', () => {
    const card = store.getCardById(activeCardId);
    if (!card) return;
    const key = prompt('Custom Gameplay Field Key (e.g. FlavourText):', 'Notes');
    if (!key || !key.trim()) return;
    const cleanKey = key.trim().replace(/[^A-Za-z0-9_]/g, '_');
    const nextCustom = { ...(card.customFields || {}), [cleanKey]: '' };
    const updated = store.updateCard(card.id, { customFields: nextCustom });
    renderStructuredFieldInputs(updated);
  });

  document.getElementById('btn-card-insert-sym')?.addEventListener('click', () => {
    const tok = insertSymSelectEl?.value;
    if (!tok || !activeCardId) return;
    const targetInput = lastFocusedFieldInput || structuredFieldsEl.querySelector('textarea, input');
    if (!targetInput) return;
    const start = targetInput.selectionStart ?? targetInput.value.length;
    const end = targetInput.selectionEnd ?? targetInput.value.length;
    const before = targetInput.value.slice(0, start);
    const after = targetInput.value.slice(end);
    targetInput.value = `${before}${before && !before.endsWith(' ') ? ' ' : ''}${tok}${after}`;
    targetInput.dispatchEvent(new Event('input'));
    targetInput.focus();
  });

  document.getElementById('btn-copy-preprompt')?.addEventListener('click', () => {
    const card = store.getCardById(activeCardId);
    const spec = store.resolveEffectiveCardSpec(card, getV1Registry());
    if (spec?.prePrompt && navigator.clipboard) {
      navigator.clipboard.writeText(spec.prePrompt);
    }
  });

  builtinArtEl?.addEventListener('change', () => {
    if (!activeCardId) return;
    const val = builtinArtEl.value || null;
    if (val) loadCachedImage(val, () => renderCardEditorCanvas());
    store.updateCard(activeCardId, { artDataUrl: val, artProvenance: val ? 'selected' : null });
    renderCardEditorCanvas();
  });

  document.getElementById('input-card-art')?.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file || !activeCardId) return;
    try {
      const asset = await store.registerCustomAssetFromFile(file);
      loadCachedImage(asset.dataUrl, () => renderCardEditorCanvas());
      store.updateCard(activeCardId, { artDataUrl: asset.dataUrl, artAssetId: asset.id, artProvenance: 'custom-upload' });
      populateBuiltinArtSelector();
      builtinArtEl.value = asset.dataUrl;
      renderCardEditorCanvas();
    } catch (err) {
      alert(err.message);
    }
    e.target.value = '';
  });

  document.getElementById('btn-clear-art')?.addEventListener('click', () => {
    if (!activeCardId) return;
    builtinArtEl.value = '';
    store.updateCard(activeCardId, { artDataUrl: null, artAssetId: null, artProvenance: null });
    renderCardEditorCanvas();
  });

  ornamentSlotEl?.addEventListener('change', () => {
    const card = store.getCardById(activeCardId);
    const spec = store.resolveEffectiveCardSpec(card, getV1Registry());
    populateCardOrnamentOptions(card, spec);
  });

  ornamentOptEl?.addEventListener('change', () => {
    const card = store.getCardById(activeCardId);
    if (!card) return;
    const nextOv = JSON.parse(JSON.stringify(card.overrides || {}));
    if (!nextOv.slotReplacements) nextOv.slotReplacements = {};
    if (!ornamentOptEl.value) delete nextOv.slotReplacements[ornamentSlotEl.value];
    else nextOv.slotReplacements[ornamentSlotEl.value] = ornamentOptEl.value;
    const updated = store.updateCard(card.id, { overrides: nextOv });
    updateCardOverrideIndicator(updated);
    renderCardEditorCanvas();
  });

  surgeVarSelectEl?.addEventListener('change', () => {
    const card = store.getCardById(activeCardId);
    if (!card) return;
    const nextOv = JSON.parse(JSON.stringify(card.overrides || {}));
    if (!nextOv.variantSelections) nextOv.variantSelections = {};
    if (!surgeVarSelectEl.value) delete nextOv.variantSelections.hazardEmblem;
    else nextOv.variantSelections.hazardEmblem = surgeVarSelectEl.value;
    const updated = store.updateCard(card.id, { overrides: nextOv });
    updateCardOverrideIndicator(updated);
    renderCardEditorCanvas();
  });

  templateOverrideEl?.addEventListener('change', () => {
    const card = store.getCardById(activeCardId);
    if (!card) return;
    const nextOv = JSON.parse(JSON.stringify(card.overrides || {}));
    nextOv.templateId = templateOverrideEl.value || null;
    const updated = store.updateCard(card.id, { overrides: nextOv });
    loadCardIntoEditorUI(updated);
  });

  function updateCardTypoOverride(prop, val) {
    const card = store.getCardById(activeCardId);
    if (!card || !typoTargetEl) return;
    const key = typoTargetEl.value;
    const nextOv = JSON.parse(JSON.stringify(card.overrides || {}));
    if (!nextOv.styles) nextOv.styles = {};
    if (!nextOv.styles[key]) nextOv.styles[key] = {};
    nextOv.styles[key][prop] = val;
    const updated = store.updateCard(card.id, { overrides: nextOv });
    const spec = store.resolveEffectiveCardSpec(updated, getV1Registry());
    syncCardTypoUI(updated, spec);
    updateCardOverrideIndicator(updated);
    renderCardEditorCanvas();
  }

  typoTargetEl?.addEventListener('change', () => {
    const card = store.getCardById(activeCardId);
    const spec = store.resolveEffectiveCardSpec(card, getV1Registry());
    syncCardTypoUI(card, spec);
  });
  typoFontEl?.addEventListener('change', () => updateCardTypoOverride('font', typoFontEl.value));
  typoSizeEl?.addEventListener('input', () => updateCardTypoOverride('size', parseInt(typoSizeEl.value, 10) || 32));
  typoColorEl?.addEventListener('input', () => updateCardTypoOverride('color', typoColorEl.value));
  typoAlignEl?.addEventListener('change', () => updateCardTypoOverride('align', typoAlignEl.value));
  typoLhEl?.addEventListener('input', () => updateCardTypoOverride('lineHeight', parseFloat(typoLhEl.value) || 1.15));
  typoLsEl?.addEventListener('input', () => updateCardTypoOverride('letterSpacing', parseFloat(typoLsEl.value) || 0));
  typoBoldEl?.addEventListener('click', () => {
    const card = store.getCardById(activeCardId);
    const spec = store.resolveEffectiveCardSpec(card, getV1Registry());
    const reg = spec?.regions?.[typoTargetEl.value];
    const base = normalizeManifestStyle(reg?.baseDef, typoTargetEl.value, spec?.master?.family);
    const effW = String(reg?.cardStyle?.weight ?? reg?.deckStyle?.weight ?? base.weight);
    updateCardTypoOverride('weight', effW === '700' ? '400' : '700');
  });
  typoItalicEl?.addEventListener('click', () => {
    const card = store.getCardById(activeCardId);
    const cur = card?.overrides?.styles?.[typoTargetEl.value]?.italic;
    updateCardTypoOverride('italic', !cur);
  });
  typoUnderlineEl?.addEventListener('click', () => {
    const card = store.getCardById(activeCardId);
    const cur = card?.overrides?.styles?.[typoTargetEl.value]?.underline;
    updateCardTypoOverride('underline', !cur);
  });

  document.getElementById('typo-reset')?.addEventListener('click', () => {
    const card = store.getCardById(activeCardId);
    if (!card) return;
    const updated = store.updateCard(card.id, {
      overrides: { templateId: null, slotReplacements: {}, variantSelections: {}, regionOverrides: {}, styles: {} },
    });
    loadCardIntoEditorUI(updated);
  });

  // Navigation & Card lifecycle
  document.getElementById('btn-back-collection')?.addEventListener('click', () => {
    showView('deck-collection');
    if (expGridEl) expGridEl.scrollTop = explorerScrollTop;
  });
  document.getElementById('btn-editor-to-dm')?.addEventListener('click', () => showView('deck-manager'));

  document.getElementById('btn-prev-card')?.addEventListener('click', () => {
    const list = getFilteredCollection();
    const idx = list.findIndex((c) => c.id === activeCardId);
    if (idx > 0) openCardInEditor(list[idx - 1].id);
  });
  document.getElementById('btn-next-card')?.addEventListener('click', () => {
    const list = getFilteredCollection();
    const idx = list.findIndex((c) => c.id === activeCardId);
    if (idx >= 0 && idx < list.length - 1) openCardInEditor(list[idx + 1].id);
  });

  document.getElementById('btn-dup-card')?.addEventListener('click', () => {
    const src = store.getCardById(activeCardId);
    if (!src) return;
    const copy = store.createCardInDeck(src.deckId, {
      title: `${src.title} (Copy)`,
      displayNumber: src.displayNumber,
      quantity: src.quantity,
      fieldOverrides: { ...getEffectiveCardFields(src) },
      artDataUrl: src.artDataUrl,
      artAssetId: src.artAssetId,
    });
    openCardInEditor(copy.id);
  });

  btnDelCard?.addEventListener('click', () => {
    if (!activeCardId) return;
    if (!confirm('Delete this user-created card?')) return;
    store.deleteUserCard(activeCardId);
    showView('deck-collection');
  });

  // Print Sheet handlers
  function renderSheetQueue() {
    if (!sheetListEl) return;
    if (sheetCountBadge) sheetCountBadge.textContent = String(sheetCardIds.length);
    sheetListEl.innerHTML = '';
    sheetCardIds.forEach((cid, idx) => {
      const c = store.getCardById(cid);
      if (!c) return;
      const div = document.createElement('div');
      div.className = 'sheet-item';
      div.innerHTML = `<span>${idx + 1}. <b>${c.id}</b> ${c.title}</span><button type="button">✕</button>`;
      div.querySelector('button').addEventListener('click', () => {
        sheetCardIds.splice(idx, 1);
        renderSheetQueue();
        if (sheetToggle?.checked) renderCardEditorCanvas();
      });
      sheetListEl.appendChild(div);
    });
  }

  sheetToggle?.addEventListener('change', renderCardEditorCanvas);
  document.getElementById('btn-add-to-sheet')?.addEventListener('click', () => {
    if (!activeCardId) return;
    sheetCardIds.push(activeCardId);
    renderSheetQueue();
    if (sheetToggle?.checked) renderCardEditorCanvas();
  });
  document.getElementById('btn-add-deck-to-sheet')?.addEventListener('click', () => {
    const card = store.getCardById(activeCardId);
    if (!card) return;
    store.getCardsByDeck(card.deckId).forEach((dc) => sheetCardIds.push(dc.id));
    renderSheetQueue();
    sheetToggle.checked = true;
    renderCardEditorCanvas();
  });
  document.getElementById('btn-clear-sheet')?.addEventListener('click', () => {
    sheetCardIds = [];
    sheetPage = 0;
    renderSheetQueue();
    if (sheetToggle?.checked) renderCardEditorCanvas();
  });
  document.getElementById('btn-sheet-prev')?.addEventListener('click', () => {
    if (sheetPage > 0) {
      sheetPage--;
      renderCardEditorCanvas();
    }
  });
  document.getElementById('btn-sheet-next')?.addEventListener('click', () => {
    sheetPage++;
    renderCardEditorCanvas();
  });

  // ==================== 5. SEMANTIC SYMBOL GLOSSARY ====================
  const symGridEl = document.getElementById('symbol-glossary-grid');
  const symCatEl = document.getElementById('sym-filter-cat');
  const symSearchEl = document.getElementById('sym-search');

  function renderSymbolGlossary() {
    if (!symGridEl) return;
    const cat = symCatEl?.value || 'all';
    const q = (symSearchEl?.value || '').toLowerCase().trim();
    const list = getAllSymbols().filter((s) => {
      if (cat !== 'all' && s.category !== cat) return false;
      if (q && !s.id.toLowerCase().includes(q) && !s.name.toLowerCase().includes(q) && !s.token.toLowerCase().includes(q)) return false;
      return true;
    });

    symGridEl.innerHTML = '';
    list.forEach((sym) => {
      const box = document.createElement('div');
      box.className = 'symbol-card';
      const iconUrl = sym.customSrc || (sym.assetId ? resolveAssetUrlBound(sym.assetId) : null);
      box.innerHTML = `
        <div class="symbol-card-head">
          <div style="display:flex;align-items:center;gap:8px;">
            <div class="symbol-preview-box">${iconUrl ? `<img src="${iconUrl}" alt="" />` : `<span>${sym.token.slice(0, 3)}</span>`}</div>
            <div>
              <div style="font-weight:700;color:var(--cream);">${sym.name}</div>
              <div style="color:var(--gold-light);font-family:monospace;font-size:0.72rem;">${sym.token} · ${sym.id}</div>
            </div>
          </div>
        </div>
        <div class="btn-row" style="margin-top:4px;">
          <label class="btn btn-secondary btn-sm file-btn">
            Assign SVG/PNG
            <input type="file" accept=".svg,.png,.webp,image/*" hidden />
          </label>
          ${sym.factoryTileAssetId ? '<button type="button" class="btn btn-secondary btn-sm act-tile-sym">Review tile</button><button type="button" class="btn btn-secondary btn-sm act-ink-sym">Review ink</button>' : ''}
          ${iconUrl ? '<button type="button" class="btn btn-secondary btn-sm act-clr-sym">Use Text Fallback</button>' : ''}
        </div>
      `;
      box.querySelector('input[type="file"]').addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
          const asset = await store.registerCustomAssetFromFile(file);
          updateSymbolDefinition(sym.id, { assetId: asset.id, customSrc: asset.dataUrl }, () => refreshActiveView());
          store.saveState();
          renderSymbolGlossary();
        } catch (err) {
          alert(err.message);
        }
      });
      const selectFactoryVariant = (assetId) => {
        updateSymbolDefinition(sym.id, { assetId, customSrc: null }, () => refreshActiveView());
        store.saveState();
        renderSymbolGlossary();
      };
      box.querySelector('.act-tile-sym')?.addEventListener('click', () => selectFactoryVariant(sym.factoryTileAssetId));
      box.querySelector('.act-ink-sym')?.addEventListener('click', () => selectFactoryVariant(sym.factoryInkAssetId));
      box.querySelector('.act-clr-sym')?.addEventListener('click', () => {
        updateSymbolDefinition(sym.id, { assetId: null, customSrc: null });
        store.saveState();
        renderSymbolGlossary();
      });
      symGridEl.appendChild(box);
    });
  }

  symCatEl?.addEventListener('change', renderSymbolGlossary);
  symSearchEl?.addEventListener('input', renderSymbolGlossary);
  document.getElementById('btn-sym-back-dm')?.addEventListener('click', () => showView('deck-manager'));

  // ==================== INITIALIZE & URL DEEP-LINKING ====================
  populateBuiltinArtSelector();
  populateInsertSymbolDropdown();
  initialized = true;

  const params = new URLSearchParams(window.location.search);
  const urlDeck = params.get('deck');
  const urlCard = params.get('card');
  const urlView = params.get('view');
  const urlCfgTab = params.get('cfgtab');

  if (urlDeck === 'all') {
    activeCollectionMode = 'all';
    showView('deck-collection');
  } else if (urlView === 'masters') {
    activeCollectionMode = 'masters';
    showView('deck-collection');
  } else if (urlView === 'symbols') {
    showView('symbols');
  } else if (urlCard && store.getCardById(urlCard)) {
    const c = store.getCardById(urlCard);
    activeDeckId = c.deckId;
    openCardInEditor(c.id);
  } else if (urlView === 'deck-config' && urlDeck && store.getDeckById(urlDeck)) {
    openDeckConfigurator(urlDeck);
    if (urlCfgTab) {
      document.querySelector(`#cfg-subtabs .tool-cat-btn[data-cfgtab="${urlCfgTab}"]`)?.click();
    }
  } else if (urlDeck && store.getDeckById(urlDeck)) {
    openDeckCollection(urlDeck);
  } else {
    showView('deck-manager');
  }

  const studioApi = {
    store,
    showView,
    openDeckCollection,
    openDeckConfigurator,
    openCardInEditor,
    renderAnyCardToCanvas,
    getCardDesignUnits,
    resolveAssetUrl: resolveAssetUrlBound,
    refreshUI: () => {
      if (currentView === 'deck-config') syncDeckConfigUI();
      refreshActiveView();
    },
    exportPNG: () => {
      const activeCanvas = currentView === 'deck-config' ? cfgCanvas : cardCanvas;
      if (currentView === 'deck-config') {
        // Export clean card without editor handles
        const sample = getCfgPreviewCard();
        const spec = store.resolveEffectiveCardSpec(sample, getV1Registry());
        const expCvs = document.createElement('canvas');
        expCvs.width = spec.designUnits.width;
        expCvs.height = spec.designUnits.height;
        renderResolvedCardSpec(expCvs.getContext('2d'), spec, 0, 0, expCvs.width, expCvs.height, {
          resolveAssetUrl: resolveAssetUrlBound,
          showRegionHandles: false,
        });
        const a = document.createElement('a');
        a.href = expCvs.toDataURL('image/png');
        a.download = `${(spec.deck?.name || 'deck-preview').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
        a.click();
        return;
      }
      if (currentView === 'card-editor' && !sheetToggle?.checked) {
        const card = store.getCardById(activeCardId);
        const spec = store.resolveEffectiveCardSpec(card, getV1Registry());
        if (spec) {
          const expCvs = document.createElement('canvas');
          expCvs.width = spec.designUnits.width;
          expCvs.height = spec.designUnits.height;
          renderResolvedCardSpec(expCvs.getContext('2d'), spec, 0, 0, expCvs.width, expCvs.height, {
            resolveAssetUrl: resolveAssetUrlBound,
            showRegionHandles: false,
          });
          const a = document.createElement('a');
          a.href = expCvs.toDataURL('image/png');
          a.download = `${(card.title || card.id).toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
          a.click();
          return;
        }
      }
      const a = document.createElement('a');
      a.href = activeCanvas.toDataURL('image/png');
      a.download = sheetToggle?.checked ? `retrofit-print-sheet-p${sheetPage + 1}.png` : 'retrofit-studio-export.png';
      a.click();
    },
  };

  window.__retrofitStudio = studioApi;
  return studioApi;
}
