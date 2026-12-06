import { tokenizeMixedParagraph, getResolvedSymbolImage } from './symbols.js';

export const FONT_REGISTRY = [
  { id: 'Libre Baskerville', label: 'Libre Baskerville (Serif)' },
  { id: 'Josefin Sans', label: 'Josefin Sans (Art Deco Display)' },
  { id: 'Barlow Condensed', label: 'Barlow Condensed (Body)' },
  { id: 'Georgia', label: 'Georgia (Serif)' },
  { id: 'system-ui', label: 'System Sans' },
];

export const DEFAULT_CARD_STYLES = {
  title: { font: 'Josefin Sans', size: 22, weight: '700', italic: false, underline: false, color: '#f3dc83', align: 'center', vAlign: 'middle', lineHeight: 1.15, letterSpacing: 0.5, fitMode: 'single-line-autofit', minSize: 14, padding: 0, paragraphSpacing: 0 },
  cost: { font: 'Barlow Condensed', size: 16, weight: '700', italic: false, underline: false, color: '#f3dc83', align: 'center', vAlign: 'middle', lineHeight: 1.2, letterSpacing: 0, fitMode: 'multiline-autofit', minSize: 10, padding: 0, paragraphSpacing: 0 },
  effect: { font: 'Barlow Condensed', size: 17, weight: '600', italic: false, underline: false, color: '#111827', align: 'center', vAlign: 'top', lineHeight: 1.22, letterSpacing: 0, fitMode: 'multiline-autofit', minSize: 10, padding: 0, paragraphSpacing: 0 },
  number: { font: 'Josefin Sans', size: 20, weight: '700', italic: false, underline: false, color: '#ffffff', align: 'center', vAlign: 'middle', lineHeight: 1, letterSpacing: 0, fitMode: 'single-line-autofit', minSize: 10, padding: 0, paragraphSpacing: 0 },
};

function measureUnitWidth(ctx, unit, fontSize, resolveAssetPath, onAssetLoad) {
  let w = 0;
  for (const atom of unit.atoms) {
    if (atom.type === 'symbol') {
      const img = getResolvedSymbolImage(atom.symbol, resolveAssetPath, onAssetLoad);
      if (img) {
        const aspect = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1;
        const iconH = fontSize * 1.08;
        w += iconH * aspect + fontSize * 0.12;
      } else {
        const fb = atom.symbol.fallbackText || atom.symbol.token || atom.symbol.name || '';
        w += ctx.measureText(fb).width;
      }
    } else {
      w += ctx.measureText(atom.text).width;
    }
  }
  return w;
}

function measureMixedLines(ctx, text, maxW, fontSize, s, resolveAssetPath, onAssetLoad) {
  ctx.font = `${s.italic ? 'italic ' : ''}${s.weight || '600'} ${fontSize}px "${s.font}", Georgia, serif`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${s.letterSpacing || 0}px`;

  if (s.fitMode === 'single-line-autofit') {
    const single = (text || '').replace(/\s+/g, ' ').trim();
    const units = tokenizeMixedParagraph(single);
    let lineW = 0;
    units.forEach((u) => {
      lineW += measureUnitWidth(ctx, u, fontSize, resolveAssetPath, onAssetLoad);
    });
    return { lines: [{ units, width: lineW, isParaEnd: false }], maxLineW: lineW, paraBreaks: 0 };
  }

  const lines = [];
  let maxLineW = 0;
  let paraBreaks = 0;
  const paragraphs = (text || '').split('\n');

  paragraphs.forEach((para, pIdx) => {
    const units = tokenizeMixedParagraph(para);
    let curUnits = [];
    let curW = 0;

    for (let i = 0; i < units.length; i++) {
      const u = units[i];
      if (u.isSpace && curUnits.length === 0) continue; // skip leading space on wrapped line
      const uw = measureUnitWidth(ctx, u, fontSize, resolveAssetPath, onAssetLoad);
      if (!u.isSpace && curUnits.length > 0 && curW + uw > maxW) {
        // Trim trailing space unit before pushing line
        while (curUnits.length > 0 && curUnits[curUnits.length - 1].isSpace) {
          const popped = curUnits.pop();
          curW -= measureUnitWidth(ctx, popped, fontSize, resolveAssetPath, onAssetLoad);
        }
        lines.push({ units: curUnits, width: curW, isParaEnd: false });
        maxLineW = Math.max(maxLineW, curW);
        curUnits = [u];
        curW = uw;
      } else {
        curUnits.push(u);
        curW += uw;
      }
    }

    while (curUnits.length > 0 && curUnits[curUnits.length - 1].isSpace) {
      const popped = curUnits.pop();
      curW -= measureUnitWidth(ctx, popped, fontSize, resolveAssetPath, onAssetLoad);
    }

    const isLastPara = pIdx === paragraphs.length - 1;
    lines.push({ units: curUnits, width: curW, isParaEnd: !isLastPara });
    if (!isLastPara) paraBreaks++;
    maxLineW = Math.max(maxLineW, curW);
  });

  return { lines, maxLineW, paraBreaks };
}

export function drawFormattedText(ctx, text, box, style, options = {}) {
  const s = { ...DEFAULT_CARD_STYLES.effect, ...style };
  const pad = typeof s.padding === 'number' ? s.padding : 0;
  const innerBox = {
    x: box.x + pad,
    y: box.y + pad,
    w: Math.max(10, box.w - pad * 2),
    h: Math.max(10, box.h - pad * 2),
  };

  const fitMode = s.fitMode || 'multiline-autofit';
  const minSize = s.minSize || Math.max(10, Math.round((s.size || 24) * 0.42));
  const paraSpacing = Number(s.paragraphSpacing) || 0;
  let fontSize = s.size || 24;

  const { resolveAssetPath = null, onAssetLoad = null } = options;

  ctx.save();
  ctx.fillStyle = s.color;
  ctx.textBaseline = 'top';

  const computeMetrics = (sz) => {
    const layout = measureMixedLines(ctx, text, innerBox.w, sz, { ...s, fitMode }, resolveAssetPath, onAssetLoad);
    const lh = sz * (s.lineHeight || 1.2);
    const totalH = layout.lines.length * lh + layout.paraBreaks * paraSpacing;
    return { layout, lh, totalH };
  };

  let { layout, lh, totalH } = computeMetrics(fontSize);

  if (fitMode === 'single-line-autofit') {
    while ((layout.maxLineW > innerBox.w || lh > innerBox.h) && fontSize > minSize) {
      fontSize = Math.max(minSize, fontSize - 2);
      ({ layout, lh, totalH } = computeMetrics(fontSize));
      if (fontSize === minSize) break;
    }
  } else if (fitMode === 'multiline-autofit') {
    while ((totalH > innerBox.h || layout.maxLineW > innerBox.w) && fontSize > minSize) {
      fontSize = Math.max(minSize, fontSize - 2);
      ({ layout, lh, totalH } = computeMetrics(fontSize));
      if (fontSize === minSize) break;
    }
  }

  // Ensure ctx.font is set to final fitted fontSize
  ctx.font = `${s.italic ? 'italic ' : ''}${s.weight || '600'} ${fontSize}px "${s.font}", Georgia, serif`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${s.letterSpacing || 0}px`;
  ctx.textAlign = 'left';

  const overflow = totalH > innerBox.h + 2 || layout.maxLineW > innerBox.w + 2;

  let curY = innerBox.y;
  if (s.vAlign === 'middle') curY = innerBox.y + Math.max(0, (innerBox.h - totalH) / 2);
  else if (s.vAlign === 'bottom') curY = innerBox.y + Math.max(0, innerBox.h - totalH);

  // Render all lines completely (never silently discard lines)
  layout.lines.forEach((ln) => {
    let curX = innerBox.x;
    if (s.align === 'center') curX = innerBox.x + (innerBox.w - ln.width) / 2;
    else if (s.align === 'right') curX = innerBox.x + innerBox.w - ln.width;

    const lineStartX = curX;
    ln.units.forEach((u) => {
      u.atoms.forEach((atom) => {
        if (atom.type === 'symbol') {
          const img = getResolvedSymbolImage(atom.symbol, resolveAssetPath, onAssetLoad);
          if (img) {
            const aspect = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1;
            const iconH = fontSize * 1.08;
            const iconW = iconH * aspect;
            const iconY = curY + (lh - iconH) / 2 - fontSize * 0.04;
            ctx.drawImage(img, curX, iconY, iconW, iconH);
            curX += iconW + fontSize * 0.12;
          } else {
            const fb = atom.symbol.fallbackText || atom.symbol.token || atom.symbol.name || '';
            ctx.fillStyle = s.color;
            ctx.fillText(fb, curX, curY);
            curX += ctx.measureText(fb).width;
          }
        } else {
          ctx.fillStyle = s.color;
          ctx.fillText(atom.text, curX, curY);
          curX += ctx.measureText(atom.text).width;
        }
      });
    });

    if (s.underline && ln.width > 0) {
      ctx.fillStyle = s.color;
      ctx.fillRect(lineStartX, curY + fontSize, ln.width, Math.max(1.5, fontSize * 0.06));
    }

    curY += lh + (ln.isParaEnd ? paraSpacing : 0);
  });

  ctx.restore();
  return { overflow, totalH, fittedSize: fontSize };
}

export function drawBadgeText(ctx, text, box, style) {
  const s = { ...DEFAULT_CARD_STYLES.number, ...style };
  const label = String(text || '').trim();
  if (!label) return { overflow: false, totalH: 0 };

  const pad = Math.min(box.w, box.h) * 0.14;
  const maxW = Math.max(10, box.w - pad * 2);
  let fontSize = s.size || 76;

  ctx.save();
  ctx.fillStyle = s.color || '#fae9c3';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  while (fontSize > 14) {
    ctx.font = `${s.italic ? 'italic ' : ''}${s.weight || '700'} ${fontSize}px "${s.font}", Georgia, serif`;
    if (ctx.measureText(label).width <= maxW) break;
    fontSize -= 2;
  }

  ctx.fillText(label, box.x + box.w / 2, box.y + box.h / 2 + fontSize * 0.04);
  ctx.restore();
  return { overflow: false, totalH: fontSize };
}
