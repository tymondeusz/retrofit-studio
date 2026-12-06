export const FONT_REGISTRY = [
  { id: 'Libre Baskerville', label: 'Libre Baskerville (Serif)' },
  { id: 'Josefin Sans', label: 'Josefin Sans (Art Deco Display)' },
  { id: 'Barlow Condensed', label: 'Barlow Condensed (Body)' },
  { id: 'Georgia', label: 'Georgia (Serif)' },
  { id: 'system-ui', label: 'System Sans' },
];

export const DEFAULT_CARD_STYLES = {
  title: { font: 'Josefin Sans', size: 22, weight: '700', italic: false, underline: false, color: '#f3dc83', align: 'center', vAlign: 'middle', lineHeight: 1.15, letterSpacing: 0.5, fitMode: 'single-line-autofit', minSize: 14 },
  cost: { font: 'Barlow Condensed', size: 16, weight: '700', italic: false, underline: false, color: '#f3dc83', align: 'center', vAlign: 'middle', lineHeight: 1.2, letterSpacing: 0, fitMode: 'multiline-autofit', minSize: 10 },
  effect: { font: 'Barlow Condensed', size: 17, weight: '600', italic: false, underline: false, color: '#111827', align: 'center', vAlign: 'top', lineHeight: 1.22, letterSpacing: 0, fitMode: 'multiline-autofit', minSize: 10 },
  number: { font: 'Josefin Sans', size: 20, weight: '700', italic: false, underline: false, color: '#ffffff', align: 'center', vAlign: 'middle', lineHeight: 1, letterSpacing: 0, fitMode: 'single-line-autofit', minSize: 10 },
};

function tokenizeKeepingShortValues(para) {
  // Keep short pairs like "E +1", "Com -1", "1 AP", "£ -£500" together
  const protectedPara = para
    .replace(/\b(E|C|Com|AP)\s+([+\-−]?\d+)/g, '$1\u00A0$2')
    .replace(/(\d+)\s+(AP)\b/g, '$1\u00A0$2')
    .replace(/(£)\s+([+\-−]?£?\d+)/g, '$1\u00A0$2');
  return protectedPara.split(' ');
}

function measureWrappedLines(ctx, text, maxW, fontSize, s) {
  ctx.font = `${s.italic ? 'italic ' : ''}${s.weight || '600'} ${fontSize}px "${s.font}", Georgia, serif`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${s.letterSpacing || 0}px`;

  if (s.fitMode === 'single-line-autofit') {
    const single = (text || '').replace(/\s+/g, ' ').trim();
    return { lines: [single], maxLineW: ctx.measureText(single).width };
  }

  const lines = [];
  let maxLineW = 0;
  const paragraphs = (text || '').split('\n');
  paragraphs.forEach((para) => {
    const words = tokenizeKeepingShortValues(para);
    let line = '';
    for (let i = 0; i < words.length; i++) {
      const testLine = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(testLine).width > maxW && line) {
        lines.push(line);
        maxLineW = Math.max(maxLineW, ctx.measureText(line).width);
        line = words[i];
      } else {
        line = testLine;
      }
    }
    if (line || lines.length === 0) {
      lines.push(line);
      maxLineW = Math.max(maxLineW, ctx.measureText(line).width);
    }
  });
  return { lines, maxLineW };
}

export function drawFormattedText(ctx, text, box, style) {
  const s = { ...DEFAULT_CARD_STYLES.effect, ...style };
  const fitMode = s.fitMode || 'multiline-autofit';
  const minSize = s.minSize || Math.max(12, Math.round((s.size || 24) * 0.45));
  let fontSize = s.size || 24;

  ctx.save();
  ctx.fillStyle = s.color;
  ctx.textBaseline = 'top';

  let layout = measureWrappedLines(ctx, text, box.w, fontSize, { ...s, fitMode });
  let lh = fontSize * (s.lineHeight || 1.2);
  let totalH = layout.lines.length * lh;

  if (fitMode === 'single-line-autofit') {
    while ((layout.maxLineW > box.w || lh > box.h) && fontSize > minSize) {
      fontSize -= 2;
      layout = measureWrappedLines(ctx, text, box.w, fontSize, { ...s, fitMode });
      lh = fontSize * (s.lineHeight || 1.2);
      totalH = layout.lines.length * lh;
    }
  } else if (fitMode === 'multiline-autofit') {
    while ((totalH > box.h || layout.maxLineW > box.w) && fontSize > minSize) {
      fontSize -= 2;
      layout = measureWrappedLines(ctx, text, box.w, fontSize, { ...s, fitMode });
      lh = fontSize * (s.lineHeight || 1.2);
      totalH = layout.lines.length * lh;
    }
  }

  const overflow = totalH > box.h + 2 || layout.maxLineW > box.w + 2;

  let startY = box.y;
  if (s.vAlign === 'middle') startY = box.y + Math.max(0, (box.h - totalH) / 2);
  else if (s.vAlign === 'bottom') startY = box.y + Math.max(0, box.h - totalH);

  ctx.textAlign = s.align || 'center';
  const anchorX = s.align === 'left' ? box.x : (s.align === 'right' ? box.x + box.w : box.x + box.w / 2);

  // Render all lines completely (never silently discard lines)
  layout.lines.forEach((ln, idx) => {
    const ly = startY + idx * lh;
    ctx.fillText(ln, anchorX, ly);
    if (s.underline) {
      const w = ctx.measureText(ln).width;
      const ux = s.align === 'left' ? anchorX : (s.align === 'right' ? anchorX - w : anchorX - w / 2);
      ctx.fillRect(ux, ly + fontSize, w, 1.5);
    }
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
