import {
  SURFACE_MATERIALS,
  GAMEPLAY_ELEMENTS,
  getWallMaterial,
} from './assets.js';
import {
  EPS,
  getWallMetrics,
  getWallOpenings,
  getWallSolidSpans,
  syncBayAssemblyInteriorSurface,
} from './mapGeometry.js';
import { assetRegistry } from './assetRegistry.js';
import { themeRegistry } from './themeRegistry.js';

export const BOARD_W = 1280;
export const BOARD_H = 720;
export const PAD_X = 76;
export const PAD_Y = 78;
export const CELL_SIZE = 94;
export const ROW_LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];

/**
 * Documented 10-Layer Canonical Map Composition Order (Phase 3.3 Section 28):
 * 1. board-background     — Outer board backdrop & themed paper/margin base
 * 2. base-terrain         — Gameplay grid cell terrain materials
 * 3. surface-regions      — Clipped polygonal visual surface regions (independent of gameplay cells)
 * 4. architecture-walls   — Vector wall segments (interrupted cleanly across openings)
 * 5. openings-detailing   — Wall-attached sash windows, hinged doors, sills & swing arcs
 * 6. furniture-equipment  — Scene objects resolved via Universal Asset Registry & active Map Theme
 * 7. gameplay-overlays    — Hazard zone overlays (configurable opacity) & Start Pawn marker
 * 8. labels-coordinates   — Room labels & board row/column coordinate plaques
 * 9. board-decorations    — Outer frame, corner sunbursts / title-block / fleurons & board title
 * 10. editor-indicators   — Selection outlines, polygon vertex handles, snapping guides & ghosts (excluded on export)
 */
export const CANONICAL_MAP_LAYERS = [
  'board-background',
  'base-terrain',
  'surface-regions',
  'architecture-walls',
  'openings-detailing',
  'furniture-equipment',
  'gameplay-overlays',
  'labels-coordinates',
  'board-decorations',
  'editor-indicators',
];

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

function resolveSurfaceColorAndPattern(materialId, theme) {
  const cleanId = String(materialId || 'floor_wood').replace(/^surface\./, '');
  const mat = SURFACE_MATERIALS.find((t) => t.id === cleanId) || SURFACE_MATERIALS[0];
  const color = theme?.surfaceOverrides?.[cleanId] || mat.color;
  return { id: cleanId, color, pattern: mat.pattern };
}

function drawSurfacePatternDetail(ctx, pattern, x, y, w, h, cs, scale = 1, isBlueprint = false) {
  const step = Math.max(10, (cs / 4) * scale);
  const lineTone = isBlueprint ? 'rgba(15, 53, 88, 0.14)' : 'rgba(120, 84, 48, 0.17)';

  if (pattern === 'kitchen') {
    ctx.strokeStyle = isBlueprint ? 'rgba(15, 53, 88, 0.16)' : 'rgba(44, 122, 123, 0.20)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = x; gx <= x + w; gx += step) {
      ctx.moveTo(gx, y);
      ctx.lineTo(gx, y + h);
    }
    for (let gy = y; gy <= y + h; gy += step) {
      ctx.moveTo(x, gy);
      ctx.lineTo(x + w, gy);
    }
    ctx.stroke();
  } else if (pattern === 'hall') {
    const tile = Math.max(24, cs * scale);
    ctx.strokeStyle = isBlueprint ? 'rgba(15, 53, 88, 0.22)' : 'rgba(140, 98, 57, 0.28)';
    ctx.lineWidth = 1;
    for (let gx = x; gx < x + w; gx += tile) {
      for (let gy = y; gy < y + h; gy += tile) {
        ctx.strokeRect(gx + 6, gy + 6, tile - 12, tile - 12);
        ctx.beginPath();
        ctx.moveTo(gx + tile / 2, gy + 6);
        ctx.lineTo(gx + tile - 6, gy + tile / 2);
        ctx.lineTo(gx + tile / 2, gy + tile - 6);
        ctx.lineTo(gx + 6, gy + tile / 2);
        ctx.closePath();
        ctx.stroke();
      }
    }
  } else if (pattern === 'wood') {
    ctx.strokeStyle = lineTone;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gy = y + step; gy < y + h; gy += step) {
      ctx.moveTo(x, gy);
      ctx.lineTo(x + w, gy);
    }
    ctx.stroke();
  } else if (pattern === 'street') {
    const course = Math.max(20, (cs / 2) * scale);
    ctx.strokeStyle = 'rgba(74, 85, 104, 0.22)';
    ctx.lineWidth = 1;
    for (let gy = y; gy < y + h; gy += course) {
      ctx.strokeRect(x + 3, gy + 3, w - 6, course - 6);
    }
  } else if (pattern === 'hedge' || pattern === 'garden') {
    const tile = Math.max(30, cs * scale);
    ctx.fillStyle = isBlueprint ? 'rgba(23, 102, 95, 0.14)' : 'rgba(47, 133, 90, 0.22)';
    for (let gx = x; gx < x + w; gx += tile) {
      for (let gy = y; gy < y + h; gy += tile) {
        ctx.beginPath();
        ctx.arc(gx + tile * 0.3, gy + tile * 0.32, 8.5, 0, Math.PI * 2);
        ctx.arc(gx + tile * 0.72, gy + tile * 0.68, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (pattern === 'garden_path') {
    ctx.strokeStyle = 'rgba(113, 128, 150, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.2, y);
    ctx.quadraticCurveTo(x + w * 0.78, y + h * 0.5, x + w * 0.32, y + h);
    ctx.stroke();
  } else if (pattern === 'roof') {
    const slat = Math.max(12, (cs / 5) * scale);
    ctx.strokeStyle = 'rgba(60, 64, 72, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = x + slat; gx < x + w; gx += slat) {
      ctx.moveTo(gx, y);
      ctx.lineTo(gx, y + h);
    }
    ctx.stroke();
  }
}

/**
 * Layer 3: Renders clipped polygonal Visual Surface Regions with world-aligned texture coordinates,
 * configurable `textureScale`, `textureRotation`, and optional representation image fills.
 */
function drawVisualSurfaceRegionsLayer(ctx, mapDoc, theme, metrics, onAssetLoad) {
  // Ensure any migrated bay windows without explicit surfaceRegions yet are synced in-memory for clean rendering
  const tempRegions = Array.isArray(mapDoc.surfaceRegions) ? [...mapDoc.surfaceRegions] : [];
  const coveredBays = new Set(tempRegions.map((r) => r.associatedAssemblyId).filter(Boolean));
  (mapDoc.assemblies || []).forEach((asm) => {
    if (asm.kind === 'bay_window' && !coveredBays.has(asm.id)) {
      const cloneHolder = { ...mapDoc, surfaceRegions: tempRegions };
      syncBayAssemblyInteriorSurface(cloneHolder, asm);
    }
  });

  if (tempRegions.length === 0) return;
  tempRegions.sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));

  const isBlueprint = theme?.architectureStyle?.wallMode === 'cad-double';
  const cs = metrics.cellSize;

  tempRegions.forEach((region) => {
    if (!Array.isArray(region.points) || region.points.length < 3) return;
    const ptsPx = region.points.map((p) => worldToBoardPx(p.x, p.y, metrics));

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    ptsPx.forEach((p) => {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    });

    const surf = resolveSurfaceColorAndPattern(region.materialId, theme);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ptsPx[0].x, ptsPx[0].y);
    for (let i = 1; i < ptsPx.length; i++) ctx.lineTo(ptsPx[i].x, ptsPx[i].y);
    ctx.closePath();
    ctx.clip();

    // Base fill inside clipped polygon
    ctx.fillStyle = surf.color;
    ctx.fillRect(minX - 4, minY - 4, maxX - minX + 8, maxY - minY + 8);

    // Optional custom graphical representation override
    let drewCustomTexture = false;
    if (region.representationId) {
      const res = assetRegistry.resolveAssetRepresentation(region.materialId, {
        elementRepresentationId: region.representationId,
        documentOverrides: mapDoc.assetOverrides,
        theme,
        onLoad: onAssetLoad,
      });
      if (res?.image && !res.isMissingFallback && !res.representation?.surfacePattern) {
        const cx = (minX + maxX) / 2;
        const cy = (minY + maxY) / 2;
        ctx.save();
        ctx.translate(cx, cy);
        if (region.textureRotation) ctx.rotate((region.textureRotation * Math.PI) / 180);
        const pat = ctx.createPattern(res.image, 'repeat');
        if (pat) {
          ctx.fillStyle = pat;
          const diag = Math.hypot(maxX - minX, maxY - minY) + cs * 2;
          ctx.fillRect(-diag / 2, -diag / 2, diag, diag);
          drewCustomTexture = true;
        }
        ctx.restore();
      }
    }

    if (!drewCustomTexture && surf.pattern !== 'neutral') {
      // Consistent world-space grid alignment (snapped to PAD_X/PAD_Y origin) with optional rotation/scale
      const scale = Math.max(0.25, Number(region.textureScale) || 1.0);
      const rot = Number(region.textureRotation) || 0;
      if (Math.abs(rot) > 0.1) {
        const cx = (minX + maxX) / 2;
        const cy = (minY + maxY) / 2;
        const diag = Math.hypot(maxX - minX, maxY - minY) + cs * 2;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((rot * Math.PI) / 180);
        drawSurfacePatternDetail(ctx, surf.pattern, -diag / 2, -diag / 2, diag, diag, cs, scale, isBlueprint);
        ctx.restore();
      } else {
        const snapTile = cs * scale;
        const startX = metrics.padX + Math.floor((minX - metrics.padX) / snapTile) * snapTile;
        const startY = metrics.padY + Math.floor((minY - metrics.padY) / snapTile) * snapTile;
        drawSurfacePatternDetail(
          ctx,
          surf.pattern,
          startX,
          startY,
          maxX - startX + snapTile,
          maxY - startY + snapTile,
          cs,
          scale,
          isBlueprint
        );
      }
    }

    ctx.restore();
  });
}

function resolveThemedWallColors(wall, theme) {
  const arch = theme?.architectureStyle || {};
  const mat = getWallMaterial(wall.type);
  let fill = arch.wallPrimary || mat.color;
  if (wall.type === 'wall_party') fill = arch.wallParty || mat.color;
  else if (wall.type === 'wall_exterior') fill = arch.wallExterior || mat.color;
  else if (wall.type === 'wall_yard') fill = arch.wallYard || mat.color;
  else if (wall.type === 'wall_dashed') fill = arch.wallGlazed || mat.color;
  return {
    fill,
    partyCore: arch.wallPartyCore || '#d4af37',
    wallMode: arch.wallMode || 'solid',
    dashed: Boolean(mat.dashed || wall.type === 'wall_dashed'),
  };
}

function drawSingleWallSpan(ctx, wall, m, span, theme, metrics, isGhost = false) {
  const mat = getWallMaterial(wall.type);
  const cs = metrics.cellSize;
  const thickPx = Math.max(4, (wall.thickness || mat.thickness || 0.1) * cs);
  const sx1 = metrics.padX + (wall.x1 + m.ux * span.start) * cs;
  const sy1 = metrics.padY + (wall.y1 + m.uy * span.start) * cs;
  const sx2 = metrics.padX + (wall.x1 + m.ux * span.end) * cs;
  const sy2 = metrics.padY + (wall.y1 + m.uy * span.end) * cs;
  const segLenPx = Math.hypot(sx2 - sx1, sy2 - sy1);
  if (segLenPx < 0.5) return;

  const style = resolveThemedWallColors(wall, theme);

  ctx.save();
  if (isGhost) ctx.globalAlpha = 0.72;

  if (style.dashed) {
    ctx.strokeStyle = style.fill;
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

  if (style.wallMode === 'cad-double') {
    // Architect's Blueprint hollow double-line CAD wall representation!
    ctx.fillStyle = '#ffffff';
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
    ctx.strokeStyle = style.fill;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(0, -thickPx / 2, segLenPx, thickPx);
    if (wall.type === 'wall_party') {
      ctx.strokeStyle = style.partyCore;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(segLenPx, 0);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  ctx.fillStyle = style.fill;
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

  if (wall.type === 'wall_party') {
    ctx.fillStyle = style.partyCore;
    ctx.fillRect(0, -1.1, segLenPx, 2.2);
  } else {
    ctx.strokeStyle = style.wallMode === 'engraved-masonry' ? 'rgba(28, 16, 8, 0.85)' : 'rgba(8, 16, 25, 0.55)';
    ctx.lineWidth = style.wallMode === 'engraved-masonry' ? 1.3 : 0.9;
    ctx.beginPath();
    ctx.moveTo(0, -thickPx / 2);
    ctx.lineTo(segLenPx, -thickPx / 2);
    ctx.moveTo(0, thickPx / 2);
    ctx.lineTo(segLenPx, thickPx / 2);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawOpeningElement(ctx, opening, hostWall, options = {}) {
  const { isSelected = false, isGhost = false, isInvalid = false, theme = null, metrics = null } = options;
  const m = getWallMetrics(hostWall);
  if (m.length < EPS) return;

  const cs = metrics?.cellSize ?? CELL_SIZE;
  const px0 = metrics?.padX ?? PAD_X;
  const py0 = metrics?.padY ?? PAD_Y;
  const arch = theme?.architectureStyle || {};
  const mat = getWallMaterial(hostWall.type);
  const thickPx = Math.max(5, (hostWall.thickness || mat.thickness || 0.1) * cs);
  const widthPx = Math.max(10, opening.width * cs);
  const cx = px0 + (hostWall.x1 + m.ux * opening.offset) * cs;
  const cy = py0 + (hostWall.y1 + m.uy * opening.offset) * cs;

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
    ctx.fillStyle = arch.windowSill || '#e2dfd7';
    ctx.strokeStyle = arch.windowFrame || '#1b3650';
    ctx.lineWidth = 1;
    const sillY = sillDir > 0 ? thickPx * 0.35 : -thickPx * 0.72;
    ctx.fillRect(-widthPx / 2 - 1.5, sillY, widthPx + 3, thickPx * 0.37);
    ctx.strokeRect(-widthPx / 2 - 1.5, sillY, widthPx + 3, thickPx * 0.37);

    ctx.fillStyle = arch.windowGlass || 'rgba(179, 224, 252, 0.88)';
    ctx.fillRect(-widthPx / 2, -thickPx / 2, widthPx, thickPx);
    ctx.strokeStyle = arch.windowFrame || '#14293d';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(-widthPx / 2, -thickPx / 2, widthPx, thickPx);

    const jambW = Math.min(4, widthPx * 0.09);
    ctx.fillStyle = '#f5f0e1';
    ctx.fillRect(-widthPx / 2, -thickPx / 2, jambW, thickPx);
    ctx.fillRect(widthPx / 2 - jambW, -thickPx / 2, jambW, thickPx);
    ctx.fillRect(-1.1, -thickPx / 2, 2.2, thickPx);

    ctx.strokeStyle = arch.windowFrame || '#2b6cb0';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-widthPx / 2 + jambW, 0);
    ctx.lineTo(widthPx / 2 - jambW, 0);
    ctx.stroke();
  } else if (opening.type === 'door') {
    const jambW = 3.2;
    const doorColor = arch.doorLeaf || '#8c6239';
    ctx.fillStyle = doorColor;
    ctx.fillRect(-widthPx / 2, -thickPx / 2 - 0.8, jambW, thickPx + 1.6);
    ctx.fillRect(widthPx / 2 - jambW, -thickPx / 2 - 0.8, jambW, thickPx + 1.6);

    ctx.strokeStyle = arch.doorSwing || 'rgba(107, 68, 35, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-widthPx / 2, 0);
    ctx.lineTo(widthPx / 2, 0);
    ctx.stroke();

    const leafLen = Math.max(8, widthPx - jambW * 2);
    const leafThick = 3.6;
    const openDir = opening.openDir === -1 ? -1 : 1;
    const hingeAtStart = opening.hingeSide !== 'end';
    const hx = hingeAtStart ? -widthPx / 2 + jambW : widthPx / 2 - jambW;
    const hy = (openDir * thickPx) / 2;

    ctx.save();
    ctx.strokeStyle = arch.doorSwing || 'rgba(140, 98, 57, 0.72)';
    ctx.lineWidth = 1.3;
    ctx.setLineDash([3.5, 2.5]);
    ctx.beginPath();
    if (hingeAtStart && openDir > 0) ctx.arc(hx, hy, leafLen, 0, Math.PI / 2, false);
    else if (hingeAtStart && openDir < 0) ctx.arc(hx, hy, leafLen, 0, -Math.PI / 2, true);
    else if (!hingeAtStart && openDir > 0) ctx.arc(hx, hy, leafLen, Math.PI, Math.PI / 2, true);
    else ctx.arc(hx, hy, leafLen, Math.PI, Math.PI * 1.5, false);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = doorColor;
    ctx.strokeStyle = '#1a120b';
    ctx.lineWidth = 1.1;
    const leafX = hingeAtStart ? hx - 0.5 : hx - leafThick + 0.5;
    const leafY = openDir > 0 ? hy : hy - leafLen;
    ctx.fillRect(leafX, leafY, leafThick, leafLen);
    ctx.strokeRect(leafX, leafY, leafThick, leafLen);

    ctx.fillStyle = theme?.palette?.framePrimary || '#d4af37';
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

function drawFurnitureEquipmentLayer(ctx, mapDoc, theme, metrics, selection, isExport, onAssetLoad) {
  const cs = metrics.cellSize;
  (mapDoc.sceneObjects || []).forEach((obj) => {
    const resolved = assetRegistry.resolveAssetRepresentation(obj.assetId, {
      elementRepresentationId: obj.representationId || null,
      documentOverrides: mapDoc.assetOverrides || {},
      theme,
      onLoad: onAssetLoad,
    });
    const img = resolved.image;
    const cx = metrics.padX + obj.x * cs;
    const cy = metrics.padY + obj.y * cs;
    const pw = obj.w * cs;
    const ph = obj.h * cs;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(((obj.rotation || 0) * Math.PI) / 180);

    if (img && img.complete && (img.naturalWidth > 0 || img.width > 0)) {
      ctx.drawImage(img, -pw / 2, -ph / 2, pw, ph);
    } else {
      ctx.fillStyle = 'rgba(139, 90, 43, 0.35)';
      ctx.strokeStyle = theme?.palette?.framePrimary || '#d4af37';
      ctx.lineWidth = 1.4;
      ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
      ctx.strokeRect(-pw / 2, -ph / 2, pw, ph);
    }

    if (!isExport && selection?.kind === 'object' && selection.id === obj.id) {
      ctx.strokeStyle = '#f0d77a';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([5, 3]);
      ctx.strokeRect(-pw / 2 - 3, -ph / 2 - 3, pw + 6, ph + 6);
      ctx.setLineDash([]);

      ctx.fillStyle = '#63b3ed';
      ctx.beginPath();
      ctx.moveTo(-8, -ph / 2 - 3);
      ctx.lineTo(8, -ph / 2 - 3);
      ctx.lineTo(0, -ph / 2 - 10);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#f0d77a';
      ctx.strokeStyle = '#081019';
      ctx.lineWidth = 1.5;
      ctx.fillRect(pw / 2 - 5, ph / 2 - 5, 11, 11);
      ctx.strokeRect(pw / 2 - 5, ph / 2 - 5, 11, 11);
    }

    ctx.restore();
  });
}

function drawStartPawn(ctx, r, c, theme, metrics) {
  const cs = metrics.cellSize;
  const cx = metrics.padX + (c + 0.5) * cs;
  const cy = metrics.padY + (r + 0.5) * cs;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = theme?.palette?.startPawnFill || '#d4af37';
  ctx.strokeStyle = '#081019';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = theme?.palette?.startPawnInk || '#081019';
  ctx.font = '700 9.5px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('START', 0, 0.5);
  ctx.restore();
}

function drawLabelsAndCoordinatesLayer(ctx, mapDoc, theme, metrics) {
  const pal = theme?.palette || {};
  const typo = theme?.typography || {};
  const cs = metrics.cellSize;
  const isBlueprint = theme?.boardDecoration?.frameStyle === 'architect-titleblock';

  // Coordinate Markers (1..Cols, A..Rows)
  ctx.font = `700 12px ${typo.coordFont || 'Inter, sans-serif'}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let c = 0; c < metrics.cols; c++) {
    const cx = metrics.padX + c * cs + cs / 2;
    [metrics.padY - 19, metrics.padY + metrics.rows * cs + 19].forEach((py) => {
      ctx.fillStyle = pal.plaqueFill || '#f5f0e1';
      ctx.beginPath();
      ctx.roundRect(cx - 13, py - 10, 26, 20, isBlueprint ? 3 : 10);
      ctx.fill();
      ctx.strokeStyle = pal.plaqueStroke || '#d4af37';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = pal.plaqueInk || '#0d1f30';
      ctx.fillText(`${c + 1}`, cx, py + 0.5);
    });
  }

  for (let r = 0; r < metrics.rows; r++) {
    const cy = metrics.padY + r * cs + cs / 2;
    [metrics.padX - 28, metrics.padX + metrics.cols * cs + 28].forEach((px) => {
      ctx.fillStyle = pal.plaqueFill || '#f5f0e1';
      ctx.beginPath();
      ctx.roundRect(px - 12, cy - 10, 24, 20, isBlueprint ? 3 : 10);
      ctx.fill();
      ctx.strokeStyle = pal.plaqueStroke || '#d4af37';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = pal.plaqueInk || '#0d1f30';
      ctx.fillText(mapDoc.metadata?.sourceCollection === 'draught-craft-2026-12-08' ? String(r + 1) : getRowLabel(r), px, cy + 0.5);
    });
  }

  // Room Labels
  for (let r = 0; r < mapDoc.rows; r++) {
    for (let c = 0; c < mapDoc.cols; c++) {
      const label = mapDoc.grid?.[r]?.[c]?.label;
      if (!label) continue;
      const x = metrics.padX + c * cs;
      const y = metrics.padY + r * cs;
      ctx.font = `700 11px ${typo.labelFont || 'Inter, sans-serif'}`;
      const tw = ctx.measureText(label).width + 12;
      ctx.fillStyle = pal.roomLabelFill || 'rgba(245, 240, 225, 0.88)';
      ctx.strokeStyle = pal.plaqueStroke || 'rgba(27, 54, 80, 0.35)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.roundRect(x + cs / 2 - tw / 2, y + cs / 2 - 8.5, tw, 17, isBlueprint ? 2 : 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pal.roomLabelInk || '#0d1f30';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x + cs / 2, y + cs / 2);
    }
  }
}

function drawBoardDecorationsAndFrameLayer(ctx, mapDoc, theme, metrics) {
  const bw = metrics.boardW;
  const bh = metrics.boardH;
  const pal = theme?.palette || {};
  const typo = theme?.typography || {};
  const frameStyle = mapDoc.presentation?.frameStyle || theme?.boardDecoration?.frameStyle || 'art-deco-sunburst';

  ctx.strokeStyle = pal.framePrimary || '#d4af37';
  ctx.lineWidth = frameStyle === 'architect-titleblock' ? 3 : 4;
  ctx.strokeRect(10, 10, bw - 20, bh - 20);
  ctx.lineWidth = 1.4;
  ctx.strokeRect(18, 18, bw - 36, bh - 36);

  if (frameStyle === 'art-deco-sunburst' && theme?.boardDecoration?.cornerOrnaments !== false) {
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
  } else if (frameStyle === 'architect-titleblock') {
    // Architectural technical corner ticks & scale bar
    ctx.strokeStyle = pal.framePrimary || '#0f3558';
    ctx.lineWidth = 2;
    [[26, 26], [bw - 26, 26], [bw - 26, bh - 26], [26, bh - 26]].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy);
      ctx.lineTo(cx + 8, cy);
      ctx.moveTo(cx, cy - 8);
      ctx.lineTo(cx, cy + 8);
      ctx.stroke();
    });
  } else if (frameStyle === 'heritage-fleuron') {
    ctx.fillStyle = pal.framePrimary || '#b88b4a';
    [[26, 26], [bw - 26, 26], [bw - 26, bh - 26], [26, bh - 26]].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 7);
      ctx.lineTo(cx + 7, cy);
      ctx.lineTo(cx, cy + 7);
      ctx.lineTo(cx - 7, cy);
      ctx.closePath();
      ctx.fill();
    });
  }

  ctx.fillStyle = pal.titleColor || '#f0d77a';
  ctx.font = `700 18px ${typo.titleFont || 'Cinzel, Georgia, serif'}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText((mapDoc.name || 'RETROFIT FLOORPLAN').toUpperCase(), bw / 2, 31, bw - 100);
  if (mapDoc.metadata?.sourceCollection === 'draught-craft-2026-12-08') {
    ctx.font = '700 13px sans-serif';
    ctx.fillText('N ↑ · Winter top / Spring right / Summer bottom / Autumn left', bw / 2, bh - 32, bw - 72);
    ctx.font = '11px sans-serif';
    ctx.fillText('Blue cold · Teal damp · Orange heat · Purple pollution · × excluded', bw / 2, bh - 49, bw - 72);
  }
}

function drawEditorOverlaysLayer(ctx, mapDoc, overlay, theme, metrics) {
  if (!overlay) return;
  const { selection, snapStep, showSubgridCell, ghost, snapIndicator } = overlay;
  const cs = metrics.cellSize;

  if (showSubgridCell && snapStep > 0 && snapStep < 1) {
    const { r, c } = showSubgridCell;
    if (r >= 0 && r < mapDoc.rows && c >= 0 && c < mapDoc.cols) {
      const x0 = metrics.padX + c * cs;
      const y0 = metrics.padY + r * cs;
      const divs = Math.round(1 / snapStep);
      if (divs >= 2 && divs <= 8) {
        ctx.save();
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.25)';
        ctx.lineWidth = 0.8;
        ctx.setLineDash([2, 2]);
        for (let i = 1; i < divs; i++) {
          const d = (cs / divs) * i;
          ctx.beginPath();
          ctx.moveTo(x0 + d, y0);
          ctx.lineTo(x0 + d, y0 + cs);
          ctx.moveTo(x0, y0 + d);
          ctx.lineTo(x0 + cs, y0 + d);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  // Selected Surface Region polygon outline + draggable vertex handles!
  if (selection?.kind === 'surface_region') {
    const reg = (mapDoc.surfaceRegions || []).find((sr) => sr.id === selection.id);
    if (reg && Array.isArray(reg.points) && reg.points.length >= 3) {
      const pts = reg.points.map((p) => worldToBoardPx(p.x, p.y, metrics));
      ctx.save();
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);
      pts.forEach((pt) => {
        ctx.fillStyle = '#00e5ff';
        ctx.strokeStyle = '#081019';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
    }
  }

  // Selected Wall highlight + endpoint handles
  if (selection?.kind === 'wall') {
    const wall = mapDoc.walls.find((w) => w.id === selection.id);
    if (wall) {
      const p1 = worldToBoardPx(wall.x1, wall.y1, metrics);
      const p2 = worldToBoardPx(wall.x2, wall.y2, metrics);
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
        const p1 = worldToBoardPx(w.x1, w.y1, metrics);
        const p2 = worldToBoardPx(w.x2, w.y2, metrics);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      });
      ctx.restore();
    }
  }

  // Ghost Previews
  if (ghost) {
    if (ghost.kind === 'walls' && Array.isArray(ghost.segments)) {
      ghost.segments.forEach((seg) => {
        const m = getWallMetrics(seg);
        if (m.length >= EPS) {
          drawSingleWallSpan(ctx, seg, m, { start: 0, end: m.length, atWallStart: true, atWallEnd: true }, theme, metrics, true);
        }
        const p1 = worldToBoardPx(seg.x1, seg.y1, metrics);
        const p2 = worldToBoardPx(seg.x2, seg.y2, metrics);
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
        const rp = worldToBoardPx(ghost.readoutPos.x, ghost.readoutPos.y, metrics);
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
    } else if (ghost.kind === 'surface_poly' && Array.isArray(ghost.points) && ghost.points.length > 0) {
      const pts = ghost.points.map((p) => worldToBoardPx(p.x, p.y, metrics));
      const surf = resolveSurfaceColorAndPattern(ghost.materialId, theme);
      ctx.save();
      ctx.fillStyle = surf.color;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      if (pts.length >= 3) {
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([5, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
      pts.forEach((pt, idx) => {
        ctx.fillStyle = idx === 0 ? '#68d391' : '#00e5ff';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, idx === 0 ? 5.5 : 4, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    } else if (ghost.kind === 'opening' && ghost.opening && ghost.hostWall) {
      drawOpeningElement(ctx, ghost.opening, ghost.hostWall, {
        isGhost: true,
        isInvalid: Boolean(ghost.invalid),
        theme,
        metrics,
      });
    } else if (ghost.kind === 'bay_window' && ghost.geom) {
      const { v0, v1, v2, v3 } = ghost.geom;
      const pts = [v0, v1, v2, v3].map((v) => worldToBoardPx(v.x, v.y, metrics));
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
    } else if (ghost.kind === 'object' && ghost.assetId) {
      const resolved = assetRegistry.resolveAssetRepresentation(ghost.assetId, {
        documentOverrides: mapDoc.assetOverrides || {},
        theme,
      });
      const img = resolved.image;
      const p = worldToBoardPx(ghost.x, ghost.y, metrics);
      const pw = (ghost.w || 1) * cs;
      const ph = (ghost.h || 1) * cs;
      ctx.save();
      ctx.globalAlpha = 0.68;
      ctx.translate(p.x, p.y);
      ctx.rotate(((ghost.rotation || 0) * Math.PI) / 180);
      if (img && img.complete && (img.naturalWidth > 0 || img.width > 0)) {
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
      const x = metrics.padX + c * cs;
      const y = metrics.padY + r * cs;
      ctx.save();
      ctx.globalAlpha = 0.5;
      if (ghost.color && ghost.color !== 'transparent') {
        ctx.fillStyle = ghost.color;
        ctx.fillRect(x, y, cs, cs);
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#f0d77a';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(x + 1, y + 1, cs - 2, cs - 2);
      ctx.restore();
    }
  }

  if (snapIndicator) {
    const sp = worldToBoardPx(snapIndicator.x, snapIndicator.y, metrics);
    ctx.save();
    if (Array.isArray(snapIndicator.guides)) {
      ctx.strokeStyle = 'rgba(104, 211, 145, 0.55)';
      ctx.lineWidth = 1.1;
      ctx.setLineDash([4, 4]);
      snapIndicator.guides.forEach((g) => {
        const g1 = worldToBoardPx(g.x1, g.y1, metrics);
        const g2 = worldToBoardPx(g.x2, g.y2, metrics);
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
 * 10-Layer Canonical Map Renderer:
 * Shared identically by Map Manager gallery thumbnails, interactive Map Editor,
 * non-destructive Style Comparison workspace, and PNG exports.
 */
export function renderMapToCanvas(canvas, mapDoc, options = {}) {
  if (!canvas || !mapDoc) return;
  const ctx = canvas.getContext('2d');
  const metrics = getBoardMetrics(mapDoc);
  const bw = metrics.boardW;
  const bh = metrics.boardH;
  const cs = metrics.cellSize;
  const isExport = Boolean(options.isExport);
  const camera = isExport ? { zoom: 1, panX: 0, panY: 0 } : (options.camera || { zoom: 1, panX: 0, panY: 0 });
  const theme = themeRegistry.getEffectiveMapTheme(mapDoc, options.themeOverride || null);
  const pal = theme?.palette || {};
  const isBlueprint = theme?.architectureStyle?.wallMode === 'cad-double';
  const showHazards = options.showHazardOverlay ?? mapDoc.presentation?.showHazardOverlay ?? true;
  const showGrid = options.showGridLines ?? mapDoc.presentation?.showGridLines ?? true;
  const visibleLayers = options.visibleLayers ? new Set(options.visibleLayers) : null;
  const isLayerOn = (name) => !visibleLayers || visibleLayers.has(name);

  const scaleX = canvas.width / bw;
  const scaleY = canvas.height / bh;

  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Layer 1: Board Background & Canvas Margin Backdrop
  ctx.fillStyle = pal.canvasBackdrop || '#070e17';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.scale(scaleX, scaleY);
  ctx.translate(bw / 2 + (camera.panX || 0), bh / 2 + (camera.panY || 0));
  ctx.scale(camera.zoom || 1, camera.zoom || 1);
  ctx.translate(-bw / 2, -bh / 2);

  if (isLayerOn('board-background')) {
    ctx.fillStyle = pal.boardBackground || '#0d1f30';
    ctx.fillRect(0, 0, bw, bh);
  }

  // Layer 2: Base Gameplay Cell Terrain
  if (isLayerOn('base-terrain')) {
    for (let r = 0; r < mapDoc.rows; r++) {
      for (let c = 0; c < mapDoc.cols; c++) {
        const cell = mapDoc.grid?.[r]?.[c] || { terrain: 'floor_wood' };
        const x = metrics.padX + c * cs;
        const y = metrics.padY + r * cs;
        const surf = resolveSurfaceColorAndPattern(cell.terrain, theme);
        ctx.fillStyle = surf.color;
        ctx.fillRect(x, y, cs, cs);
        if (surf.pattern !== 'neutral') {
          drawSurfacePatternDetail(ctx, surf.pattern, x, y, cs, cs, cs, 1, isBlueprint);
        }
      }
    }
  }

  // Layer 3: Polygonal Visual Surface Regions (independent of gameplay grid cells!)
  if (isLayerOn('surface-regions')) {
    drawVisualSurfaceRegionsLayer(ctx, mapDoc, theme, metrics, options.onAssetLoad);
  }

  // Grid overlay lines (between surfaces and walls)
  if (showGrid) {
    ctx.strokeStyle = pal.gridLine || 'rgba(27, 54, 80, 0.25)';
    ctx.lineWidth = 1;
    for (let r = 0; r < mapDoc.rows; r++) {
      for (let c = 0; c < mapDoc.cols; c++) {
        ctx.strokeRect(metrics.padX + c * cs, metrics.padY + r * cs, cs, cs);
      }
    }
  }

  // Layer 6 (underlay sublayer: rugs/carpets before walls, or standard furniture after walls? Keep furniture in Layer 6, or draw furniture cleanly below/above walls; keeping walls crisp over floor & rugs under sofas!)
  // Let's follow exact documented order: Layer 4 Architecture -> Layer 5 Openings -> Layer 6 Furniture -> Layer 7 Gameplay Overlays -> Layer 8 Labels -> Layer 9 Frame -> Layer 10 Editor!

  // Layer 4: Architectural Wall Geometry (interrupted at openings)
  if (isLayerOn('architecture-walls')) {
    (mapDoc.walls || []).forEach((wall) => {
      const m = getWallMetrics(wall);
      if (m.length < EPS) return;
      const ops = getWallOpenings(mapDoc, wall.id);
      const spans = getWallSolidSpans(wall, ops);
      spans.forEach((span) => drawSingleWallSpan(ctx, wall, m, span, theme, metrics, false));
    });
  }

  // Layer 5: Openings & Architectural Detailing
  if (isLayerOn('openings-detailing')) {
    const wallById = new Map((mapDoc.walls || []).map((w) => [w.id, w]));
    (mapDoc.openings || []).forEach((op) => {
      const hostWall = wallById.get(op.wallId);
      if (!hostWall) return;
      const isSelected = !isExport && options.overlay?.selection?.kind === 'opening' && options.overlay.selection.id === op.id;
      drawOpeningElement(ctx, op, hostWall, { isSelected, theme, metrics });
    });
  }

  // Layer 6: Furniture & Equipment (resolved via Universal Asset Registry + active Map Drawing Style)
  if (isLayerOn('furniture-equipment')) {
    drawFurnitureEquipmentLayer(ctx, mapDoc, theme, metrics, options.overlay?.selection, isExport, options.onAssetLoad);
  }

  // Layer 7: Gameplay Overlays (Hazards & Start Pawn)
  if (isLayerOn('gameplay-overlays')) {
    if (showHazards) {
      const hazOpacity = Number(mapDoc.presentation?.hazardOpacity ?? theme?.boardDecoration?.hazardOpacity ?? 0.38);
      const rawRgb = {
        haz_blue: '43, 108, 176',
        haz_teal: '44, 122, 123',
        haz_orange: '221, 107, 32',
        haz_purple: '107, 70, 193',
      };
      for (let r = 0; r < mapDoc.rows; r++) {
        for (let c = 0; c < mapDoc.cols; c++) {
          const cell = mapDoc.grid?.[r]?.[c];
          const x = metrics.padX + c * cs, y = metrics.padY + r * cs;
          if (cell?.excluded) {
            ctx.fillStyle = 'rgba(120,120,120,0.28)';
            ctx.fillRect(x,y,cs,cs);
            ctx.strokeStyle = 'rgba(55,55,55,0.6)';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+cs,y+cs);
            ctx.moveTo(x+cs,y); ctx.lineTo(x,y+cs); ctx.stroke();
          } else if (cell?.seasonalHazards) {
            const corners = [[x,y],[x+cs,y],[x+cs,y+cs],[x,y+cs]];
            ['winter','spring','summer','autumn'].forEach((season,i) => {
              const rgb = rawRgb[cell.seasonalHazards[season]];
              if (!rgb) return;
              ctx.fillStyle = `rgba(${rgb}, ${hazOpacity})`;
              ctx.beginPath(); ctx.moveTo(x+cs/2,y+cs/2);
              ctx.lineTo(...corners[i]); ctx.lineTo(...corners[(i+1)%4]); ctx.closePath(); ctx.fill();
            });
          } else if (cell?.hazard && rawRgb[cell.hazard]) {
            ctx.fillStyle = `rgba(${rawRgb[cell.hazard]}, ${hazOpacity})`;
            ctx.fillRect(x,y,cs,cs);
          }
        }
      }
    }
    if (mapDoc.startCoord && mapDoc.startCoord.r >= 0 && mapDoc.startCoord.c >= 0) {
      drawStartPawn(ctx, mapDoc.startCoord.r, mapDoc.startCoord.c, theme, metrics);
    }
  }

  // Layer 8: Labels & Coordinate Markers
  if (isLayerOn('labels-coordinates')) {
    drawLabelsAndCoordinatesLayer(ctx, mapDoc, theme, metrics);
  }

  // Layer 9: Board Decorations & Frame
  if (isLayerOn('board-decorations')) {
    drawBoardDecorationsAndFrameLayer(ctx, mapDoc, theme, metrics);
  }

  // Layer 10: Editor-Only Selection & Placement Indicators (never rendered on exports/thumbnails/comparisons!)
  if (!isExport && isLayerOn('editor-indicators') && options.overlay) {
    drawEditorOverlaysLayer(ctx, mapDoc, options.overlay, theme, metrics);
  }

  ctx.restore();
}

export function renderMapThumbnail(canvas, mapDoc, options = {}) {
  if (!canvas || !mapDoc) return;
  const m = getBoardMetrics(mapDoc);
  const ratio = m.boardW / Math.max(1, m.boardH);
  canvas.height = 270;
  canvas.width = Math.round(270 * ratio);
  renderMapToCanvas(canvas, mapDoc, { isExport: true, themeOverride: options.themeOverride || null });
}
