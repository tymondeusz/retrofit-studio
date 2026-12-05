export const FONT_REGISTRY = [
  { id: 'Libre Baskerville', label: 'Libre Baskerville (Serif)' },
  { id: 'Josefin Sans', label: 'Josefin Sans (Art Deco Display)' },
  { id: 'Barlow Condensed', label: 'Barlow Condensed (Body)' },
  { id: 'Georgia', label: 'Georgia (Serif)' },
  { id: 'system-ui', label: 'System Sans' },
];

export const DEFAULT_CARD_STYLES = {
  title: { font: 'Josefin Sans', size: 22, weight: '700', italic: false, underline: false, color: '#f3dc83', align: 'center', vAlign: 'middle', lineHeight: 1.15, letterSpacing: 0.5 },
  cost: { font: 'Barlow Condensed', size: 16, weight: '700', italic: false, underline: false, color: '#f3dc83', align: 'center', vAlign: 'middle', lineHeight: 1.2, letterSpacing: 0 },
  effect: { font: 'Barlow Condensed', size: 17, weight: '600', italic: false, underline: false, color: '#111827', align: 'center', vAlign: 'top', lineHeight: 1.22, letterSpacing: 0 },
  number: { font: 'Josefin Sans', size: 20, weight: '700', italic: false, underline: false, color: '#ffffff', align: 'center', vAlign: 'middle', lineHeight: 1, letterSpacing: 0 },
};

export function drawFormattedText(ctx, text, box, style) {
  const s = { ...DEFAULT_CARD_STYLES.effect, ...style };
  const fontStr = `${s.italic ? 'italic ' : ''}${s.weight || '600'} ${s.size}px "${s.font}", sans-serif`;
  ctx.save();
  ctx.font = fontStr;
  ctx.fillStyle = s.color;
  ctx.textBaseline = 'top';
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${s.letterSpacing || 0}px`;

  const lines = [];
  const paragraphs = (text || '').split('\n');
  paragraphs.forEach((para) => {
    const words = para.split(' ');
    let line = '';
    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' ';
      if (ctx.measureText(testLine).width > box.w && i > 0) {
        lines.push(line.trim());
        line = words[i] + ' ';
      } else {
        line = testLine;
      }
    }
    lines.push(line.trim());
  });

  const lh = s.size * (s.lineHeight || 1.2);
  const totalH = lines.length * lh;
  const overflow = totalH > box.h;

  let startY = box.y;
  if (s.vAlign === 'middle') startY = box.y + Math.max(0, (box.h - totalH) / 2);
  else if (s.vAlign === 'bottom') startY = box.y + Math.max(0, box.h - totalH);

  ctx.textAlign = s.align || 'center';
  const anchorX = s.align === 'left' ? box.x : (s.align === 'right' ? box.x + box.w : box.x + box.w / 2);

  lines.forEach((ln, idx) => {
    const ly = startY + idx * lh;
    if (ly + lh <= box.y + box.h + 4) {
      ctx.fillText(ln, anchorX, ly);
      if (s.underline) {
        const w = ctx.measureText(ln).width;
        const ux = s.align === 'left' ? anchorX : (s.align === 'right' ? anchorX - w : anchorX - w / 2);
        ctx.fillRect(ux, ly + s.size, w, 1.5);
      }
    }
  });

  ctx.restore();
  return { overflow, totalH };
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
