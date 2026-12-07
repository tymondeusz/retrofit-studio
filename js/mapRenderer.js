import {
  SURFACE_MATERIALS,
  WALL_MATERIALS,
  GAMEPLAY_ELEMENTS,
  getAssetImage,
  getSceneAssetById,
  getWallMaterial,
} from './assets.js';
import {
  EPS,
  getWallMetrics,
  getWallOpenings,
  getWallSolidSpans,
} from './mapGeometry.js';

export const BOARD_W = 1280;
export const BOARD_H = 720;
export const PAD_X = 76;
export const PAD_Y = 78; // 720 - 156 = 564 = 6 * 94 -> exact isotropic 94x94 px square tiles!
export const CELL_SIZE = 94;
export const ROW_LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function getRowLabel(r) {
  if (r < ROW_LABELS.length) return ROW_LABELS[r];
  const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (r < 26) return alpha[r];
  return `${alpha[Math.floor(r / 26) - 1]}${alpha[r % 26]}`;
}

export function getBoardMetrics(mapDoc) {
  const rows = Math.max(2, Number(mapDoc?.rows) || 6);
  const cols = Math.max(2, Number(mapDoc?.cols) || 12);
  const padX = Number(mapDoc?.presentation?.padX) || PAD_X;
  const padY = Number(mapDoc?.presentation?.padY) || PAD_Y;
  const cellSize = Number(mapDoc?.presentation?.cellSize) || CELL_SIZE;
  return {
    rows,
    cols,
    padX,
    padY,
    cellSize,
    boardW: padX * 2 + cols * cellSize,
    boardH: padY * 2 + rows * cellSize,
  };
}

export function worldToBoardPx(tx, ty, metrics = null) {
  const padX = metrics?.padX ?? PAD_X;
  const padY = metrics?.padY ?? PAD_Y;
  const cs = metrics?.cellSize ?? CELL_SIZE;
  return {
    x: padX + tx * cs,
    y: padY + ty * cs,
  };
}

export function boardPxToWorld(bx, by, metrics = null) {
  const padX = metrics?.padX ?? PAD_X;
  const padY = metrics?.padY ?? PAD_Y;
  const cs = metrics?.cellSize ?? CELL_SIZE;
  return {
    tx: (bx - padX) / cs,
    ty: (by - padY) / cs,
  };
}

export function canvasPxToWorld(canvasX, canvasY, camera = { zoom: 1, panX: 0, panY: 0 }, metrics = null) {
  const bw = metrics?.boardW ?? BOARD_W;
  const bh = metrics?.boardH ?? BOARD_H;
  const z = camera?.zoom || 1;
  const px = camera?.panX || 0;
  const py = camera?.panY || 0;
  const bx = (canvasX - bw / 2 - px) / z + bw / 2;
  const by = (canvasY - bh / 2 - py) / z + bh / 2;
  return boardPxToWorld(bx, by, metrics);
}

export function worldToCanvasPx(tx, ty, camera = { zoom: 1, panX: 0, panY: 0 }, metrics = null) {
  const bw = metrics?.boardW ?? BOARD_W;
  const bh = metrics?.boardH ?? BOARD_H;
  const { x: bx, y: by } = worldToBoardPx(tx, ty, metrics);
  const z = camera?.zoom || 1;
  const px = camera?.panX || 0;
  const py = camera?.panY || 0;
  return {
    x: (bx - bw / 2) * z + bw / 2 + px,
    y: (by - bh / 2) * z + bh / 2 + py,
  };
}

export function eventToWorld(e, canvas, camera = { zoom: 1, panX: 0, panY: 0 }, metrics = null) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / Math.max(1, rect.width);
  const scaleY = canvas.height / Math.max(1, rect.height);
  const canvasX = (e.clientX - rect.left) * scaleX;
  const canvasY = (e.clientY - rect.top) * scaleY;
  const { tx, ty } = canvasPxToWorld(canvasX, canvasY, camera, metrics);
  return { tx, ty, canvasX, canvasY };
}

function drawTerrainPattern(ctx, terrainId, x, y, s) {
  const mat = SURFACE_MATERIALS.find((t) => t.id === terrainId) || SURFACE_MATERIALS[0];
  ctx.fillStyle = mat.color;
  ctx.fillRect(x, y, s, s);

  if (terrainId === 'floor_kitchen') {
    ctx.strokeStyle = 'rgba(44, 122, 123, 0.18)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x + (s / 4) * i, y);
      ctx.lineTo(x + (s / 4) * i, y + s);
      ctx.moveTo(x, y + (s / 4) * i);
      ctx.lineTo(x + s, y + (s / 4) * i);
      ctx.stroke();
    }
  } else if (terrainId === 'floor_hall') {
    ctx.strokeStyle = 'rgba(140, 98, 57, 0.28)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 6, y + 6, s - 12, s - 12);
    ctx.beginPath();
    ctx.moveTo(x + s / 2, y + 6);
    ctx.lineTo(x + s - 6, y + s / 2);
    ctx.lineTo(x + s / 2, y + s - 6);
    ctx.lineTo(x + 6, y + s / 2);
    ctx.closePath();
    ctx.stroke();
  } else if (terrainId === 'floor_wood') {
    ctx.strokeStyle = 'rgba(140, 98, 57, 0.13)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x, y + (s / 4) * i);
      ctx.lineTo(x + s, y + (s / 4) * i);
      ctx.stroke();
    }
  } else if (terrainId === 'street') {
    ctx.strokeStyle = 'rgba(74, 85, 104, 0.22)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 4, y + 4, s - 8, s / 2 - 6);
    ctx.strokeRect(x + 4, y + s / 2 + 2, s - 8, s / 2 - 6);
  } else if (terrainId === 'hedge') {
    ctx.fillStyle = '#38761d';
    ctx.globalAlpha = 0.32;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(x + s * (0.25 + i * 0.25), y + s * 0.35, 8, 0, Math.PI * 2);
      ctx.arc(x + s * (0.25 + i * 0.25), y + s * 0.7, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (terrainId === 'garden_path') {
    ctx.strokeStyle = 'rgba(113, 128, 150, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + s * 0.2, y);
    ctx.quadraticCurveTo(x + s * 0.8, y + s * 0.5, x + s * 0.3, y + s);
    ctx.stroke();
  } else if (terrainId === 'garden') {
    ctx.fillStyle = 'rgba(47, 133, 90, 0.22)';
    ctx.beginPath();
    ctx.arc(x + s * 0.28, y + s * 0.3, 9, 0, Math.PI * 2);
    ctx.arc(x + s * 0.72, y + s * 0.68, 11, 0, Math.PI * 2);
    ctx.fill();
  } else if (terrainId === 'roof') {
    ctx.strokeStyle = 'rgba(60, 64, 72, 0.22)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(x + (s / 5) * i, y);
      ctx.lineTo(x + (s / 5) * i, y + s);
      ctx.stroke();
    }
  }
}

function drawBayAssemblyFloorUnderlays(ctx, mapDoc) {
  (mapDoc.assemblies || []).forEach((asm) => {
    if (asm.kind !== 'bay_window' || !Array.isArray(asm.wallIds) || asm.wallIds.length < 3) return;
    const w0 = mapDoc.walls.find((w) => w.id === asm.wallIds[0]);
    const w1 = mapDoc.walls.find((w) => w.id === asm.wallIds[1]);
    const w2 = mapDoc.walls.find((w) => w.id === asm.wallIds[2]);
    if (!w0 || !w1 || !w2) return;

    // Sample interior floor color slightly inward (-outwardDir * normal) from bay base centre
    const nx = -(asm.uy || 0) * (asm.outwardDir || 1);
    const ny = (asm.ux || 1) * (asm.outwardDir || 1);
    const sampleC = Math.max(0, Math.min(mapDoc.cols - 1, Math.floor((asm.cx || 0) - nx * 0.35)));
    const sampleR = Math.max(0, Math.min(mapDoc.rows - 1, Math.floor((asm.cy || 0) - ny * 0.35)));
    const interiorTerrain = mapDoc.grid?.[sampleR]?.[sampleC]?.terrain || 'floor_wood';
    const mat = SURFACE_MATERIALS.find((t) => t.id === interiorTerrain) || SURFACE_MATERIALS[0];

    const p0 = worldToBoardPx(w0.x1, w0.y1);
    const p1 = worldToBoardPx(w0.x2, w0.y2);
    const p2 = worldToBoardPx(w1.x2, w1.y2);
    const p3 = worldToBoardPx(w2.x2, w2.y2);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.closePath();
    ctx.fillStyle = mat.color || '#f4ebd9';
    ctx.fill();
    ctx.restore();
  });
}

function drawSingleWallSpan(ctx, wall, m, span, isGhost = false) {
  const mat = getWallMaterial(wall.type);
  const thickPx = Math.max(4, (wall.thickness || mat.thickness || 0.1) * CELL_SIZE);
  const sx1 = PAD_X + (wall.x1 + m.ux * span.start) * CELL_SIZE;
  const sy1 = PAD_Y + (wall.y1 + m.uy * span.start) * CELL_SIZE;
  const sx2 = PAD_X + (wall.x1 + m.ux * span.end) * CELL_SIZE;
  const sy2 = PAD_Y + (wall.y1 + m.uy * span.end) * CELL_SIZE;
  const segLenPx = Math.hypot(sx2 - sx1, sy2 - sy1);
  if (segLenPx < 0.5) return;

  ctx.save();
  if (isGhost) ctx.globalAlpha = 0.72;

  if (wall.type === 'wall_dashed') {
    ctx.strokeStyle = mat.color;
    ctx.lineWidth = Math.max(2.5, thickPx * 0.55);
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(sx1, sy1);
    ctx.lineTo(sx2, sy2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  ctx.translate(sx1, sy1);
  ctx.rotate(m.angleRad);

  // Main wall body (butt-ended at opening jambs; rounded corner join caps only at true wall endpoints)
  ctx.fillStyle = mat.color;
  ctx.fillRect(0, -thickPx / 2, segLenPx, thickPx);

  if (span.atWallStart) {
    ctx.beginPath();
    ctx.arc(0, 0, thickPx / 2, 0, Math.PI * 2);
    ctx.fill();
  }
  if (span.atWallEnd) {
    ctx.beginPath();
    ctx.arc(segLenPx, 0, thickPx / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Party wall double-leaf Art Deco gold core line
  if (wall.type === 'wall_party') {
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(0, -1.1, segLenPx, 2.2);
  } else {
    // Crisp architectural edge definition
    ctx.strokeStyle = 'rgba(8, 16, 25, 0.55)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(0, -thickPx / 2);
    ctx.lineTo(segLenPx, -thickPx / 2);
    ctx.moveTo(0, thickPx / 2);
    ctx.lineTo(segLenPx, thickPx / 2);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawOpeningElement(ctx, opening, hostWall, { isSelected = false, isGhost = false, isInvalid = false } = {}) {
  const m = getWallMetrics(hostWall);
  if (m.length < EPS) return;

  const mat = getWallMaterial(hostWall.type);
  const thickPx = Math.max(5, (hostWall.thickness || mat.thickness || 0.1) * CELL_SIZE);
  const widthPx = Math.max(10, opening.width * CELL_SIZE);
  const cx = PAD_X + (hostWall.x1 + m.ux * opening.offset) * CELL_SIZE;
  const cy = PAD_Y + (hostWall.y1 + m.uy * opening.offset) * CELL_SIZE;

  ctx.save();
  if (isGhost) ctx.globalAlpha = 0.85;
  ctx.translate(cx, cy);
  ctx.rotate(m.angleRad);

  if (isInvalid) {
    ctx.fillStyle = 'rgba(229, 62, 62, 0.38)';
    ctx.strokeStyle = '#fc8181';
    ctx.lineWidth = 2;
    ctx.fillRect(-widthPx / 2, -thickPx * 0.9, widthPx, thickPx * 1.8);
    ctx.strokeRect(-widthPx / 2, -thickPx * 0.9, widthPx, thickPx * 1.8);
    ctx.restore();
    return;
  }

  if (opening.type === 'window') {
    const sillDir = opening.sillSide === -1 ? -1 : 1;
    // Projecting exterior stone sill
    ctx.fillStyle = '#e2dfd7';
    ctx.strokeStyle = '#1b3650';
    ctx.lineWidth = 1;
    const sillY = sillDir > 0 ? thickPx * 0.35 : -thickPx * 0.72;
    ctx.fillRect(-widthPx / 2 - 1.5, sillY, widthPx + 3, thickPx * 0.37);
    ctx.strokeRect(-widthPx / 2 - 1.5, sillY, widthPx + 3, thickPx * 0.37);

    // Glazed sash frame inside interrupted wall opening
    ctx.fillStyle = 'rgba(179, 224, 252, 0.88)';
    ctx.fillRect(-widthPx / 2, -thickPx / 2, widthPx, thickPx);
    ctx.strokeStyle = '#14293d';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(-widthPx / 2, -thickPx / 2, widthPx, thickPx);

    // Timber jambs & central sash mullion + double glazing line
    const jambW = Math.min(4, widthPx * 0.09);
    ctx.fillStyle = '#f5f0e1';
    ctx.fillRect(-widthPx / 2, -thickPx / 2, jambW, thickPx);
    ctx.fillRect(widthPx / 2 - jambW, -thickPx / 2, jambW, thickPx);
    ctx.fillRect(-1.1, -thickPx / 2, 2.2, thickPx);

    ctx.strokeStyle = '#2b6cb0';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-widthPx / 2 + jambW, 0);
    ctx.lineTo(widthPx / 2 - jambW, 0);
    ctx.stroke();
  } else if (opening.type === 'door') {
    // Timber doorframe jamb stops at either side of the interrupted wall gap
    const jambW = 3.2;
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(-widthPx / 2, -thickPx / 2 - 0.8, jambW, thickPx + 1.6);
    ctx.fillRect(widthPx / 2 - jambW, -thickPx / 2 - 0.8, jambW, thickPx + 1.6);

    // Subtle threshold sill line
    ctx.strokeStyle = 'rgba(107, 68, 35, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-widthPx / 2, 0);
    ctx.lineTo(widthPx / 2, 0);
    ctx.stroke();

    // Door leaf & quarter-circle swing arc
    const leafLen = Math.max(8, widthPx - jambW * 2);
    const leafThick = 3.6;
    const openDir = opening.openDir === -1 ? -1 : 1; // +1 = local +y, -1 = local -y
    const hingeAtStart = opening.hingeSide !== 'end';
    const hx = hingeAtStart ? -widthPx / 2 + jambW : widthPx / 2 - jambW;
    const hy = (openDir * thickPx) / 2;

    // Swing arc from closed position along wall to 90-degree open leaf
    ctx.save();
    ctx.strokeStyle = 'rgba(140, 98, 57, 0.72)';
    ctx.lineWidth = 1.3;
    ctx.setLineDash([3.5, 2.5]);
    ctx.beginPath();
    if (hingeAtStart && openDir > 0) {
      ctx.arc(hx, hy, leafLen, 0, Math.PI / 2, false);
    } else if (hingeAtStart && openDir < 0) {
      ctx.arc(hx, hy, leafLen, 0, -Math.PI / 2, true);
    } else if (!hingeAtStart && openDir > 0) {
      ctx.arc(hx, hy, leafLen, Math.PI, Math.PI / 2, true);
    } else {
      ctx.arc(hx, hy, leafLen, Math.PI, Math.PI * 1.5, false);
    }
    ctx.stroke();
    ctx.restore();

    // Solid open timber door leaf perpendicular to wall
    ctx.fillStyle = '#8c6239';
    ctx.strokeStyle = '#3d2510';
    ctx.lineWidth = 1.1;
    const leafX = hingeAtStart ? hx - 0.5 : hx - leafThick + 0.5;
    const leafY = openDir > 0 ? hy : hy - leafLen;
    ctx.fillRect(leafX, leafY, leafThick, leafLen);
    ctx.strokeRect(leafX, leafY, leafThick, leafLen);

    // Hinge pin dot
    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.arc(hx, hy, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  if (isSelected) {
    ctx.strokeStyle = '#f0d77a';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(-widthPx / 2 - 4, -thickPx / 2 - 5, widthPx + 8, thickPx + 10);
  }

  ctx.restore();
}

function drawStartPawn(ctx, r, c) {
  const cx = PAD_X + (c + 0.5) * CELL_SIZE;
  const cy = PAD_Y + (r + 0.5) * CELL_SIZE;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#d4af37';
  ctx.strokeStyle = '#081019';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#081019';
  ctx.font = '700 9.5px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('START', 0, 0.5);
  ctx.restore();
}

function drawArtDecoBoardFrame(ctx, titleText, rows, cols, metrics) {
  const bw = metrics?.boardW ?? BOARD_W;
  const bh = metrics?.boardH ?? BOARD_H;
  ctx.fillStyle = '#0d1f30';
  ctx.fillRect(0, 0, bw, bh);

  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, bw - 20, bh - 20);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(18, 18, bw - 36, bh - 36);

  const cornerPts = [
    [18, 18, 0, Math.PI / 2],
    [bw - 18, 18, Math.PI / 2, Math.PI],
    [bw - 18, bh - 18, Math.PI, Math.PI * 1.5],
    [18, bh - 18, Math.PI * 1.5, Math.PI * 2],
  ];
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
  ctx.lineWidth = 1.2;
  cornerPts.forEach(([cx, cy, a1, a2]) => {
    for (let i = 0; i <= 6; i++) {
      const a = a1 + (i / 6) * (a2 - a1);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 46, cy + Math.sin(a) * 46);
      ctx.stroke();
    }
  });

  ctx.fillStyle = '#f0d77a';
  ctx.font = '700 18px Cinzel, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText((titleText || 'RETROFIT FLOORPLAN').toUpperCase(), bw / 2, 31);

  ctx.font = '700 12px Inter, sans-serif';
  for (let c = 0; c < cols; c++) {
    const cx = PAD_X + c * CELL_SIZE + CELL_SIZE / 2;
    [PAD_Y - 19, PAD_Y + rows * CELL_SIZE + 19].forEach((py) => {
      ctx.fillStyle = '#f5f0e1';
      ctx.beginPath();
      ctx.roundRect(cx - 13, py - 10, 26, 20, 10);
      ctx.fill();
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#0d1f30';
      ctx.fillText(`${c + 1}`, cx, py + 0.5);
    });
  }

  for (let r = 0; r < rows; r++) {
    const cy = PAD_Y + r * CELL_SIZE + CELL_SIZE / 2;
    [PAD_X - 28, PAD_X + cols * CELL_SIZE + 28].forEach((px) => {
      ctx.fillStyle = '#f5f0e1';
      ctx.beginPath();
      ctx.roundRect(px - 12, cy - 10, 24, 20, 10);
      ctx.fill();
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#0d1f30';
      ctx.fillText(getRowLabel(r), px, cy + 0.5);
    });
  }
}

function drawSceneObjectsPass(ctx, sceneObjects, selection, isExport) {
  // Ensure underlay items (such as rugs) render beneath sofas/tables unless explicitly reordered above
  sceneObjects.forEach((obj) => {
    const asset = getSceneAssetById(obj.assetId);
    if (!asset) return;
    const img = getAssetImage(asset.src);
    const cx = PAD_X + obj.x * CELL_SIZE;
    const cy = PAD_Y + obj.y * CELL_SIZE;
    const pw = obj.w * CELL_SIZE;
    const ph = obj.h * CELL_SIZE;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(((obj.rotation || 0) * Math.PI) / 180);

    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -pw / 2, -ph / 2, pw, ph);
    } else {
      ctx.fillStyle = 'rgba(139, 90, 43, 0.45)';
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 1.2;
      ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
      ctx.strokeRect(-pw / 2, -ph / 2, pw, ph);
    }

    if (!isExport && selection?.kind === 'object' && selection.id === obj.id) {
      ctx.strokeStyle = '#f0d77a';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([5, 3]);
      ctx.strokeRect(-pw / 2 - 3, -ph / 2 - 3, pw + 6, ph + 6);
      ctx.setLineDash([]);

      // Back-edge orientation indicator tick (local -y)
      ctx.fillStyle = '#63b3ed';
      ctx.beginPath();
      ctx.moveTo(-8, -ph / 2 - 3);
      ctx.lineTo(8, -ph / 2 - 3);
      ctx.lineTo(0, -ph / 2 - 10);
      ctx.closePath();
      ctx.fill();

      // Local-space bottom-right resize handle
      ctx.fillStyle = '#f0d77a';
      ctx.strokeStyle = '#081019';
      ctx.lineWidth = 1.5;
      ctx.fillRect(pw / 2 - 5, ph / 2 - 5, 11, 11);
      ctx.strokeRect(pw / 2 - 5, ph / 2 - 5, 11, 11);
    }

    ctx.restore();
  });
}

function drawEditorOverlays(ctx, mapDoc, overlay) {
  if (!overlay) return;
  const { selection, snapStep, showSubgridCell, ghost, snapIndicator } = overlay;

  // Optional local sub-tile grid guide around hovered cell when spatial snapping < 1
  if (showSubgridCell && snapStep > 0 && snapStep < 1) {
    const { r, c } = showSubgridCell;
    if (r >= 0 && r < mapDoc.rows && c >= 0 && c < mapDoc.cols) {
      const x0 = PAD_X + c * CELL_SIZE;
      const y0 = PAD_Y + r * CELL_SIZE;
      const divs = Math.round(1 / snapStep);
      if (divs >= 2 && divs <= 8) {
        ctx.save();
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.25)';
        ctx.lineWidth = 0.8;
        ctx.setLineDash([2, 2]);
        for (let i = 1; i < divs; i++) {
          const d = (CELL_SIZE / divs) * i;
          ctx.beginPath();
          ctx.moveTo(x0 + d, y0);
          ctx.lineTo(x0 + d, y0 + CELL_SIZE);
          ctx.moveTo(x0, y0 + d);
          ctx.lineTo(x0 + CELL_SIZE, y0 + d);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  // Selected Wall highlight + endpoint handles
  if (selection?.kind === 'wall') {
    const wall = mapDoc.walls.find((w) => w.id === selection.id);
    if (wall) {
      const p1 = worldToBoardPx(wall.x1, wall.y1);
      const p2 = worldToBoardPx(wall.x2, wall.y2);
      ctx.save();
      ctx.strokeStyle = '#f0d77a';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
      ctx.setLineDash([]);

      [p1, p2].forEach((pt) => {
        ctx.fillStyle = '#f0d77a';
        ctx.strokeStyle = '#081019';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
    }
  }

  // Selected Bay Window Assembly highlight
  if (selection?.kind === 'assembly') {
    const asm = (mapDoc.assemblies || []).find((a) => a.id === selection.id);
    if (asm && Array.isArray(asm.wallIds)) {
      ctx.save();
      ctx.strokeStyle = '#63b3ed';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 3]);
      asm.wallIds.forEach((wid) => {
        const w = mapDoc.walls.find((item) => item.id === wid);
        if (!w) return;
        const p1 = worldToBoardPx(w.x1, w.y1);
        const p2 = worldToBoardPx(w.x2, w.y2);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      });
      ctx.restore();
    }
  }

  // Ghost previews for active construction or placement tools
  if (ghost) {
    if (ghost.kind === 'walls' && Array.isArray(ghost.segments)) {
      ghost.segments.forEach((seg) => {
        const m = getWallMetrics(seg);
        if (m.length >= EPS) {
          drawSingleWallSpan(ctx, seg, m, { start: 0, end: m.length, atWallStart: true, atWallEnd: true }, true);
        }
        const p1 = worldToBoardPx(seg.x1, seg.y1);
        const p2 = worldToBoardPx(seg.x2, seg.y2);
        ctx.save();
        ctx.strokeStyle = '#f0d77a';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
        ctx.restore();
      });
      if (ghost.readout && ghost.readoutPos) {
        const rp = worldToBoardPx(ghost.readoutPos.x, ghost.readoutPos.y);
        ctx.save();
        ctx.font = '700 11px Inter, monospace';
        const tw = ctx.measureText(ghost.readout).width + 14;
        ctx.fillStyle = 'rgba(8, 16, 25, 0.92)';
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(rp.x - tw / 2, rp.y - 26, tw, 20, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f0d77a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ghost.readout, rp.x, rp.y - 16);
        ctx.restore();
      }
    } else if (ghost.kind === 'opening' && ghost.opening && ghost.hostWall) {
      drawOpeningElement(ctx, ghost.opening, ghost.hostWall, {
        isGhost: true,
        isInvalid: Boolean(ghost.invalid),
      });
    } else if (ghost.kind === 'bay_window' && ghost.geom) {
      const { v0, v1, v2, v3 } = ghost.geom;
      const pts = [v0, v1, v2, v3].map((v) => worldToBoardPx(v.x, v.y));
      ctx.save();
      ctx.strokeStyle = ghost.invalid ? '#fc8181' : '#63b3ed';
      ctx.fillStyle = ghost.invalid ? 'rgba(229, 62, 62, 0.24)' : 'rgba(99, 179, 237, 0.22)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      ctx.lineTo(pts[1].x, pts[1].y);
      ctx.lineTo(pts[2].x, pts[2].y);
      ctx.lineTo(pts[3].x, pts[3].y);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (ghost.kind === 'object' && ghost.asset) {
      const img = getAssetImage(ghost.asset.src);
      const p = worldToBoardPx(ghost.x, ghost.y);
      const pw = (ghost.w || ghost.asset.w) * CELL_SIZE;
      const ph = (ghost.h || ghost.asset.h) * CELL_SIZE;
      ctx.save();
      ctx.globalAlpha = 0.68;
      ctx.translate(p.x, p.y);
      ctx.rotate(((ghost.rotation || 0) * Math.PI) / 180);
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, -pw / 2, -ph / 2, pw, ph);
      } else {
        ctx.fillStyle = 'rgba(212, 175, 55, 0.3)';
        ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
      }
      ctx.strokeStyle = ghost.wallSnapped ? '#68d391' : '#f0d77a';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(-pw / 2, -ph / 2, pw, ph);
      ctx.restore();
    } else if (ghost.kind === 'cell' && ghost.cell) {
      const { r, c } = ghost.cell;
      const x = PAD_X + c * CELL_SIZE;
      const y = PAD_Y + r * CELL_SIZE;
      ctx.save();
      ctx.globalAlpha = 0.5;
      if (ghost.color && ghost.color !== 'transparent') {
        ctx.fillStyle = ghost.color;
        ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#f0d77a';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);
      ctx.restore();
    }
  }

  // Endpoint / Alignment guide indicator
  if (snapIndicator) {
    const sp = worldToBoardPx(snapIndicator.x, snapIndicator.y);
    ctx.save();
    if (Array.isArray(snapIndicator.guides)) {
      ctx.strokeStyle = 'rgba(104, 211, 145, 0.55)';
      ctx.lineWidth = 1.1;
      ctx.setLineDash([4, 4]);
      snapIndicator.guides.forEach((g) => {
        const g1 = worldToBoardPx(g.x1, g.y1);
        const g2 = worldToBoardPx(g.x2, g.y2);
        ctx.beginPath();
        ctx.moveTo(g1.x, g1.y);
        ctx.lineTo(g2.x, g2.y);
        ctx.stroke();
      });
      ctx.setLineDash([]);
    }
    ctx.strokeStyle = snapIndicator.joinedEndpoint ? '#68d391' : '#f0d77a';
    ctx.fillStyle = snapIndicator.joinedEndpoint ? 'rgba(104, 211, 145, 0.35)' : 'rgba(240, 215, 122, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, snapIndicator.joinedEndpoint ? 7.5 : 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Canonical renderer for all map views:
 * - Editor workspace (with camera zoom/pan + editorOverlay)
 * - Map Manager live gallery thumbnails (thumbnail scale, isExport = true)
 * - High-resolution PNG export (native 1280x720, isExport = true)
 */
export function renderMapToCanvas(canvas, mapDoc, options = {}) {
  if (!canvas || !mapDoc) return;
  const ctx = canvas.getContext('2d');
  const metrics = getBoardMetrics(mapDoc);
  const bw = metrics.boardW;
  const bh = metrics.boardH;
  const isExport = Boolean(options.isExport);
  const camera = isExport ? { zoom: 1, panX: 0, panY: 0 } : (options.camera || { zoom: 1, panX: 0, panY: 0 });
  const showHazards = options.showHazardOverlay ?? mapDoc.presentation?.showHazardOverlay ?? true;
  const showGrid = options.showGridLines ?? mapDoc.presentation?.showGridLines ?? true;

  const scaleX = canvas.width / bw;
  const scaleY = canvas.height / bh;

  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Fill canvas background behind zoomed/panned board
  ctx.fillStyle = '#070e17';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.scale(scaleX, scaleY);

  // Apply camera pan & zoom around board centre
  ctx.translate(bw / 2 + (camera.panX || 0), bh / 2 + (camera.panY || 0));
  ctx.scale(camera.zoom || 1, camera.zoom || 1);
  ctx.translate(-bw / 2, -bh / 2);

  // Pass 1: Outer Art Deco Board Frame & Coordinate Plaques
  drawArtDecoBoardFrame(ctx, mapDoc.name, mapDoc.rows, mapDoc.cols, metrics);

  // Pass 2: Gameplay Grid Terrain, Hazard Overlays & Grid Lines
  const hazardColors = {};
  GAMEPLAY_ELEMENTS.forEach((g) => {
    if (g.kind === 'hazard' && g.hazardId) hazardColors[g.hazardId] = g.fill;
  });

  for (let r = 0; r < mapDoc.rows; r++) {
    for (let c = 0; c < mapDoc.cols; c++) {
      const cell = mapDoc.grid?.[r]?.[c] || { terrain: 'floor_wood', hazard: null, label: '' };
      const x = PAD_X + c * CELL_SIZE;
      const y = PAD_Y + r * CELL_SIZE;

      drawTerrainPattern(ctx, cell.terrain, x, y, CELL_SIZE);

      if (showHazards && cell.hazard && hazardColors[cell.hazard]) {
        ctx.fillStyle = hazardColors[cell.hazard];
        ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
      }

      if (showGrid) {
        ctx.strokeStyle = 'rgba(27, 54, 80, 0.25)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, CELL_SIZE, CELL_SIZE);
      }
    }
  }

  // Pass 3: Projecting Bay Window Interior Floor Alcove Underlays
  drawBayAssemblyFloorUnderlays(ctx, mapDoc);

  // Pass 4: Scene Objects (underlays + furniture)
  drawSceneObjectsPass(ctx, mapDoc.sceneObjects || [], options.overlay?.selection, isExport);

  // Pass 5: Canonical Vector Walls (explicitly interrupted across attached openings!)
  (mapDoc.walls || []).forEach((wall) => {
    const m = getWallMetrics(wall);
    if (m.length < EPS) return;
    const ops = getWallOpenings(mapDoc, wall.id);
    const spans = getWallSolidSpans(wall, ops);
    spans.forEach((span) => drawSingleWallSpan(ctx, wall, m, span, false));
  });

  // Pass 6: Wall-Attached Architectural Openings (Sash Windows & Hinged Doors)
  const wallById = new Map((mapDoc.walls || []).map((w) => [w.id, w]));
  (mapDoc.openings || []).forEach((op) => {
    const hostWall = wallById.get(op.wallId);
    if (!hostWall) return;
    const isSelected = !isExport && options.overlay?.selection?.kind === 'opening' && options.overlay.selection.id === op.id;
    drawOpeningElement(ctx, op, hostWall, { isSelected });
  });

  // Pass 7: Gameplay Start Pawn
  if (mapDoc.startCoord && mapDoc.startCoord.r >= 0 && mapDoc.startCoord.c >= 0) {
    drawStartPawn(ctx, mapDoc.startCoord.r, mapDoc.startCoord.c);
  }

  // Pass 8: Room Labels
  for (let r = 0; r < mapDoc.rows; r++) {
    for (let c = 0; c < mapDoc.cols; c++) {
      const label = mapDoc.grid?.[r]?.[c]?.label;
      if (!label) continue;
      const x = PAD_X + c * CELL_SIZE;
      const y = PAD_Y + r * CELL_SIZE;
      ctx.font = '700 11px Inter, sans-serif';
      const tw = ctx.measureText(label).width + 12;
      ctx.fillStyle = 'rgba(245, 240, 225, 0.88)';
      ctx.strokeStyle = 'rgba(27, 54, 80, 0.35)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.roundRect(x + CELL_SIZE / 2 - tw / 2, y + CELL_SIZE / 2 - 8.5, tw, 17, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0d1f30';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x + CELL_SIZE / 2, y + CELL_SIZE / 2);
    }
  }

  // Pass 9: Interactive Editor Overlays (excluded from thumbnails and exports)
  if (!isExport && options.overlay) {
    drawEditorOverlays(ctx, mapDoc, options.overlay);
  }

  ctx.restore();
}

export function renderMapThumbnail(canvas, mapDoc) {
  if (!canvas || !mapDoc) return;
  const m = getBoardMetrics(mapDoc);
  const ratio = m.boardW / Math.max(1, m.boardH);
  canvas.height = 270;
  canvas.width = Math.round(270 * ratio);
  renderMapToCanvas(canvas, mapDoc, { isExport: true });
}
