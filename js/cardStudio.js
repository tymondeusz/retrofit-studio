import { BUILTIN_CARDS } from './cardPresets.js';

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

  if (librarySelectEl) {
    BUILTIN_CARDS.forEach((c) => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.label;
      librarySelectEl.appendChild(opt);
    });
    librarySelectEl.addEventListener('change', () => {
      const card = BUILTIN_CARDS.find((c) => c.id === librarySelectEl.value);
      if (!card) return;
      templateEl.value = card.template;
      themeEl.value = card.theme;
      numberEl.value = card.number;
      titleEl.value = card.title;
      costEl.value = card.cost;
      effectEl.value = card.effect;
      if (builtinArtEl) builtinArtEl.value = card.artDataUrl || '';
      loadArtFromSrc(card.artDataUrl || null);
    });
  }

  let artImg = null;
  let artDataUrl = null;
  let artLoadToken = 0;
  let sheetCards = [];
  let sheetPage = 0;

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

  function getCurrentCardState() {
    return {
      template: templateEl.value,
      theme: themeEl.value,
      number: numberEl.value,
      title: titleEl.value,
      cost: costEl.value,
      effect: effectEl.value,
      artDataUrl,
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
    const t = THEMES[card.theme] || THEMES.gold;
    targetCtx.save();
    targetCtx.translate(x, y);

    targetCtx.fillStyle = t.bg;
    targetCtx.fillRect(0, 0, w, h);
    drawSunburst(targetCtx, w / 2, h * 0.36, w * 0.55, 24, t.ray);
    drawArtDecoFrame(targetCtx, w, h, t.border);

    if (card.template === 'remedy') {
      targetCtx.fillStyle = t.accent;
      targetCtx.font = '700 22px "Josefin Sans", Cinzel, sans-serif';
      targetCtx.textAlign = 'center';
      wrapText(targetCtx, card.title.toUpperCase(), w / 2, 38, w - 48, 24);

      const artX = 24, artY = 82, artW = w - 48, artH = h * 0.40;
      targetCtx.fillStyle = '#091520';
      targetCtx.fillRect(artX, artY, artW, artH);
      if (imgObj) {
        drawCoverImage(targetCtx, imgObj, artX, artY, artW, artH);
      } else {
        targetCtx.fillStyle = 'rgba(255,255,255,0.25)';
        targetCtx.font = '600 16px "Barlow Condensed", sans-serif';
        targetCtx.fillText('Upload Artwork', w / 2, artY + artH / 2);
      }
      targetCtx.strokeStyle = t.border;
      targetCtx.lineWidth = 2;
      targetCtx.strokeRect(artX, artY, artW, artH);

      // Dark integrated Cost & Sliders band (WA0018 style)
      const costY = artY + artH + 8;
      targetCtx.fillStyle = '#08121c';
      targetCtx.fillRect(24, costY, w - 48, 48);
      targetCtx.strokeStyle = '#d4af37';
      targetCtx.lineWidth = 1.5;
      targetCtx.strokeRect(24, costY, w - 48, 48);
      targetCtx.fillStyle = '#f3dc83';
      targetCtx.font = '700 16px "Barlow Condensed", sans-serif';
      wrapText(targetCtx, card.cost, w / 2, costY + 20, w - 60, 19);

      // Ivory Effect panel
      const effY = costY + 54;
      targetCtx.fillStyle = '#f5f0e1';
      targetCtx.fillRect(24, effY, w - 48, h - effY - 22);
      targetCtx.strokeStyle = t.border;
      targetCtx.strokeRect(24, effY, w - 48, h - effY - 22);
      targetCtx.fillStyle = '#111827';
      targetCtx.font = '600 17px "Barlow Condensed", sans-serif';
      wrapText(targetCtx, card.effect, w / 2, effY + 22, w - 60, 20);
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
        targetCtx.fillStyle = '#fff';
        targetCtx.font = '700 20px "Josefin Sans", sans-serif';
        targetCtx.textAlign = 'center';
        targetCtx.fillText(card.number || '16', w / 2, 33);
      } else {
        drawFacetedGem(targetCtx, 40, 38, 18, isChallenge ? '#9b2c2c' : t.badge, t.border);
      }

      targetCtx.fillStyle = isChallenge ? '#feb2b2' : t.accent;
      targetCtx.font = '700 24px "Josefin Sans", Cinzel, sans-serif';
      targetCtx.textAlign = 'center';
      targetCtx.fillText(card.title.toUpperCase(), w / 2, card.template === 'weather' ? 62 : 46, w - 104);

      const artX = 24, artY = 72, artW = w - 48, artH = h - 182;
      targetCtx.fillStyle = '#091520';
      targetCtx.fillRect(artX, artY, artW, artH);
      if (imgObj) {
        drawCoverImage(targetCtx, imgObj, artX, artY, artW, artH);
      } else {
        targetCtx.fillStyle = 'rgba(255,255,255,0.25)';
        targetCtx.font = '600 18px "Barlow Condensed", sans-serif';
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

      targetCtx.fillStyle = '#111827';
      targetCtx.font = '600 18px "Barlow Condensed", sans-serif';
      targetCtx.textAlign = 'center';
      wrapText(targetCtx, card.effect, w / 2, effY + 24, w - 68, 21);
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
        const ch = isPortrait ? 580 : 400;
        const x = startX + col * (slotW + gapX) + (slotW - cw) / 2;
        const y = startY + row * (slotH + gapY) + (slotH - ch) / 2;
        drawSingleCard(ctx, c, x, y, cw, ch, c._img || null);
      });
    } else {
      const isPortrait = templateEl.value === 'remedy';
      canvas.width = isPortrait ? 400 : 600;
      canvas.height = isPortrait ? 580 : 420;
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
      loadArtFromSrc(builtinArtEl ? builtinArtEl.value : null);
    });
  } else {
    loadArtFromSrc(builtinArtEl ? builtinArtEl.value : null);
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
