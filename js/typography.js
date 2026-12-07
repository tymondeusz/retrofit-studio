import { tokenizeMixedParagraph, getResolvedSymbolImage } from './symbols.js';

export const FONT_REGISTRY = [
  { id: 'Libre Baskerville', label: 'Libre Baskerville (Serif)' },
  { id: 'Josefin Sans', label: 'Josefin Sans (Art Deco Display)' },
  { id: 'Barlow Condensed', label: 'Barlow Condensed (Body)' },
  { id: 'Georgia', label: 'Georgia (Serif)' },
  { id: 'system-ui', label: 'System Sans' },
];

export const DEFAULT_CARD_STYLES = {
  title: { font: 'Josefin Sans', size: 22, weight: '700', italic: false, underline: false, color: '#f3dc83', align: 'center', vAlign: 'middle', lineHeight: 1.15, letterSpacing: 0.5, fitMode: 'single-line-autofit', minSize: 14, padding: 0, paragraphSpacing: 0, richHierarchy: false, inlinePills: false, textTransform: 'none' },
  cost: { font: 'Barlow Condensed', size: 16, weight: '700', italic: false, underline: false, color: '#f3dc83', align: 'center', vAlign: 'middle', lineHeight: 1.2, letterSpacing: 0, fitMode: 'multiline-autofit', minSize: 10, padding: 0, paragraphSpacing: 0, richHierarchy: false, inlinePills: false, textTransform: 'none' },
  effect: { font: 'Barlow Condensed', size: 17, weight: '600', italic: false, underline: false, color: '#111827', align: 'center', vAlign: 'middle', lineHeight: 1.22, letterSpacing: 0, fitMode: 'multiline-autofit', minSize: 10, padding: 0, paragraphSpacing: 0, richHierarchy: true, inlinePills: true, textTransform: 'none' },
  number: { font: 'Josefin Sans', size: 20, weight: '700', italic: false, underline: false, color: '#ffffff', align: 'center', vAlign: 'middle', lineHeight: 1, letterSpacing: 0, fitMode: 'single-line-autofit', minSize: 10, padding: 0, paragraphSpacing: 0, richHierarchy: false, inlinePills: false, textTransform: 'none' },
};

function makeFontStr(font, weight, italic, size) {
  return `${italic ? 'italic ' : ''}${weight || '400'} ${size}px "${font}", Georgia, serif`;
}

function shouldRenderAsPill(sym, s) {
  if (!sym || s.inlinePills === false) return false;
  return sym.category === 'solution-tag' || sym.category === 'role';
}

function getPillLabel(sym) {
  const raw = sym.fallbackText || sym.token || sym.name || '';
  if (sym.category === 'solution-tag' && raw.startsWith('[') && raw.endsWith(']')) {
    return raw.slice(1, -1);
  }
  return raw;
}

function measureAtomWidth(ctx, atom, fontSize, s, bodyWeight, resolveAssetPath, onAssetLoad) {
  if (atom.type === 'symbol') {
    const img = getResolvedSymbolImage(atom.symbol, resolveAssetPath, onAssetLoad, s.symbolVariant);
    if (img) {
      const aspect = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1;
      const iconH = fontSize * 1.08;
      return iconH * aspect + fontSize * 0.12;
    }
    if (shouldRenderAsPill(atom.symbol, s)) {
      const label = getPillLabel(atom.symbol);
      const pillFontSize = Math.max(10, Math.round(fontSize * 0.84));
      ctx.font = `700 ${pillFontSize}px "Barlow Condensed", sans-serif`;
      const tw = ctx.measureText(label).width;
      const padX = Math.round(fontSize * 0.26);
      ctx.font = makeFontStr(s.font, bodyWeight, s.italic, fontSize);
      return tw + padX * 2 + fontSize * 0.12;
    }
    const fb = atom.symbol.fallbackText || atom.symbol.token || atom.symbol.name || '';
    const wgt = (s.richHierarchy && atom.boldFallback) ? '700' : bodyWeight;
    ctx.font = makeFontStr(s.font, wgt, s.italic, fontSize);
    const w = ctx.measureText(fb).width;
    ctx.font = makeFontStr(s.font, bodyWeight, s.italic, fontSize);
    return w;
  }

  const isBoldAtom = s.richHierarchy && (atom.type === 'label' || atom.type === 'value');
  const wgt = isBoldAtom ? '700' : bodyWeight;
  ctx.font = makeFontStr(s.font, wgt, s.italic, fontSize);
  const w = ctx.measureText(atom.text).width;
  ctx.font = makeFontStr(s.font, bodyWeight, s.italic, fontSize);
  return w;
}

function measureUnitWidth(ctx, unit, fontSize, s, bodyWeight, resolveAssetPath, onAssetLoad) {
  let w = 0;
  for (const atom of unit.atoms) {
    w += measureAtomWidth(ctx, atom, fontSize, s, bodyWeight, resolveAssetPath, onAssetLoad);
  }
  return w;
}

function measureMixedLines(ctx, text, maxW, fontSize, s, bodyWeight, resolveAssetPath, onAssetLoad) {
  ctx.font = makeFontStr(s.font, bodyWeight, s.italic, fontSize);
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${s.letterSpacing || 0}px`;

  if (s.fitMode === 'single-line-autofit') {
    const single = (text || '').replace(/\s+/g, ' ').trim();
    const units = tokenizeMixedParagraph(single);
    let lineW = 0;
    units.forEach((u) => {
      lineW += measureUnitWidth(ctx, u, fontSize, s, bodyWeight, resolveAssetPath, onAssetLoad);
    });
    return { lines: [{ units, width: lineW, isParaEnd: false, hasDividerAbove: false }], maxLineW: lineW, paraBreaks: 0, dividerCount: 0 };
  }

  const lines = [];
  let maxLineW = 0;
  let paraBreaks = 0;
  let dividerCount = 0;
  const paragraphs = (text || '').split('\n');

  paragraphs.forEach((para, pIdx) => {
    const trimmed = para.trim();
    const wantsDivider = Boolean(
      s.richHierarchy &&
      s.sectionDividers !== false &&
      pIdx > 0 &&
      /^(Match:|Shocks:)/.test(trimmed)
    );

    const units = tokenizeMixedParagraph(para);
    let curUnits = [];
    let curW = 0;
    let firstLineOfPara = true;

    for (let i = 0; i < units.length; i++) {
      const u = units[i];
      if (u.isSpace && curUnits.length === 0) continue;
      const uw = measureUnitWidth(ctx, u, fontSize, s, bodyWeight, resolveAssetPath, onAssetLoad);
      if (!u.isSpace && curUnits.length > 0 && curW + uw > maxW) {
        while (curUnits.length > 0 && curUnits[curUnits.length - 1].isSpace) {
          const popped = curUnits.pop();
          curW -= measureUnitWidth(ctx, popped, fontSize, s, bodyWeight, resolveAssetPath, onAssetLoad);
        }
        const addDiv = firstLineOfPara && wantsDivider;
        if (addDiv) dividerCount++;
        lines.push({ units: curUnits, width: curW, isParaEnd: false, hasDividerAbove: addDiv });
        firstLineOfPara = false;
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
      curW -= measureUnitWidth(ctx, popped, fontSize, s, bodyWeight, resolveAssetPath, onAssetLoad);
    }

    const isLastPara = pIdx === paragraphs.length - 1;
    const addDiv = firstLineOfPara && wantsDivider;
    if (addDiv) dividerCount++;
    lines.push({ units: curUnits, width: curW, isParaEnd: !isLastPara, hasDividerAbove: addDiv });
    if (!isLastPara) paraBreaks++;
    maxLineW = Math.max(maxLineW, curW);
  });

  return { lines, maxLineW, paraBreaks, dividerCount };
}

export function drawFormattedText(ctx, rawText, box, style, options = {}) {
  const s = { ...DEFAULT_CARD_STYLES.effect, ...style };
  const text = s.textTransform === 'uppercase' ? String(rawText || '').toUpperCase() : String(rawText || '');

  const padX = s.paddingX !== undefined ? Number(s.paddingX) : (typeof s.padding === 'number' ? s.padding : 0);
  const padY = s.paddingY !== undefined ? Number(s.paddingY) : (typeof s.padding === 'number' ? s.padding : 0);
  const innerBox = {
    x: box.x + padX,
    y: box.y + padY,
    w: Math.max(10, box.w - padX * 2),
    h: Math.max(10, box.h - padY * 2),
  };

  const fitMode = s.fitMode || 'multiline-autofit';
  const minSize = s.minSize || Math.max(10, Math.round((s.size || 24) * 0.42));
  const paraSpacing = Number(s.paragraphSpacing) || 0;
  // When richHierarchy is active (and weight wasn't explicitly overridden by user), use Regular 400 for body prose
  const bodyWeight = (s.richHierarchy && !s._explicitWeight) ? '400' : String(s.weight || '600');
  let fontSize = s.size || 24;

  const { resolveAssetPath = null, onAssetLoad = null } = options;

  ctx.save();
  ctx.fillStyle = s.color;
  ctx.textBaseline = 'top';

  const computeMetrics = (sz) => {
    const layout = measureMixedLines(ctx, text, innerBox.w, sz, { ...s, fitMode }, bodyWeight, resolveAssetPath, onAssetLoad);
    const lh = sz * (s.lineHeight || 1.2);
    const divGap = Math.round(sz * 0.42);
    const totalH = layout.lines.length * lh + layout.paraBreaks * paraSpacing + layout.dividerCount * divGap;
    return { layout, lh, divGap, totalH };
  };

  let { layout, lh, divGap, totalH } = computeMetrics(fontSize);

  if (fitMode === 'single-line-autofit') {
    while ((layout.maxLineW > innerBox.w || lh > innerBox.h) && fontSize > minSize) {
      fontSize = Math.max(minSize, fontSize - 2);
      ({ layout, lh, divGap, totalH } = computeMetrics(fontSize));
      if (fontSize === minSize) break;
    }
  } else if (fitMode === 'multiline-autofit') {
    while ((totalH > innerBox.h || layout.maxLineW > innerBox.w) && fontSize > minSize) {
      fontSize = Math.max(minSize, fontSize - 2);
      ({ layout, lh, divGap, totalH } = computeMetrics(fontSize));
      if (fontSize === minSize) break;
    }
  }

  if ('letterSpacing' in ctx) ctx.letterSpacing = `${s.letterSpacing || 0}px`;
  ctx.textAlign = 'left';

  const overflow = totalH > innerBox.h + 2 || layout.maxLineW > innerBox.w + 2;

  let curY = innerBox.y;
  if (s.vAlign === 'middle') curY = innerBox.y + Math.max(0, (innerBox.h - totalH) / 2);
  else if (s.vAlign === 'bottom') curY = innerBox.y + Math.max(0, innerBox.h - totalH);

  // Render all lines completely (never silently discard lines)
  layout.lines.forEach((ln) => {
    if (ln.hasDividerAbove && divGap > 0) {
      const ruleY = curY + divGap * 0.46;
      const ruleW = innerBox.w * 0.54;
      const rx1 = innerBox.x + (innerBox.w - ruleW) / 2;
      const rx2 = rx1 + ruleW;
      const midX = innerBox.x + innerBox.w / 2;
      const dSize = Math.max(2.5, fontSize * 0.11);

      ctx.save();
      ctx.strokeStyle = s.dividerColor || 'rgba(132, 96, 46, 0.48)';
      ctx.lineWidth = Math.max(1, fontSize * 0.045);
      ctx.beginPath();
      ctx.moveTo(rx1, ruleY);
      ctx.lineTo(midX - dSize * 2.2, ruleY);
      ctx.moveTo(midX + dSize * 2.2, ruleY);
      ctx.lineTo(rx2, ruleY);
      ctx.stroke();

      ctx.fillStyle = s.dividerColor || 'rgba(132, 96, 46, 0.68)';
      ctx.beginPath();
      ctx.moveTo(midX, ruleY - dSize);
      ctx.lineTo(midX + dSize, ruleY);
      ctx.lineTo(midX, ruleY + dSize);
      ctx.lineTo(midX - dSize, ruleY);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      curY += divGap;
    }

    let curX = innerBox.x;
    if (s.align === 'center') curX = innerBox.x + (innerBox.w - ln.width) / 2;
    else if (s.align === 'right') curX = innerBox.x + innerBox.w - ln.width;

    const lineStartX = curX;
    ln.units.forEach((u) => {
      u.atoms.forEach((atom) => {
        if (atom.type === 'symbol') {
          const img = getResolvedSymbolImage(atom.symbol, resolveAssetPath, onAssetLoad, s.symbolVariant);
          if (img) {
            const aspect = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1;
            const iconH = fontSize * 1.08;
            const iconW = iconH * aspect;
            const iconY = curY + (lh - iconH) / 2 - fontSize * 0.04;
            ctx.drawImage(img, curX, iconY, iconW, iconH);
            curX += iconW + fontSize * 0.12;
          } else if (shouldRenderAsPill(atom.symbol, s)) {
            const label = getPillLabel(atom.symbol);
            const pillFontSize = Math.max(10, Math.round(fontSize * 0.84));
            const padPillX = Math.round(fontSize * 0.26);
            const pillH = Math.round(fontSize * 1.04);
            const pillY = curY + (lh - pillH) / 2 - fontSize * 0.02;

            ctx.save();
            ctx.font = `700 ${pillFontSize}px "Barlow Condensed", sans-serif`;
            if ('letterSpacing' in ctx) ctx.letterSpacing = '0.3px';
            const tw = ctx.measureText(label).width;
            const pillW = tw + padPillX * 2;
            const rx = Math.max(3, Math.round(fontSize * 0.15));

            const isRole = atom.symbol.category === 'role';
            ctx.fillStyle = isRole ? 'rgba(214, 164, 78, 0.24)' : 'rgba(13, 31, 48, 0.09)';
            ctx.strokeStyle = isRole ? '#84602e' : (atom.symbol.color || '#4a5568');
            ctx.lineWidth = Math.max(1.2, fontSize * 0.045);

            ctx.beginPath();
            ctx.roundRect(curX + fontSize * 0.04, pillY, pillW, pillH, rx);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = s.color;
            ctx.textBaseline = 'middle';
            ctx.fillText(label, curX + fontSize * 0.04 + padPillX, pillY + pillH / 2 + pillFontSize * 0.04);
            ctx.restore();

            curX += pillW + fontSize * 0.12;
          } else {
            const fb = atom.symbol.fallbackText || atom.symbol.token || atom.symbol.name || '';
            const wgt = (s.richHierarchy && atom.boldFallback) ? '700' : bodyWeight;
            ctx.font = makeFontStr(s.font, wgt, s.italic, fontSize);
            ctx.fillStyle = s.color;
            ctx.fillText(fb, curX, curY);
            curX += ctx.measureText(fb).width;
          }
        } else {
          const isBoldAtom = s.richHierarchy && (atom.type === 'label' || atom.type === 'value');
          const wgt = isBoldAtom ? '700' : bodyWeight;
          ctx.font = makeFontStr(s.font, wgt, s.italic, fontSize);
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
