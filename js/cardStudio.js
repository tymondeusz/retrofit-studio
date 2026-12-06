import { BUILTIN_CARDS } from './cardPresets.js';
import { FONT_REGISTRY, DEFAULT_CARD_STYLES, drawFormattedText } from './typography.js';
import { initV1ArtworkSystem, getV1Manifest, getV1Registry, renderV1Card, normalizeManifestStyle } from './v1Templates.js';

const THEMES = {
  gold: { bg: '#0b221a', border: '#d4af37', accent: '#f3dc83', badge: '#b8860b', ray: 'rgba(212, 175, 55, 0.14)' },
  blue: { bg: '#0c1f36', border: '#4a90e2', accent: '#a8cdf8', badge: '#2b6cb0', ray: 'rgba(74, 144, 226, 0.14)' },
  teal: { bg: '#0a2929', border: '#38b2ac', accent: '#9ae6e2', badge: '#2c7a7b', ray: 'rgba(56, 178, 172, 0.14)' },
  orange: { bg: '#2c1709', border: '#ed8936', accent: '#fbd38d', badge: '#c05621', ray: 'rgba(237, 137, 54, 0.14)' },
  purple: { bg: '#1f1033', border: '#9f7aea', accent: '#d6bcfa', badge: '#6b46c1', ray: 'rgba(159, 122, 234, 0.14)' },
  crimson: { bg: '#2d0b12', border: '#e53e3e', accent: '#feb2b2', badge: '#9b2c2c', ray: 'rgba(229, 62, 62, 0.14)' },
};

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const paragraphs = (text || '').split('\n');
  let curY = y;
  paragraphs.forEach((para) => {
    const words = para.split(' ');
    let line = '';
    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' ';
      if (ctx.measureText(testLine).width > maxWidth && i > 0) {
        ctx.fillText(line.trim(), x, curY);
        line = words[i] + ' ';
        curY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line.trim(), x, curY);
    curY += lineHeight;
  });
}

function drawSunburst(ctx, cx, cy, radius, rays, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < rays; i++) {
    const angle = (i / rays) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    ctx.stroke();
  }
  ctx.restore();
}

function drawArtDecoFrame(ctx, w, h, borderCol) {
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, w - 12, h - 12);
  ctx.lineWidth = 1.25;
  ctx.strokeRect(13, 13, w - 26, h - 26);

  const corners = [
    [13, 13, 1, 1],
    [w - 13, 13, -1, 1],
    [13, h - 13, 1, -1],
    [w - 13, h - 13, -1, -1],
  ];
  ctx.strokeStyle = borderCol;
  ctx.fillStyle = borderCol;
  corners.forEach(([cx, cy, dx, dy]) => {
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * 18);
    ctx.lineTo(cx + dx * 10, cy + dy * 18);
    ctx.lineTo(cx + dx * 18, cy + dy * 10);
    ctx.lineTo(cx + dx * 18, cy);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx, cy - 5);
    ctx.lineTo(cx + 5, cy);
    ctx.lineTo(cx, cy + 5);
    ctx.lineTo(cx - 5, cy);
    ctx.closePath();
    ctx.fill();
  });
}

function drawFacetedGem(ctx, cx, cy, r, fillCol, strokeCol) {
  ctx.save();
  ctx.fillStyle = fillCol;
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 0.65);
  ctx.lineTo(cx + r * 0.55, cy);
  ctx.lineTo(cx, cy + r * 0.65);
  ctx.lineTo(cx - r * 0.55, cy);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.55, cy);
  ctx.lineTo(cx + r * 0.55, cy);
  ctx.moveTo(cx, cy - r * 0.65);
  ctx.lineTo(cx, cy + r * 0.65);
  ctx.stroke();
  ctx.restore();
}

function parseCSVLine(line) {
  const result = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  result.push(cur);
  return result;
}

export function initCardStudio() {
  const canvas = document.getElementById('card-canvas');
  const ctx = canvas.getContext('2d');

  const templateEl = document.getElementById('card-template');
  const themeEl = document.getElementById('card-theme');
  const numberEl = document.getElementById('card-number');
  const titleEl = document.getElementById('card-title');
  const costEl = document.getElementById('card-cost');
  const effectEl = document.getElementById('card-effect');
  const fieldNumber = document.getElementById('field-card-number');
  const fieldCost = document.getElementById('field-card-cost');
  const sheetToggle = document.getElementById('toggle-sheet-mode');
  const sheetListEl = document.getElementById('sheet-list');
  const builtinArtEl = document.getElementById('card-builtin-art');
  const librarySelectEl = document.getElementById('card-library-select');
  const catSearchEl = document.getElementById('cat-search');
  const catFilterTplEl = document.getElementById('cat-filter-tpl');
  const catFilterThemeEl = document.getElementById('cat-filter-theme');
  const catCountEl = document.getElementById('cat-count');
  const catListEl = document.getElementById('card-catalogue');

  const catalogueCards = BUILTIN_CARDS.filter(Boolean);

  function loadCardIntoEditor(card) {
    if (!card) return;
    templateEl.value = card.template || 'opportunity';
    themeEl.value = card.theme || 'gold';
    numberEl.value = card.number || '';
    titleEl.value = card.title || '';
    costEl.value = card.cost || '';
    effectEl.value = card.effect || '';
    cardStyles = card.styles
      ? JSON.parse(JSON.stringify(card.styles))
      : {};
    slotReplacements = card.slotReplacements
      ? { ...card.slotReplacements }
      : {};
    syncOrnamentSlots();
    syncTypoUI();
    if (builtinArtEl) builtinArtEl.value = card.artDataUrl || '';
    loadArtFromSrc(card.artDataUrl || null);
  }

  function renderCatalogue() {
    if (!catListEl) return;
    const q = (catSearchEl?.value || '').toLowerCase().trim();
    const tpl = catFilterTplEl?.value || 'all';
    const thm = catFilterThemeEl?.value || 'all';
    const filtered = catalogueCards.filter((c) => {
      if (tpl !== 'all' && c.template !== tpl) return false;
      if (thm !== 'all' && c.theme !== thm) return false;
      if (q && !(c.title || '').toLowerCase().includes(q) && !(c.id || '').toLowerCase().includes(q)) return false;
      return true;
    });
    if (catCountEl) catCountEl.textContent = `${filtered.length}/${catalogueCards.length}`;
    catListEl.innerHTML = '';
    filtered.forEach((c) => {
      const div = document.createElement('div');
      div.className = 'sheet-item';
      div.style.cursor = 'pointer';
      div.innerHTML = `<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><b>${c.id}</b> ${c.title}</span>`;
      div.addEventListener('click', () => {
        if (librarySelectEl) librarySelectEl.value = c.id;
        loadCardIntoEditor(c);
      });
      catListEl.appendChild(div);
    });
  }

  [catSearchEl, catFilterTplEl, catFilterThemeEl].forEach((el) => {
    el?.addEventListener('input', renderCatalogue);
    el?.addEventListener('change', renderCatalogue);
  });

  if (librarySelectEl) {
    catalogueCards.forEach((c) => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.label || `${c.id}: ${c.title}`;
      librarySelectEl.appendChild(opt);
    });
    librarySelectEl.addEventListener('change', () => {
      const card = catalogueCards.find((c) => c.id === librarySelectEl.value);
      loadCardIntoEditor(card);
    });
  }
  const explorerViewEl = document.getElementById('card-explorer-view');
  const editorViewEl = document.getElementById('card-editor-view');
  const expGridEl = document.getElementById('explorer-grid');
  const expCountEl = document.getElementById('exp-count');
  const expSearchEl = document.getElementById('exp-search');
  const expFilterTplEl = document.getElementById('exp-filter-tpl');
  const expFilterThemeEl = document.getElementById('exp-filter-theme');
  const expSortEl = document.getElementById('exp-sort');
  const expThumbSizeEl = document.getElementById('exp-thumb-size');

  let activeCardId = null;
  let explorerScrollTop = 0;
  const thumbImageCache = new Map();

  let showingMasters = false;

  function getMasterExamples() {
    return ['remedy', 'opportunity', 'challenge', 'weather', 'surge'].map((fam) => {
      const m = getV1Manifest(fam);
      const s = m?.sampleCard || {};
      return {
        id: s.id || `MASTER-${fam}`,
        template: fam,
        theme: fam === 'opportunity' ? 'gold' : fam === 'challenge' ? 'blue' : fam === 'weather' ? 'teal' : fam === 'surge' ? 'orange' : 'blue',
        number: s.number || s.id || '',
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

  function populateBuiltinArtSelector() {
    if (!builtinArtEl) return;
    const prev = builtinArtEl.value;
    const reg = getV1Registry();
    const v1Illus = (reg?.assets || []).filter((a) => a.role === 'illustration' || (a.path && a.path.includes('/illustrations/')));
    builtinArtEl.innerHTML = '<option value="">-- None / Custom Upload --</option>';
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
    const legacy = [
      ['assets/card-art/radiator_window.svg', 'Legacy SVG: Radiator & Window'],
      ['assets/card-art/heat_pump.svg', 'Legacy SVG: Heat Pump'],
      ['assets/card-art/solar_panels.svg', 'Legacy SVG: Solar PV'],
      ['assets/card-art/thermal_curtains.svg', 'Legacy SVG: Thermal Curtains'],
      ['assets/card-art/storm_rain.svg', 'Legacy SVG: Driving Rain'],
      ['assets/card-art/grant_building.svg', 'Legacy SVG: Warm Homes Grant'],
    ];
    const lgrp = document.createElement('optgroup');
    lgrp.label = 'Legacy Vector Placeholders';
    legacy.forEach(([val, lbl]) => {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = lbl;
      lgrp.appendChild(opt);
    });
    builtinArtEl.appendChild(lgrp);
    if (prev) builtinArtEl.value = prev;
  }

  function getFilteredCollection() {
    if (showingMasters) return getMasterExamples();
    const q = (expSearchEl?.value || '').toLowerCase().trim();
    const tpl = expFilterTplEl?.value || 'all';
    const thm = expFilterThemeEl?.value || 'all';
    const sortBy = expSortEl?.value || 'id';
    const list = catalogueCards.filter((c) => {
      if (tpl !== 'all' && c.template !== tpl) return false;
      if (thm !== 'all' && c.theme !== thm) return false;
      if (q && !(c.title || '').toLowerCase().includes(q) && !(c.id || '').toLowerCase().includes(q) && !(c.effect || '').toLowerCase().includes(q)) return false;
      return true;
    });
    if (sortBy === 'title') list.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    return list;
  }

  function showExplorer() {
    if (explorerViewEl) explorerViewEl.style.display = 'flex';
    if (editorViewEl) editorViewEl.style.display = 'none';
    renderExplorer();
    if (expGridEl) expGridEl.scrollTop = explorerScrollTop;
  }

  function openCardInEditor(card) {
    if (!card) return;
    if (expGridEl) explorerScrollTop = expGridEl.scrollTop;
    activeCardId = card.id;
    if (explorerViewEl) explorerViewEl.style.display = 'none';
    if (editorViewEl) editorViewEl.style.display = 'flex';
    if (librarySelectEl) librarySelectEl.value = card.id;
    loadCardIntoEditor(card);
  }

  const thumbObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const cvs = entry.target;
      thumbObserver.unobserve(cvs);
      const pool = showingMasters ? getMasterExamples() : catalogueCards;
      const card = pool.find((c) => c.id === cvs.dataset.cardId);
      if (!card) return;
      const tctx = cvs.getContext('2d');
      const renderThumb = (imgObj) => {
        drawSingleCard(tctx, card, 0, 0, cvs.width, cvs.height, imgObj);
      };
      if (card.artDataUrl) {
        if (thumbImageCache.has(card.artDataUrl)) {
          renderThumb(thumbImageCache.get(card.artDataUrl));
        } else {
          const img = new Image();
          img.onload = () => {
            thumbImageCache.set(card.artDataUrl, img);
            renderThumb(img);
          };
          img.onerror = () => renderThumb(null);
          img.src = card.artDataUrl;
        }
      } else {
        renderThumb(null);
      }
    });
  }, { root: expGridEl, rootMargin: '200px' });

  function renderExplorer() {
    if (!expGridEl) return;
    const filtered = getFilteredCollection();
    if (expCountEl) expCountEl.textContent = `${filtered.length} / ${catalogueCards.length} Cards`;
    expGridEl.innerHTML = '';
    filtered.forEach((c) => {
      const wrap = document.createElement('div');
      wrap.className = 'explorer-card';
      const isPortrait = c.template === 'remedy';
      const cvs = document.createElement('canvas');
      cvs.width = isPortrait ? 280 : 400;
      cvs.height = isPortrait ? 420 : 300;
      cvs.dataset.cardId = c.id;
      const meta = document.createElement('div');
      meta.className = 'explorer-card-meta';
      meta.innerHTML = `<b>${c.id}</b><span>${c.title}</span>`;
      wrap.appendChild(cvs);
      wrap.appendChild(meta);
      wrap.addEventListener('click', () => openCardInEditor(c));
      expGridEl.appendChild(wrap);
      thumbObserver.observe(cvs);
    });
  }

  [expSearchEl, expFilterTplEl, expFilterThemeEl, expSortEl].forEach((el) => {
    el?.addEventListener('input', renderExplorer);
    el?.addEventListener('change', renderExplorer);
  });
  expThumbSizeEl?.addEventListener('input', () => {
    if (expGridEl) expGridEl.style.setProperty('--thumb-w', `${expThumbSizeEl.value}px`);
  });

  document.getElementById('btn-master-examples')?.addEventListener('click', (e) => {
    showingMasters = !showingMasters;
    e.currentTarget.textContent = showingMasters ? '← Back to 160 Cards' : '5 Master Examples';
    renderExplorer();
  });

  document.getElementById('btn-back-collection')?.addEventListener('click', showExplorer);
  document.getElementById('btn-new-card')?.addEventListener('click', () => {
    const newCard = {
      id: `USR-${Date.now().toString().slice(-4)}`,
      label: 'New Custom Card',
      template: 'opportunity',
      theme: 'gold',
      number: '',
      title: 'NEW RETROFIT CARD',
      cost: '',
      effect: 'Enter card effect description...',
      artDataUrl: null,
    };
    catalogueCards.unshift(newCard);
    openCardInEditor(newCard);
  });
  document.getElementById('btn-save-card')?.addEventListener('click', () => {
    const idx = catalogueCards.findIndex((c) => c.id === activeCardId);
    if (idx >= 0) {
      catalogueCards[idx] = { ...catalogueCards[idx], ...getCurrentCardState() };
      renderCatalogue();
    }
  });
  document.getElementById('btn-prev-card')?.addEventListener('click', () => {
    const list = getFilteredCollection();
    const idx = list.findIndex((c) => c.id === activeCardId);
    if (idx > 0) openCardInEditor(list[idx - 1]);
  });
  document.getElementById('btn-next-card')?.addEventListener('click', () => {
    const list = getFilteredCollection();
    const idx = list.findIndex((c) => c.id === activeCardId);
    if (idx >= 0 && idx < list.length - 1) openCardInEditor(list[idx + 1]);
  });

  initV1ArtworkSystem(() => {
    populateBuiltinArtSelector();
    if (activeCardId) {
      const cur = catalogueCards.find((c) => c.id === activeCardId);
      if (cur && builtinArtEl) builtinArtEl.value = cur.artDataUrl || '';
    }
    syncOrnamentSlots();
    syncTypoUI();
    render();
    renderExplorer();
  });

  renderCatalogue();
  renderExplorer();

  let artImg = null;
  let artDataUrl = null;
  let artLoadToken = 0;
  let sheetCards = [];
  let sheetPage = 0;
  let cardStyles = {};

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

  if (typoFontEl) {
    FONT_REGISTRY.forEach((f) => {
      const opt = document.createElement('option');
      opt.value = f.id;
      opt.textContent = f.label;
      typoFontEl.appendChild(opt);
    });
  }

  function getEffectiveRegionStyle(key) {
    const m = getV1Manifest(templateEl.value);
    const base = m?.textRegions?.[key] ? normalizeManifestStyle(m.textRegions[key], key, templateEl.value) : (DEFAULT_CARD_STYLES[key] || DEFAULT_CARD_STYLES.effect);
    return { ...base, ...(cardStyles[key] || {}) };
  }

  function syncTypoUI() {
    if (!typoTargetEl) return;
    const s = getEffectiveRegionStyle(typoTargetEl.value);
    typoFontEl.value = s.font;
    typoSizeEl.value = s.size;
    typoColorEl.value = s.color;
    typoAlignEl.value = s.align;
    typoLhEl.value = s.lineHeight;
    typoLsEl.value = s.letterSpacing;
    typoBoldEl.style.opacity = s.weight === '700' ? '1' : '0.5';
    typoItalicEl.style.opacity = s.italic ? '1' : '0.5';
    typoUnderlineEl.style.opacity = s.underline ? '1' : '0.5';
  }

  function updateTypoProp(prop, val) {
    const key = typoTargetEl.value;
    if (!cardStyles[key]) cardStyles[key] = {};
    cardStyles[key][prop] = val;
    syncTypoUI();
    render();
  }

  if (typoTargetEl) {
    typoTargetEl.addEventListener('change', syncTypoUI);
    typoFontEl.addEventListener('change', () => updateTypoProp('font', typoFontEl.value));
    typoSizeEl.addEventListener('input', () => updateTypoProp('size', parseInt(typoSizeEl.value, 10) || 16));
    typoColorEl.addEventListener('input', () => updateTypoProp('color', typoColorEl.value));
    typoAlignEl.addEventListener('change', () => updateTypoProp('align', typoAlignEl.value));
    typoLhEl.addEventListener('input', () => updateTypoProp('lineHeight', parseFloat(typoLhEl.value) || 1.2));
    typoLsEl.addEventListener('input', () => updateTypoProp('letterSpacing', parseFloat(typoLsEl.value) || 0));
    typoBoldEl.addEventListener('click', () => {
      const cur = cardStyles[typoTargetEl.value]?.weight === '700';
      updateTypoProp('weight', cur ? '400' : '700');
    });
    typoItalicEl.addEventListener('click', () => {
      updateTypoProp('italic', !cardStyles[typoTargetEl.value]?.italic);
    });
    typoUnderlineEl.addEventListener('click', () => {
      updateTypoProp('underline', !cardStyles[typoTargetEl.value]?.underline);
    });
    document.getElementById('typo-reset')?.addEventListener('click', () => {
      cardStyles = {};
      syncTypoUI();
      render();
    });
    syncTypoUI();
  }

  function loadArtFromSrc(src) {
    const token = ++artLoadToken;
    if (!src) {
      artImg = null;
      artDataUrl = null;
      render();
      return;
    }
    const img = new Image();
    img.onload = () => {
      if (token !== artLoadToken) return;
      artImg = img;
      artDataUrl = src;
      render();
    };
    img.onerror = () => {
      if (token !== artLoadToken) return;
      artImg = null;
      render();
    };
    img.src = src;
  }

  function syncFieldVisibility() {
    const tpl = templateEl.value;
    fieldNumber.style.display = tpl === 'weather' ? 'flex' : 'none';
    fieldCost.style.display = tpl === 'remedy' ? 'flex' : 'none';
  }

  let slotReplacements = {};
  const ornamentFieldEl = document.getElementById('field-ornament-slot');
  const ornamentSlotEl = document.getElementById('v1-ornament-slot');
  const ornamentOptEl = document.getElementById('v1-ornament-option');

  function syncOrnamentSlots() {
    const m = getV1Manifest(templateEl.value);
    if (!ornamentFieldEl || !m || !m.sharedAssetSlots || m.sharedAssetSlots.length === 0) {
      if (ornamentFieldEl) ornamentFieldEl.style.display = 'none';
      return;
    }
    ornamentFieldEl.style.display = 'flex';
    ornamentSlotEl.innerHTML = '';
    m.sharedAssetSlots.forEach((s) => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.label || s.id;
      ornamentSlotEl.appendChild(opt);
    });
    syncOrnamentOptions();
  }

  function syncOrnamentOptions() {
    const m = getV1Manifest(templateEl.value);
    const slot = m?.sharedAssetSlots?.find((s) => s.id === ornamentSlotEl.value);
    if (!slot) return;
    const reg = getV1Registry();
    ornamentOptEl.innerHTML = '<option value="original-layers">Original Template Layer</option>';
    (slot.options || []).forEach((optId) => {
      if (optId === 'original-layers') return;
      const asset = reg?.assets?.find((a) => a.id === optId);
      const opt = document.createElement('option');
      opt.value = optId;
      opt.textContent = asset ? (asset.label || asset.id) : optId;
      ornamentOptEl.appendChild(opt);
    });
    ornamentOptEl.value = slotReplacements[slot.id] || 'original-layers';
  }

  ornamentSlotEl?.addEventListener('change', syncOrnamentOptions);
  ornamentOptEl?.addEventListener('change', () => {
    slotReplacements[ornamentSlotEl.value] = ornamentOptEl.value;
    render();
  });

  document.getElementById('btn-copy-preprompt')?.addEventListener('click', () => {
    const m = getV1Manifest(templateEl.value);
    const prompt = m?.illustration?.generation?.prePrompt;
    if (prompt && navigator.clipboard) {
      navigator.clipboard.writeText(prompt);
    }
  });

  function getCurrentCardState() {
    const existing = catalogueCards.find((c) => c.id === activeCardId);
    return {
      ...(existing ? { id: existing.id, sourceTable: existing.sourceTable, sourceData: existing.sourceData, artProvenance: existing.artProvenance } : {}),
      template: templateEl.value,
      theme: themeEl.value,
      number: numberEl.value,
      title: titleEl.value,
      cost: costEl.value,
      effect: effectEl.value,
      artDataUrl,
      slotReplacements: { ...slotReplacements },
      styles: JSON.parse(JSON.stringify(cardStyles)),
    };
  }

  function drawCoverImage(targetCtx, img, x, y, w, h) {
    const imgRatio = img.width / img.height;
    const boxRatio = w / h;
    let sx = 0, sy = 0, sw = img.width, sh = img.height;
    if (imgRatio > boxRatio) {
      sw = img.height * boxRatio;
      sx = (img.width - sw) / 2;
    } else {
      sh = img.width / boxRatio;
      sy = (img.height - sh) / 2;
    }
    targetCtx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  function drawSingleCard(targetCtx, card, x, y, w, h, imgObj) {
    const v1Res = renderV1Card(targetCtx, card, x, y, w, h, imgObj, () => { render(); });
    if (v1Res.rendered) {
      if (typoWarnEl && !sheetToggle.checked) {
        typoWarnEl.style.display = v1Res.overflow ? 'block' : 'none';
      }
      return;
    }
    const t = THEMES[card.theme] || THEMES.gold;
    targetCtx.save();
    targetCtx.translate(x, y);

    targetCtx.fillStyle = t.bg;
    targetCtx.fillRect(0, 0, w, h);
    drawSunburst(targetCtx, w / 2, h * 0.36, w * 0.55, 24, t.ray);
    drawArtDecoFrame(targetCtx, w, h, t.border);

    const st = card.styles || cardStyles;
    let hasOverflow = false;

    if (card.template === 'remedy') {
      const r1 = drawFormattedText(targetCtx, card.title.toUpperCase(), { x: 24, y: 20, w: w - 48, h: 56 }, { ...st.title, color: t.accent });
      if (r1.overflow) hasOverflow = true;

      const artX = 24, artY = 82, artW = w - 48, artH = h * 0.40;
      targetCtx.fillStyle = '#091520';
      targetCtx.fillRect(artX, artY, artW, artH);
      if (imgObj) {
        drawCoverImage(targetCtx, imgObj, artX, artY, artW, artH);
      } else {
        targetCtx.fillStyle = 'rgba(255,255,255,0.25)';
        targetCtx.font = '600 16px "Barlow Condensed", sans-serif';
        targetCtx.textAlign = 'center';
        targetCtx.fillText('Upload Artwork', w / 2, artY + artH / 2);
      }
      targetCtx.strokeStyle = t.border;
      targetCtx.lineWidth = 2;
      targetCtx.strokeRect(artX, artY, artW, artH);

      const costY = artY + artH + 8;
      targetCtx.fillStyle = '#08121c';
      targetCtx.fillRect(24, costY, w - 48, 48);
      targetCtx.strokeStyle = '#d4af37';
      targetCtx.lineWidth = 1.5;
      targetCtx.strokeRect(24, costY, w - 48, 48);
      const r2 = drawFormattedText(targetCtx, card.cost, { x: 30, y: costY + 4, w: w - 60, h: 40 }, st.cost);
      if (r2.overflow) hasOverflow = true;

      const effY = costY + 54;
      const effH = h - effY - 22;
      targetCtx.fillStyle = '#f5f0e1';
      targetCtx.fillRect(24, effY, w - 48, effH);
      targetCtx.strokeStyle = t.border;
      targetCtx.strokeRect(24, effY, w - 48, effH);
      const r3 = drawFormattedText(targetCtx, card.effect, { x: 32, y: effY + 8, w: w - 64, h: effH - 14 }, st.effect);
      if (r3.overflow) hasOverflow = true;
    } else {
      const isChallenge = card.template === 'challenge';
      if (card.template === 'weather') {
        targetCtx.strokeStyle = t.border;
        targetCtx.lineWidth = 1.5;
        targetCtx.beginPath();
        targetCtx.moveTo(w / 2 - 80, 26);
        targetCtx.lineTo(w / 2 + 80, 26);
        targetCtx.stroke();

        targetCtx.fillStyle = t.badge;
        targetCtx.beginPath();
        targetCtx.arc(w / 2, 26, 17, 0, Math.PI * 2);
        targetCtx.fill();
        targetCtx.strokeStyle = t.border;
        targetCtx.lineWidth = 2;
        targetCtx.stroke();
        drawFormattedText(targetCtx, card.number || '16', { x: w / 2 - 16, y: 12, w: 32, h: 28 }, st.number);
      } else {
        drawFacetedGem(targetCtx, 40, 38, 18, isChallenge ? '#9b2c2c' : t.badge, t.border);
      }

      const titleY = card.template === 'weather' ? 44 : 20;
      const r1 = drawFormattedText(targetCtx, card.title.toUpperCase(), { x: 64, y: titleY, w: w - 128, h: 36 }, { ...st.title, color: isChallenge ? '#feb2b2' : t.accent });
      if (r1.overflow) hasOverflow = true;

      const artX = 24, artY = 72, artW = w - 48, artH = h - 182;
      targetCtx.fillStyle = '#091520';
      targetCtx.fillRect(artX, artY, artW, artH);
      if (imgObj) {
        drawCoverImage(targetCtx, imgObj, artX, artY, artW, artH);
      } else {
        targetCtx.fillStyle = 'rgba(255,255,255,0.25)';
        targetCtx.font = '600 18px "Barlow Condensed", sans-serif';
        targetCtx.textAlign = 'center';
        targetCtx.fillText('Upload Artwork Image', w / 2, artY + artH / 2);
      }
      targetCtx.strokeStyle = isChallenge ? '#e53e3e' : t.border;
      targetCtx.lineWidth = 2;
      targetCtx.strokeRect(artX, artY, artW, artH);

      const effY = artY + artH + 10;
      const effH = h - effY - 20;
      targetCtx.fillStyle = '#f5f0e1';
      targetCtx.fillRect(24, effY, w - 48, effH);
      targetCtx.strokeStyle = isChallenge ? '#e53e3e' : t.border;
      targetCtx.lineWidth = 1.5;
      targetCtx.strokeRect(24, effY, w - 48, effH);

      const r3 = drawFormattedText(targetCtx, card.effect, { x: 34, y: effY + 8, w: w - 68, h: effH - 14 }, st.effect);
      if (r3.overflow) hasOverflow = true;
    }

    if (typoWarnEl && !sheetToggle.checked) {
      typoWarnEl.style.display = hasOverflow ? 'block' : 'none';
    }

    targetCtx.restore();
  }

  function render() {
    syncFieldVisibility();
    if (sheetToggle.checked) {
      const list = sheetCards.length > 0 ? sheetCards : [getCurrentCardState()];
      const perPage = 6;
      const totalPages = Math.max(1, Math.ceil(list.length / perPage));
      sheetPage = Math.min(sheetPage, totalPages - 1);
      const pageCards = list.slice(sheetPage * perPage, (sheetPage + 1) * perPage);

      canvas.width = 1800;
      canvas.height = 1240;
      ctx.fillStyle = '#f5f0e1';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const cols = 3, rows = 2;
      const slotW = 560, slotH = 580;
      const gapX = 30, gapY = 30;
      const startX = (canvas.width - (cols * slotW + (cols - 1) * gapX)) / 2;
      const startY = (canvas.height - (rows * slotH + (rows - 1) * gapY)) / 2;

      pageCards.forEach((c, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const isPortrait = c.template === 'remedy';
        const cw = isPortrait ? 400 : 560;
        const ch = isPortrait ? 600 : 420;
        const x = startX + col * (slotW + gapX) + (slotW - cw) / 2;
        const y = startY + row * (slotH + gapY) + (slotH - ch) / 2;
        drawSingleCard(ctx, c, x, y, cw, ch, c._img || null);
      });
    } else {
      const isPortrait = templateEl.value === 'remedy';
      canvas.width = isPortrait ? 512 : 720;
      canvas.height = isPortrait ? 768 : 540;
      drawSingleCard(ctx, getCurrentCardState(), 0, 0, canvas.width, canvas.height, artImg);
    }
  }

  function renderSheetList() {
    sheetListEl.innerHTML = '';
    sheetCards.forEach((c, idx) => {
      const div = document.createElement('div');
      div.className = 'sheet-item';
      div.innerHTML = `<span>${idx + 1}. ${c.title || 'Untitled'}</span><button data-idx="${idx}">✕</button>`;
      div.querySelector('button').addEventListener('click', () => {
        sheetCards.splice(idx, 1);
        renderSheetList();
        render();
      });
      sheetListEl.appendChild(div);
    });
  }

  // Register every UI listener exactly once
  [templateEl, themeEl, numberEl, titleEl, costEl, effectEl, sheetToggle].forEach((el) => {
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });

  if (builtinArtEl) {
    builtinArtEl.addEventListener('change', () => loadArtFromSrc(builtinArtEl.value));
  }

  document.getElementById('input-card-art').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => loadArtFromSrc(reader.result);
    reader.readAsDataURL(file);
  });

  document.getElementById('btn-clear-art').addEventListener('click', () => {
    if (builtinArtEl) builtinArtEl.value = '';
    loadArtFromSrc(null);
  });

  document.getElementById('btn-add-to-sheet').addEventListener('click', () => {
    const card = getCurrentCardState();
    card._img = artImg;
    sheetCards.push(card);
    renderSheetList();
    if (sheetToggle.checked) render();
  });

  document.getElementById('btn-clear-sheet').addEventListener('click', () => {
    sheetCards = [];
    sheetPage = 0;
    renderSheetList();
    if (sheetToggle.checked) render();
  });

  document.getElementById('btn-card-save-json').addEventListener('click', () => {
    const clean = sheetCards.map(({ _img, ...rest }) => rest);
    const blob = new Blob([JSON.stringify(clean, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'retrofit-deck.json';
    a.click();
  });

  document.getElementById('input-card-load-json').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const arr = JSON.parse(reader.result);
        if (Array.isArray(arr)) {
          sheetCards = arr.map((c) => {
            if (c.artDataUrl) {
              const img = new Image();
              img.onload = render;
              img.src = c.artDataUrl;
              c._img = img;
            }
            return c;
          });
          sheetPage = 0;
          renderSheetList();
          render();
        }
      } catch {
        alert('Invalid deck JSON file.');
      }
    };
    reader.readAsText(file);
  });

  document.getElementById('input-card-load-csv')?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const lines = reader.result.split(/\r?\n/);
      const imported = [];
      lines.forEach((line) => {
        if (!line.trim().startsWith('"')) return;
        const cols = parseCSVLine(line);
        if (cols.length < 8 || cols[0] === 'Card_ID') return;
        const [id, , title, colour, nuance, esc, , reward] = cols;
        const colLow = colour.toLowerCase();
        const theme = colLow.includes('teal') ? 'teal'
          : colLow.includes('orange') ? 'orange'
          : colLow.includes('purple') ? 'purple'
          : colLow.includes('blue') ? 'blue'
          : 'gold';
        imported.push({
          template: 'opportunity',
          theme,
          number: id,
          title,
          cost: '',
          effect: `${nuance ? nuance + ' | ' : ''}${esc}\nReward: ${reward}`,
          artDataUrl: null,
        });
      });
      if (imported.length > 0) {
        sheetCards = imported;
        sheetPage = 0;
        renderSheetList();
        sheetToggle.checked = true;
        render();
      } else {
        alert('No valid card rows found in CSV.');
      }
    };
    reader.readAsText(file);
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (!activeCardId) loadArtFromSrc(builtinArtEl ? builtinArtEl.value : null);
      else render();
    });
  } else {
    if (!activeCardId) loadArtFromSrc(builtinArtEl ? builtinArtEl.value : null);
  }

  const urlCardId = new URLSearchParams(window.location.search).get('card');
  if (urlCardId) {
    const targetCard = catalogueCards.find((c) => c.id === urlCardId);
    if (targetCard) openCardInEditor(targetCard);
  }

  return {
    exportPNG: () => {
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = sheetToggle.checked
        ? `retrofit-print-sheet-p${sheetPage + 1}.png`
        : `${titleEl.value.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'retrofit-card'}.png`;
      a.click();
    },
  };
}
