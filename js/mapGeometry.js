import { getWallMaterial } from './assets.js';

export const EPS = 1e-4;
export const MIN_WALL_LENGTH = 0.12;
export const ENDPOINT_JOIN_TOL = 0.22;
export const OPENING_END_MARGIN = 0.04;

let idSeq = 1;
export function nextMapEntityId(prefix = 'ent') {
  idSeq += 1;
  return `${prefix}-${Date.now().toString(36)}-${idSeq.toString(36)}`;
}

export function roundCoord(val, precision = 6) {
  const f = 10 ** precision;
  return Math.round(val * f) / f;
}

export function pointsEqual(ax, ay, bx, by, tol = 1e-3) {
  return Math.hypot(ax - bx, ay - by) <= tol;
}

export function getWallMetrics(wall) {
  const dx = wall.x2 - wall.x1;
  const dy = wall.y2 - wall.y1;
  const length = Math.hypot(dx, dy);
  if (length < EPS) {
    return {
      dx: 0,
      dy: 0,
      length: 0,
      ux: 1,
      uy: 0,
      nx: 0,
      ny: 1,
      angleRad: 0,
      angleDeg: 0,
    };
  }
  const ux = dx / length;
  const uy = dy / length;
  const nx = -uy;
  const ny = ux;
  const angleRad = Math.atan2(dy, dx);
  const angleDeg = ((angleRad * 180) / Math.PI + 360) % 360;
  return { dx, dy, length, ux, uy, nx, ny, angleRad, angleDeg };
}

export function getPointAlongWall(wall, offset, normalOffset = 0) {
  const m = getWallMetrics(wall);
  return {
    x: roundCoord(wall.x1 + m.ux * offset + m.nx * normalOffset),
    y: roundCoord(wall.y1 + m.uy * offset + m.ny * normalOffset),
    ...m,
  };
}

export function projectPointToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < EPS * EPS) {
    const dist = Math.hypot(px - x1, py - y1);
    return { t: 0, offset: 0, length: 0, x: x1, y: y1, dist, signedNormal: 0 };
  }
  const length = Math.sqrt(lenSq);
  const rawDot = (px - x1) * dx + (py - y1) * dy;
  const tUnclamped = rawDot / lenSq;
  const t = Math.max(0, Math.min(1, tUnclamped));
  const x = x1 + t * dx;
  const y = y1 + t * dy;
  const dist = Math.hypot(px - x, py - y);
  const ux = dx / length;
  const uy = dy / length;
  const nx = -uy;
  const ny = ux;
  const signedNormal = (px - x1) * nx + (py - y1) * ny;
  return {
    t,
    tUnclamped,
    offset: t * length,
    offsetUnclamped: tUnclamped * length,
    length,
    x,
    y,
    dist,
    signedNormal,
    ux,
    uy,
    nx,
    ny,
  };
}

export function syncWallOpeningRefs(mapDoc) {
  if (!mapDoc || !Array.isArray(mapDoc.walls)) return mapDoc;
  const byWall = new Map();
  mapDoc.walls.forEach((w) => byWall.set(w.id, []));
  (mapDoc.openings || []).forEach((op) => {
    if (byWall.has(op.wallId)) {
      byWall.get(op.wallId).push(op);
    }
  });
  mapDoc.walls.forEach((w) => {
    const list = byWall.get(w.id) || [];
    list.sort((a, b) => a.offset - b.offset);
    w.openingIds = list.map((o) => o.id);
  });
  return mapDoc;
}

export function getWallOpenings(mapDoc, wallId) {
  return (mapDoc.openings || [])
    .filter((op) => op.wallId === wallId)
    .sort((a, b) => a.offset - b.offset);
}

export function getWallSolidSpans(wall, openingsOnWall = []) {
  const { length } = getWallMetrics(wall);
  if (length < EPS) return [];
  if (!openingsOnWall.length) {
    return [{ start: 0, end: length, atWallStart: true, atWallEnd: true }];
  }
  const intervals = openingsOnWall
    .map((op) => ({
      start: Math.max(0, op.offset - op.width / 2),
      end: Math.min(length, op.offset + op.width / 2),
    }))
    .filter((iv) => iv.end - iv.start > EPS)
    .sort((a, b) => a.start - b.start);

  const spans = [];
  let cursor = 0;
  intervals.forEach((iv) => {
    if (iv.start > cursor + EPS) {
      spans.push({
        start: cursor,
        end: iv.start,
        atWallStart: cursor <= EPS,
        atWallEnd: false,
      });
    }
    cursor = Math.max(cursor, iv.end);
  });
  if (length > cursor + EPS) {
    spans.push({
      start: cursor,
      end: length,
      atWallStart: cursor <= EPS,
      atWallEnd: true,
    });
  }
  return spans;
}

export function createCanonicalWall({
  id,
  x1,
  y1,
  x2,
  y2,
  type = 'wall',
  thickness,
  styleRef,
  assemblyId = null,
}) {
  const mat = getWallMaterial(type);
  return {
    id: id || nextMapEntityId('wall'),
    x1: roundCoord(x1),
    y1: roundCoord(y1),
    x2: roundCoord(x2),
    y2: roundCoord(y2),
    thickness: typeof thickness === 'number' ? thickness : mat.thickness,
    type: mat.id,
    styleRef: styleRef || mat.styleRef,
    openingIds: [],
    assemblyId,
  };
}

export function createCanonicalOpening({
  id,
  wallId,
  offset,
  width,
  type = 'window',
  assetId,
  hingeSide = 'start',
  openDir = 1,
  sillSide = 1,
  assemblyId = null,
}) {
  const defaultWidth = type === 'door' ? 0.68 : 0.70;
  return {
    id: id || nextMapEntityId('open'),
    wallId,
    offset: roundCoord(offset),
    width: roundCoord(typeof width === 'number' ? width : defaultWidth),
    type,
    assetId: assetId || (type === 'door' ? 'arch_panel_door' : 'arch_sash_window'),
    hingeSide: hingeSide === 'end' ? 'end' : 'start',
    openDir: openDir === -1 ? -1 : 1,
    sillSide: sillSide === -1 ? -1 : 1,
    assemblyId,
  };
}

// ==================== STAGE C: SIMULTANEOUS SNAPPING & CONSTRAINT SOLVER ====================

export function snapScalar(val, step) {
  if (!step || step <= 0) return roundCoord(val);
  return roundCoord(Math.round(val / step) * step);
}

export function collectWallEndpoints(mapDoc, excludeWallIds = new Set()) {
  const pts = [];
  (mapDoc?.walls || []).forEach((w) => {
    if (excludeWallIds.has(w.id)) return;
    pts.push({ x: w.x1, y: w.y1, wallId: w.id, end: 1 });
    pts.push({ x: w.x2, y: w.y2, wallId: w.id, end: 2 });
  });
  return pts;
}

export function findNearestEndpoint(endpoints, x, y, maxTol = ENDPOINT_JOIN_TOL) {
  let best = null;
  let bestDist = maxTol;
  endpoints.forEach((ep) => {
    const d = Math.hypot(ep.x - x, ep.y - y);
    if (d <= bestDist) {
      bestDist = d;
      best = { ...ep, dist: d };
    }
  });
  return best;
}

function isAngleAlignedWithStep(ax, ay, bx, by, angleStepDeg) {
  if (!angleStepDeg || angleStepDeg <= 0) return true;
  const len = Math.hypot(bx - ax, by - ay);
  if (len < EPS) return true;
  const deg = (((Math.atan2(by - ay, bx - ax) * 180) / Math.PI) % 360 + 360) % 360;
  const nearest = Math.round(deg / angleStepDeg) * angleStepDeg;
  const diff = Math.abs(deg - nearest);
  return diff < 0.35 || Math.abs(diff - 360) < 0.35;
}

/**
 * Resolves a proposed architectural point (start vertex or constrained end vertex)
 * satisfying Spatial Snapping, Angular Constraints, and Contextual Endpoint Joining
 * simultaneously without snapping to grid and then rotating off-grid.
 */
export function resolveArchitecturalVertex(mapDoc, rawX, rawY, {
  anchor = null,
  chainStart = null,
  spatialSnap = 0.25,
  angleSnap = 45,
  contextualSnap = true,
  altBypass = false,
  excludeWallIds = new Set(),
} = {}) {
  const effSpatial = altBypass ? 0 : Number(spatialSnap || 0);
  const effAngle = altBypass ? 0 : Number(angleSnap || 0);
  const effContext = !altBypass && Boolean(contextualSnap);

  const endpoints = collectWallEndpoints(mapDoc, excludeWallIds);
  if (chainStart) {
    endpoints.unshift({ x: chainStart.x, y: chainStart.y, wallId: '__chain_start__', end: 0, isChainStart: true });
  }

  const buildAlignmentGuides = (rx, ry) => {
    if (!effContext) return [];
    const guides = [];
    for (const ep of endpoints) {
      if (pointsEqual(ep.x, ep.y, rx, ry)) continue;
      if (Math.abs(ep.x - rx) < 1e-3 && Math.abs(ep.y - ry) <= 6) {
        guides.push({ x1: ep.x, y1: ep.y, x2: rx, y2: ry });
        if (guides.length >= 2) break;
      } else if (Math.abs(ep.y - ry) < 1e-3 && Math.abs(ep.x - rx) <= 6) {
        guides.push({ x1: ep.x, y1: ep.y, x2: rx, y2: ry });
        if (guides.length >= 2) break;
      }
    }
    return guides;
  };

  // 1. Start-point resolution (no anchor ray yet)
  if (!anchor) {
    if (effContext) {
      const joined = findNearestEndpoint(endpoints, rawX, rawY, ENDPOINT_JOIN_TOL);
      if (joined) {
        return {
          x: roundCoord(joined.x),
          y: roundCoord(joined.y),
          joinedEndpoint: true,
          closedChain: Boolean(joined.isChainStart),
          guides: buildAlignmentGuides(joined.x, joined.y),
        };
      }
    }
    const sx = snapScalar(rawX, effSpatial);
    const sy = snapScalar(rawY, effSpatial);
    return {
      x: sx,
      y: sy,
      joinedEndpoint: false,
      closedChain: false,
      guides: buildAlignmentGuides(sx, sy),
    };
  }

  // 2. End-point resolution relative to `anchor`
  const ax = anchor.x;
  const ay = anchor.y;

  // Priority A: Contextual Endpoint Joining (closing chain or joining existing vertex on valid ray)
  if (effContext) {
    // Allow closing polygon to chainStart even if arbitrary closing segment angle
    if (chainStart && !pointsEqual(chainStart.x, chainStart.y, ax, ay)) {
      if (Math.hypot(rawX - chainStart.x, rawY - chainStart.y) <= ENDPOINT_JOIN_TOL) {
        return {
          x: roundCoord(chainStart.x),
          y: roundCoord(chainStart.y),
          joinedEndpoint: true,
          closedChain: true,
          guides: buildAlignmentGuides(chainStart.x, chainStart.y),
        };
      }
    }

    const candidateEps = endpoints.filter(
      (ep) =>
        !pointsEqual(ep.x, ep.y, ax, ay) &&
        isAngleAlignedWithStep(ax, ay, ep.x, ep.y, effAngle)
    );
    const joined = findNearestEndpoint(candidateEps, rawX, rawY, ENDPOINT_JOIN_TOL);
    if (joined) {
      return {
        x: roundCoord(joined.x),
        y: roundCoord(joined.y),
        joinedEndpoint: true,
        closedChain: Boolean(joined.isChainStart),
        guides: buildAlignmentGuides(joined.x, joined.y),
      };
    }
  }

  // Priority B: Unrestricted angle (Free angle, with or without spatial grid)
  if (effAngle <= 0) {
    const sx = snapScalar(rawX, effSpatial);
    const sy = snapScalar(rawY, effSpatial);
    return {
      x: sx,
      y: sy,
      joinedEndpoint: false,
      closedChain: false,
      guides: buildAlignmentGuides(sx, sy),
    };
  }

  // Priority C: Simultaneous Spatial + Angular Constraint Resolution!
  const candidates = [];

  const addCardinalCandidates = () => {
    // Horizontal (0 / 180 deg)
    const hx = effSpatial > 0 ? snapScalar(rawX, effSpatial) : roundCoord(rawX);
    candidates.push({ x: hx, y: roundCoord(ay) });
    // Vertical (90 / 270 deg)
    const vy = effSpatial > 0 ? snapScalar(rawY, effSpatial) : roundCoord(rawY);
    candidates.push({ x: roundCoord(ax), y: vy });
  };

  const addDiagonal45Candidates = () => {
    const dx = rawX - ax;
    const dy = rawY - ay;
    if (effSpatial > 0) {
      const s = effSpatial;
      // +45 / 225 deg: y - ay = x - ax -> exact s-step increments k*s (satisfies BOTH global s-grid when anchor on s-grid AND exact 45 deg!)
      const isGlobalDiff1 = Math.abs(((ay - ax) / s) - Math.round((ay - ax) / s)) < 1e-4;
      if (isGlobalDiff1) {
        const xPlus = snapScalar(ax + (dx + dy) / 2, s);
        candidates.push({ x: xPlus, y: roundCoord(ay + (xPlus - ax)) });
      } else {
        const k1 = Math.round((dx + dy) / (2 * s));
        candidates.push({ x: roundCoord(ax + k1 * s), y: roundCoord(ay + k1 * s) });
      }

      // 135 / 315 deg: y - ay = -(x - ax)
      const isGlobalDiff2 = Math.abs(((ay + ax) / s) - Math.round((ay + ax) / s)) < 1e-4;
      if (isGlobalDiff2) {
        const xMinus = snapScalar(ax + (dx - dy) / 2, s);
        candidates.push({ x: xMinus, y: roundCoord(ay - (xMinus - ax)) });
      } else {
        const k2 = Math.round((dx - dy) / (2 * s));
        candidates.push({ x: roundCoord(ax + k2 * s), y: roundCoord(ay - k2 * s) });
      }
    } else {
      const p1 = (dx + dy) / 2;
      candidates.push({ x: roundCoord(ax + p1), y: roundCoord(ay + p1) });
      const p2 = (dx - dy) / 2;
      candidates.push({ x: roundCoord(ax + p2), y: roundCoord(ay - p2) });
    }
  };

  if (effAngle === 90) {
    addCardinalCandidates();
  } else if (effAngle === 45) {
    addCardinalCandidates();
    addDiagonal45Candidates();
  } else {
    // General angular increments (e.g. 15 deg): use exact lattice solver on 0/45/90 multiples, ray projection on intermediate angles
    addCardinalCandidates();
    if (45 % effAngle === 0) addDiagonal45Candidates();
    for (let deg = 0; deg < 180; deg += effAngle) {
      if (deg % 45 === 0) continue;
      const rad = (deg * Math.PI) / 180;
      const ux = Math.cos(rad);
      const uy = Math.sin(rad);
      const projLen = (rawX - ax) * ux + (rawY - ay) * uy;
      const snappedLen = effSpatial > 0 ? Math.round(projLen / effSpatial) * effSpatial : projLen;
      candidates.push({
        x: roundCoord(ax + ux * snappedLen),
        y: roundCoord(ay + uy * snappedLen),
      });
    }
  }

  let best = candidates[0] || { x: roundCoord(rawX), y: roundCoord(rawY) };
  let bestDist = Infinity;
  candidates.forEach((pt) => {
    const d = Math.hypot(pt.x - rawX, pt.y - rawY);
    if (d < bestDist) {
      bestDist = d;
      best = pt;
    }
  });

  // Check if the resolved grid+angle point lands on an existing endpoint
  const exactJoin = effContext ? findNearestEndpoint(endpoints, best.x, best.y, 1e-3) : null;

  return {
    x: best.x,
    y: best.y,
    joinedEndpoint: Boolean(exactJoin),
    closedChain: Boolean(exactJoin?.isChainStart),
    guides: buildAlignmentGuides(best.x, best.y),
  };
}

// ==================== WALL CONSTRUCTION & EDITING ====================

export function findDuplicateWall(mapDoc, x1, y1, x2, y2, excludeId = null) {
  return (mapDoc.walls || []).find((w) => {
    if (w.id === excludeId) return false;
    const sameDir = pointsEqual(w.x1, w.y1, x1, y1) && pointsEqual(w.x2, w.y2, x2, y2);
    const revDir = pointsEqual(w.x1, w.y1, x2, y2) && pointsEqual(w.x2, w.y2, x1, y1);
    return sameDir || revDir;
  }) || null;
}

export function addWallSegment(mapDoc, { x1, y1, x2, y2, type = 'wall', thickness }) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < MIN_WALL_LENGTH) {
    return { ok: false, reason: 'Wall segment is shorter than minimum architectural length (0.12 tiles).' };
  }
  const dup = findDuplicateWall(mapDoc, x1, y1, x2, y2);
  if (dup) {
    if (dup.type !== type) {
      const mat = getWallMaterial(type);
      dup.type = mat.id;
      dup.thickness = typeof thickness === 'number' ? thickness : mat.thickness;
      dup.styleRef = mat.styleRef;
      return { ok: true, wall: dup, updatedExisting: true };
    }
    return { ok: false, reason: 'Duplicate coincident wall segment skipped.' };
  }
  const wall = createCanonicalWall({ x1, y1, x2, y2, type, thickness });
  mapDoc.walls.push(wall);
  syncWallOpeningRefs(mapDoc);
  return { ok: true, wall };
}

export function buildRectangularRoomPreview(p1, p2, type = 'wall', thickness) {
  const minX = roundCoord(Math.min(p1.x, p2.x));
  const maxX = roundCoord(Math.max(p1.x, p2.x));
  const minY = roundCoord(Math.min(p1.y, p2.y));
  const maxY = roundCoord(Math.max(p1.y, p2.y));
  const w = maxX - minX;
  const h = maxY - minY;

  const segments = [];
  if (w >= MIN_WALL_LENGTH && h >= MIN_WALL_LENGTH) {
    segments.push(createCanonicalWall({ id: 'ghost-top', x1: minX, y1: minY, x2: maxX, y2: minY, type, thickness }));
    segments.push(createCanonicalWall({ id: 'ghost-right', x1: maxX, y1: minY, x2: maxX, y2: maxY, type, thickness }));
    segments.push(createCanonicalWall({ id: 'ghost-bottom', x1: maxX, y1: maxY, x2: minX, y2: maxY, type, thickness }));
    segments.push(createCanonicalWall({ id: 'ghost-left', x1: minX, y1: maxY, x2: minX, y2: minY, type, thickness }));
  } else if (w >= MIN_WALL_LENGTH) {
    segments.push(createCanonicalWall({ id: 'ghost-line', x1: minX, y1: minY, x2: maxX, y2: minY, type, thickness }));
  } else if (h >= MIN_WALL_LENGTH) {
    segments.push(createCanonicalWall({ id: 'ghost-line', x1: minX, y1: minY, x2: minX, y2: maxY, type, thickness }));
  }
  return { minX, maxX, minY, maxY, width: roundCoord(w), height: roundCoord(h), segments };
}

export function commitRectangularRoom(mapDoc, p1, p2, type = 'wall', thickness) {
  const preview = buildRectangularRoomPreview(p1, p2, type, thickness);
  if (preview.width < MIN_WALL_LENGTH || preview.height < MIN_WALL_LENGTH) {
    return { ok: false, reason: 'Room dimensions are too small.' };
  }
  const created = [];
  preview.segments.forEach((seg) => {
    const res = addWallSegment(mapDoc, {
      x1: seg.x1,
      y1: seg.y1,
      x2: seg.x2,
      y2: seg.y2,
      type,
      thickness,
    });
    if (res.ok && res.wall) created.push(res.wall);
  });
  syncWallOpeningRefs(mapDoc);
  return { ok: created.length > 0, walls: created };
}

function minimumLengthForWallOpenings(mapDoc, wallId) {
  const ops = getWallOpenings(mapDoc, wallId);
  if (!ops.length) return MIN_WALL_LENGTH;
  const totalWidth = ops.reduce((acc, op) => acc + op.width + OPENING_END_MARGIN, OPENING_END_MARGIN);
  return Math.max(MIN_WALL_LENGTH, totalWidth);
}

function fitOpeningsAfterEndpointChange(mapDoc, wall, oldLen, newLen, movedEnd) {
  const ops = getWallOpenings(mapDoc, wall.id);
  if (!ops.length) return true;
  if (newLen + EPS < minimumLengthForWallOpenings(mapDoc, wall.id)) {
    return false;
  }
  const deltaLen = newLen - oldLen;
  if (movedEnd === 1) {
    // Shift offsets so openings stay anchored in world space relative to fixed endpoint 2
    ops.forEach((op) => {
      op.offset = roundCoord(op.offset + deltaLen);
    });
  }
  // Clamp sequentially from start and end so no opening exceeds [margin + w/2, newLen - margin - w/2] or overlaps
  let cursor = OPENING_END_MARGIN;
  ops.forEach((op) => {
    const minOff = cursor + op.width / 2;
    if (op.offset < minOff) op.offset = roundCoord(minOff);
    cursor = op.offset + op.width / 2 + OPENING_END_MARGIN;
  });
  let revCursor = newLen - OPENING_END_MARGIN;
  for (let i = ops.length - 1; i >= 0; i--) {
    const op = ops[i];
    const maxOff = revCursor - op.width / 2;
    if (op.offset > maxOff) op.offset = roundCoord(maxOff);
    revCursor = op.offset - op.width / 2 - OPENING_END_MARGIN;
  }
  return true;
}

/**
 * Moves endpoint 1 or 2 of `wallId` to `(nx, ny)`.
 * When `keepConnected` is true, any walls sharing the original vertex move their
 * shared endpoint cleanly with it so corners stay joined.
 */
export function moveWallEndpoint(mapDoc, wallId, endIndex, nx, ny, { keepConnected = true } = {}) {
  const target = mapDoc.walls.find((w) => w.id === wallId);
  if (!target) return { ok: false, reason: 'Wall not found.' };
  if (target.assemblyId) {
    return { ok: false, reason: 'Ungroup this bay window prefab before dragging individual bay vertices.' };
  }

  const origX = endIndex === 1 ? target.x1 : target.x2;
  const origY = endIndex === 1 ? target.y1 : target.y2;

  const affected = [];
  mapDoc.walls.forEach((w) => {
    if (w.id === wallId) {
      affected.push({ wall: w, end: endIndex });
    } else if (keepConnected && !w.assemblyId) {
      if (pointsEqual(w.x1, w.y1, origX, origY)) affected.push({ wall: w, end: 1 });
      else if (pointsEqual(w.x2, w.y2, origX, origY)) affected.push({ wall: w, end: 2 });
    }
  });

  // Validate lengths and opening capacity before mutating
  for (const item of affected) {
    const fx = item.end === 1 ? item.wall.x2 : item.wall.x1;
    const fy = item.end === 1 ? item.wall.y2 : item.wall.y1;
    const newLen = Math.hypot(nx - fx, ny - fy);
    const minReq = minimumLengthForWallOpenings(mapDoc, item.wall.id);
    if (newLen + 1e-4 < minReq) {
      return {
        ok: false,
        reason: `Wall "${item.wall.id}" cannot shrink below ${minReq.toFixed(2)} tiles due to attached openings.`,
      };
    }
  }

  affected.forEach((item) => {
    const oldLen = getWallMetrics(item.wall).length;
    if (item.end === 1) {
      item.wall.x1 = roundCoord(nx);
      item.wall.y1 = roundCoord(ny);
    } else {
      item.wall.x2 = roundCoord(nx);
      item.wall.y2 = roundCoord(ny);
    }
    const newLen = getWallMetrics(item.wall).length;
    fitOpeningsAfterEndpointChange(mapDoc, item.wall, oldLen, newLen, item.end);
  });

  syncWallOpeningRefs(mapDoc);
  return { ok: true, movedWallsCount: affected.length };
}

/**
 * Translates an entire wall segment by (dx, dy), maintaining attached openings
 * and optionally stretching directly connected wall vertices so rooms remain sealed.
 */
export function moveWallSegment(mapDoc, wallId, dx, dy, { keepConnected = true } = {}) {
  const target = mapDoc.walls.find((w) => w.id === wallId);
  if (!target) return { ok: false, reason: 'Wall not found.' };
  if (target.assemblyId) {
    return { ok: false, reason: 'Select or ungroup the bay window assembly to move it.' };
  }
  if (Math.abs(dx) < 1e-6 && Math.abs(dy) < 1e-6) return { ok: true };

  const ox1 = target.x1;
  const oy1 = target.y1;
  const ox2 = target.x2;
  const oy2 = target.y2;
  const nx1 = roundCoord(ox1 + dx);
  const ny1 = roundCoord(oy1 + dy);
  const nx2 = roundCoord(ox2 + dx);
  const ny2 = roundCoord(oy2 + dy);

  const connected = [];
  if (keepConnected) {
    mapDoc.walls.forEach((w) => {
      if (w.id === wallId || w.assemblyId) return;
      const m1 = pointsEqual(w.x1, w.y1, ox1, oy1) || pointsEqual(w.x1, w.y1, ox2, oy2);
      const m2 = pointsEqual(w.x2, w.y2, ox1, oy1) || pointsEqual(w.x2, w.y2, ox2, oy2);
      if (m1 || m2) {
        const px1 = m1 ? roundCoord(w.x1 + dx) : w.x1;
        const py1 = m1 ? roundCoord(w.y1 + dy) : w.y1;
        const px2 = m2 ? roundCoord(w.x2 + dx) : w.x2;
        const py2 = m2 ? roundCoord(w.y2 + dy) : w.y2;
        const newLen = Math.hypot(px2 - px1, py2 - py1);
        const minReq = minimumLengthForWallOpenings(mapDoc, w.id);
        connected.push({ wall: w, m1, m2, px1, py1, px2, py2, newLen, minReq });
      }
    });

    const invalid = connected.find((c) => c.newLen + 1e-4 < c.minReq);
    if (invalid) {
      return {
        ok: false,
        reason: 'Connected wall with openings would become too short; hold Alt to move detached.',
      };
    }
  }

  target.x1 = nx1;
  target.y1 = ny1;
  target.x2 = nx2;
  target.y2 = ny2;

  connected.forEach((c) => {
    const oldLen = getWallMetrics(c.wall).length;
    c.wall.x1 = c.px1;
    c.wall.y1 = c.py1;
    c.wall.x2 = c.px2;
    c.wall.y2 = c.py2;
    if (c.m1 !== c.m2) {
      fitOpeningsAfterEndpointChange(mapDoc, c.wall, oldLen, c.newLen, c.m1 ? 1 : 2);
    }
  });

  syncWallOpeningRefs(mapDoc);
  return { ok: true };
}

/**
 * Splits `wallId` at `splitOffset` (distance from x1,y1 in tile units), migrating attached
 * openings cleanly to the appropriate resulting wall segment without altering world positions.
 */
export function splitWallAtOffset(mapDoc, wallId, splitOffset) {
  const idx = mapDoc.walls.findIndex((w) => w.id === wallId);
  if (idx < 0) return { ok: false, reason: 'Wall not found.' };
  const wall = mapDoc.walls[idx];
  if (wall.assemblyId) {
    return { ok: false, reason: 'Ungroup bay assembly before splitting its facets.' };
  }

  const m = getWallMetrics(wall);
  const s = typeof splitOffset === 'number' ? splitOffset : m.length / 2;
  if (s < MIN_WALL_LENGTH || m.length - s < MIN_WALL_LENGTH) {
    return { ok: false, reason: 'Split point is too close to a wall endpoint.' };
  }

  const ops = getWallOpenings(mapDoc, wall.id);
  const straddling = ops.find(
    (op) => s > op.offset - op.width / 2 - OPENING_END_MARGIN && s < op.offset + op.width / 2 + OPENING_END_MARGIN
  );
  if (straddling) {
    return { ok: false, reason: 'Cannot split a wall directly across an attached door or window.' };
  }

  const mx = roundCoord(wall.x1 + m.ux * s);
  const my = roundCoord(wall.y1 + m.uy * s);

  const w1 = createCanonicalWall({
    x1: wall.x1,
    y1: wall.y1,
    x2: mx,
    y2: my,
    type: wall.type,
    thickness: wall.thickness,
    styleRef: wall.styleRef,
  });
  const w2 = createCanonicalWall({
    x1: mx,
    y1: my,
    x2: wall.x2,
    y2: wall.y2,
    type: wall.type,
    thickness: wall.thickness,
    styleRef: wall.styleRef,
  });

  ops.forEach((op) => {
    if (op.offset < s) {
      op.wallId = w1.id;
    } else {
      op.wallId = w2.id;
      op.offset = roundCoord(op.offset - s);
    }
  });

  mapDoc.walls.splice(idx, 1, w1, w2);
  syncWallOpeningRefs(mapDoc);
  return { ok: true, firstWall: w1, secondWall: w2, splitPoint: { x: mx, y: my } };
}

export function deleteWallSegment(mapDoc, wallId) {
  const idx = mapDoc.walls.findIndex((w) => w.id === wallId);
  if (idx < 0) return { ok: false };
  const wall = mapDoc.walls[idx];
  if (wall.assemblyId) {
    return deleteBayWindowAssembly(mapDoc, wall.assemblyId);
  }
  const removedOpenings = (mapDoc.openings || []).filter((op) => op.wallId === wallId);
  mapDoc.openings = (mapDoc.openings || []).filter((op) => op.wallId !== wallId);
  mapDoc.walls.splice(idx, 1);
  syncWallOpeningRefs(mapDoc);
  return { ok: true, removedWall: wall, removedOpeningsCount: removedOpenings.length };
}

// ==================== STAGE D: WALL-ATTACHED WINDOWS & DOORS ====================

export function validateOpeningOnWall(mapDoc, wall, offset, width, ignoreOpeningId = null) {
  const m = getWallMetrics(wall);
  if (m.length < width + OPENING_END_MARGIN * 2 - 1e-4) {
    return { valid: false, reason: 'Host wall is shorter than opening width.' };
  }
  const minOff = width / 2 + OPENING_END_MARGIN;
  const maxOff = m.length - width / 2 - OPENING_END_MARGIN;
  if (offset < minOff - 1e-4 || offset > maxOff + 1e-4) {
    return { valid: false, reason: 'Opening extends beyond wall endpoint.' };
  }

  const siblings = getWallOpenings(mapDoc, wall.id).filter((op) => op.id !== ignoreOpeningId);
  const s0 = offset - width / 2;
  const s1 = offset + width / 2;
  const overlap = siblings.find((op) => {
    const o0 = op.offset - op.width / 2;
    const o1 = op.offset + op.width / 2;
    return o1 > s0 + 0.02 && o0 < s1 - 0.02;
  });
  if (overlap) {
    return { valid: false, reason: 'Overlaps an existing opening on this wall.' };
  }
  return { valid: true, reason: '' };
}

/**
 * Projects pointer `(tx, ty)` onto the nearest wall segment and computes a snapped,
 * clamped opening placement preview. Continues to attach contextually even when
 * ordinary spatial snapping is Free (`0`), and works on arbitrary diagonal angles!
 */
export function resolveOpeningPlacement(mapDoc, tx, ty, {
  type = 'window',
  width,
  hingeSide = 'start',
  openDir = 1,
  sillSide = 1,
  spatialSnap = 0.25,
  altBypass = false,
  maxCaptureDist = 0.72,
  ignoreOpeningId = null,
  lockWallId = null,
} = {}) {
  const effWidth = typeof width === 'number' ? width : (type === 'door' ? 0.68 : 0.70);
  let bestWall = null;
  let bestProj = null;

  (mapDoc.walls || []).forEach((w) => {
    if (lockWallId && w.id !== lockWallId) return;
    const proj = projectPointToSegment(tx, ty, w.x1, w.y1, w.x2, w.y2);
    if (proj.length < MIN_WALL_LENGTH) return;
    if (!lockWallId && proj.dist > maxCaptureDist) return;
    if (!bestProj || proj.dist < bestProj.dist) {
      bestWall = w;
      bestProj = proj;
    }
  });

  if (!bestWall || !bestProj) return null;

  const L = bestProj.length;
  let offset = bestProj.offset;

  // Support automatic wall-midpoint centring and regular distance increments along wall
  if (!altBypass) {
    if (Math.abs(offset - L / 2) <= 0.09) {
      offset = L / 2;
    } else if (spatialSnap > 0) {
      offset = Math.round(offset / spatialSnap) * spatialSnap;
    }
  }

  const minOff = effWidth / 2 + OPENING_END_MARGIN;
  const maxOff = L - effWidth / 2 - OPENING_END_MARGIN;
  if (maxOff >= minOff) {
    offset = Math.max(minOff, Math.min(maxOff, offset));
  } else {
    offset = L / 2;
  }
  offset = roundCoord(offset);

  const check = validateOpeningOnWall(mapDoc, bestWall, offset, effWidth, ignoreOpeningId);
  const opening = createCanonicalOpening({
    id: ignoreOpeningId || 'ghost-opening',
    wallId: bestWall.id,
    offset,
    width: effWidth,
    type,
    hingeSide,
    openDir,
    sillSide,
  });

  return {
    hostWall: bestWall,
    opening,
    offset,
    valid: check.valid,
    reason: check.reason,
    angleDeg: getWallMetrics(bestWall).angleDeg,
  };
}

export function placeOpeningOnWall(mapDoc, resolved) {
  if (!resolved || !resolved.valid || !resolved.hostWall) {
    return { ok: false, reason: resolved?.reason || 'No valid host wall under cursor.' };
  }
  const created = createCanonicalOpening({
    wallId: resolved.hostWall.id,
    offset: resolved.offset,
    width: resolved.opening.width,
    type: resolved.opening.type,
    hingeSide: resolved.opening.hingeSide,
    openDir: resolved.opening.openDir,
    sillSide: resolved.opening.sillSide,
  });
  mapDoc.openings.push(created);
  syncWallOpeningRefs(mapDoc);
  return { ok: true, opening: created };
}

// ==================== STAGE D: PARAMETRIC VICTORIAN BAY WINDOW PREFAB ====================

export function computeBayWindowGeometry({
  cx,
  cy,
  ux,
  uy,
  outwardDir = 1,
  width = 1.0,
  depth = 0.25,
  shoulderAngle = 45,
}) {
  const dir = outwardDir === -1 ? -1 : 1;
  const nx = -uy * dir;
  const ny = ux * dir;

  const clampedAngle = Math.max(25, Math.min(90, shoulderAngle));
  const maxShoulderRun = Math.max(0.05, (width - 0.22) / 2);
  let rawShoulderRun = clampedAngle >= 89.9 ? 0 : depth / Math.tan((clampedAngle * Math.PI) / 180);
  let effectiveDepth = depth;
  if (rawShoulderRun > maxShoulderRun) {
    rawShoulderRun = maxShoulderRun;
    effectiveDepth = clampedAngle >= 89.9 ? depth : rawShoulderRun * Math.tan((clampedAngle * Math.PI) / 180);
  }

  const halfW = width / 2;
  const halfFront = halfW - rawShoulderRun;

  const v0 = {
    x: roundCoord(cx - ux * halfW),
    y: roundCoord(cy - uy * halfW),
  };
  const v1 = {
    x: roundCoord(cx - ux * halfFront + nx * effectiveDepth),
    y: roundCoord(cy - uy * halfFront + ny * effectiveDepth),
  };
  const v2 = {
    x: roundCoord(cx + ux * halfFront + nx * effectiveDepth),
    y: roundCoord(cy + uy * halfFront + ny * effectiveDepth),
  };
  const v3 = {
    x: roundCoord(cx + ux * halfW),
    y: roundCoord(cy + uy * halfW),
  };

  return {
    v0,
    v1,
    v2,
    v3,
    ux,
    uy,
    nx,
    ny,
    outwardDir: dir,
    effectiveDepth: roundCoord(effectiveDepth),
    frontWidth: roundCoord(halfFront * 2),
    shoulderLength: roundCoord(Math.hypot(v1.x - v0.x, v1.y - v0.y)),
  };
}

export function resolveBayWindowPlacement(mapDoc, tx, ty, {
  width = 1.5,
  depth = 0.375,
  shoulderAngle = 45,
  outwardDir = 1,
  glazing = 'all',
  spatialSnap = 0.25,
  altBypass = false,
  maxCaptureDist = 0.85,
} = {}) {
  let bestWall = null;
  let bestProj = null;

  (mapDoc.walls || []).forEach((w) => {
    if (w.assemblyId) return; // Do not nest a bay directly onto an existing bay facet
    const proj = projectPointToSegment(tx, ty, w.x1, w.y1, w.x2, w.y2);
    if (proj.length < MIN_WALL_LENGTH || proj.dist > maxCaptureDist) return;
    if (!bestProj || proj.dist < bestProj.dist) {
      bestWall = w;
      bestProj = proj;
    }
  });

  if (!bestWall || !bestProj) return null;

  const L = bestProj.length;
  let offset = bestProj.offset;
  if (!altBypass) {
    if (Math.abs(offset - L / 2) <= 0.1) offset = L / 2;
    else if (spatialSnap > 0) offset = Math.round(offset / spatialSnap) * spatialSnap;
  }

  if (L >= width) {
    offset = Math.max(width / 2, Math.min(L - width / 2, offset));
  } else {
    offset = L / 2;
  }
  offset = roundCoord(offset);

  const m = getWallMetrics(bestWall);
  const s0 = offset - width / 2;
  const s1 = offset + width / 2;
  let valid = s0 >= -EPS && s1 <= L + EPS;
  let reason = valid ? '' : 'Host wall is shorter than bay window width.';

  if (valid) {
    const ops = getWallOpenings(mapDoc, bestWall.id);
    const conflict = ops.find((op) => {
      const o0 = op.offset - op.width / 2;
      const o1 = op.offset + op.width / 2;
      return o1 > s0 + EPS && o0 < s1 - EPS;
    });
    if (conflict) {
      valid = false;
      reason = 'Overlaps an existing door or window on this wall.';
    }
  }

  const cx = bestWall.x1 + m.ux * offset;
  const cy = bestWall.y1 + m.uy * offset;
  const geom = computeBayWindowGeometry({
    cx,
    cy,
    ux: m.ux,
    uy: m.uy,
    outwardDir,
    width,
    depth,
    shoulderAngle,
  });

  return {
    hostWall: bestWall,
    offset,
    width,
    depth,
    shoulderAngle,
    outwardDir,
    glazing,
    geom,
    valid,
    reason,
    angleDeg: m.angleDeg,
  };
}

function populateBayGlazingOpenings(mapDoc, assemblyId, walls3, glazing, outwardDir) {
  const [wLeft, wFront, wRight] = walls3;
  const openingIds = [];
  const addFacetWindow = (facetWall, suffix) => {
    const fm = getWallMetrics(facetWall);
    if (fm.length < 0.18) return;
    const winW = Math.max(0.14, Math.min(fm.length - 0.08, fm.length * 0.74));
    const win = createCanonicalOpening({
      id: `${assemblyId}-win-${suffix}`,
      wallId: facetWall.id,
      offset: fm.length / 2,
      width: winW,
      type: 'window',
      assetId: 'arch_sash_window',
      sillSide: outwardDir,
      assemblyId,
    });
    mapDoc.openings.push(win);
    openingIds.push(win.id);
  };

  if (glazing === 'all' || glazing === 'shoulders_only') addFacetWindow(wLeft, 'left');
  if (glazing === 'all' || glazing === 'front_only') addFacetWindow(wFront, 'front');
  if (glazing === 'all' || glazing === 'shoulders_only') addFacetWindow(wRight, 'right');
  return openingIds;
}

export function attachBayWindowToWall(mapDoc, {
  wallId,
  offset,
  width = 1.0,
  depth = 0.25,
  shoulderAngle = 45,
  outwardDir = 1,
  glazing = 'all',
  wallThickness,
  wallType,
  assemblyId,
}) {
  const wallIdx = mapDoc.walls.findIndex((w) => w.id === wallId);
  if (wallIdx < 0) return { ok: false, reason: 'Host wall not found' };
  const hostWall = mapDoc.walls[wallIdx];
  const m = getWallMetrics(hostWall);

  const s0 = offset - width / 2;
  const s1 = offset + width / 2;
  if (s0 < -EPS || s1 > m.length + EPS) {
    return { ok: false, reason: 'Bay window extends beyond host wall endpoints' };
  }

  const existingOpenings = getWallOpenings(mapDoc, hostWall.id);
  const conflict = existingOpenings.find((op) => {
    const o0 = op.offset - op.width / 2;
    const o1 = op.offset + op.width / 2;
    return o1 > s0 + EPS && o0 < s1 - EPS;
  });
  if (conflict) {
    return { ok: false, reason: 'Bay window overlaps an existing opening on host wall' };
  }

  const cx = hostWall.x1 + m.ux * offset;
  const cy = hostWall.y1 + m.uy * offset;
  const thickness = typeof wallThickness === 'number' ? wallThickness : hostWall.thickness;
  const type = wallType || hostWall.type || 'wall';
  const id = assemblyId || nextMapEntityId('bay');

  const geom = computeBayWindowGeometry({
    cx,
    cy,
    ux: m.ux,
    uy: m.uy,
    outwardDir,
    width,
    depth,
    shoulderAngle,
  });

  const replacementWalls = [];
  let hostLeftWallId = null;
  let hostRightWallId = null;

  if (s0 > EPS) {
    const leftWall = createCanonicalWall({
      x1: hostWall.x1,
      y1: hostWall.y1,
      x2: geom.v0.x,
      y2: geom.v0.y,
      type: hostWall.type,
      thickness: hostWall.thickness,
      styleRef: hostWall.styleRef,
      assemblyId: hostWall.assemblyId || null,
    });
    hostLeftWallId = leftWall.id;
    replacementWalls.push(leftWall);
  }

  if (m.length - s1 > EPS) {
    const rightWall = createCanonicalWall({
      x1: geom.v3.x,
      y1: geom.v3.y,
      x2: hostWall.x2,
      y2: hostWall.y2,
      type: hostWall.type,
      thickness: hostWall.thickness,
      styleRef: hostWall.styleRef,
      assemblyId: hostWall.assemblyId || null,
    });
    hostRightWallId = rightWall.id;
    replacementWalls.push(rightWall);
  }

  existingOpenings.forEach((op) => {
    if (op.offset <= s0 + EPS && hostLeftWallId) {
      op.wallId = hostLeftWallId;
    } else if (op.offset >= s1 - EPS && hostRightWallId) {
      op.wallId = hostRightWallId;
      op.offset = roundCoord(op.offset - s1);
    }
  });

  (mapDoc.assemblies || []).forEach((asm) => {
    if (asm.hostRightWallId === hostWall.id && hostLeftWallId) {
      asm.hostRightWallId = hostLeftWallId;
    }
    if (asm.hostLeftWallId === hostWall.id && hostRightWallId) {
      asm.hostLeftWallId = hostRightWallId;
    }
  });

  const wLeft = createCanonicalWall({
    id: `${id}-w-left`,
    x1: geom.v0.x,
    y1: geom.v0.y,
    x2: geom.v1.x,
    y2: geom.v1.y,
    type,
    thickness,
    assemblyId: id,
  });
  const wFront = createCanonicalWall({
    id: `${id}-w-front`,
    x1: geom.v1.x,
    y1: geom.v1.y,
    x2: geom.v2.x,
    y2: geom.v2.y,
    type,
    thickness,
    assemblyId: id,
  });
  const wRight = createCanonicalWall({
    id: `${id}-w-right`,
    x1: geom.v2.x,
    y1: geom.v2.y,
    x2: geom.v3.x,
    y2: geom.v3.y,
    type,
    thickness,
    assemblyId: id,
  });

  mapDoc.walls.splice(wallIdx, 1, ...replacementWalls, wLeft, wFront, wRight);
  const bayOpenings = populateBayGlazingOpenings(mapDoc, id, [wLeft, wFront, wRight], glazing, geom.outwardDir);

  if (!Array.isArray(mapDoc.assemblies)) mapDoc.assemblies = [];
  const assembly = {
    id,
    kind: 'bay_window',
    cx: roundCoord(cx),
    cy: roundCoord(cy),
    ux: roundCoord(m.ux),
    uy: roundCoord(m.uy),
    outwardDir: geom.outwardDir,
    width: roundCoord(width),
    depth: geom.effectiveDepth,
    shoulderAngle: roundCoord(shoulderAngle),
    glazing,
    wallThickness: thickness,
    wallType: type,
    wallIds: [wLeft.id, wFront.id, wRight.id],
    openingIds: bayOpenings,
    hostLeftWallId,
    hostRightWallId,
  };
  mapDoc.assemblies.push(assembly);
  if (mapDoc.grid) {
    syncBayAssemblyInteriorSurface(mapDoc, assembly);
  }

  syncWallOpeningRefs(mapDoc);
  return { ok: true, assembly };
}

/**
 * Reconfigures an existing grouped Victorian Bay Window assembly (width, depth,
 * shoulderAngle, glazing, wallThickness, wallType, outwardDir), updating its
 * connected host wall remnants so the bay remains watertight.
 */
export function updateBayWindowAssembly(mapDoc, assemblyId, patch = {}) {
  const asm = (mapDoc.assemblies || []).find((a) => a.id === assemblyId);
  if (!asm) return { ok: false, reason: 'Assembly not found.' };

  const nextWidth = typeof patch.width === 'number' ? Math.max(0.6, Math.min(4.0, patch.width)) : asm.width;
  const nextDepth = typeof patch.depth === 'number' ? Math.max(0.15, Math.min(1.5, patch.depth)) : asm.depth;
  const nextAngle = typeof patch.shoulderAngle === 'number' ? Math.max(30, Math.min(90, patch.shoulderAngle)) : asm.shoulderAngle;
  const nextDir = patch.outwardDir !== undefined ? (patch.outwardDir === -1 ? -1 : 1) : asm.outwardDir;
  const nextGlazing = patch.glazing || asm.glazing || 'all';
  const nextType = patch.wallType || asm.wallType || 'wall';
  const nextThick = typeof patch.wallThickness === 'number' ? patch.wallThickness : asm.wallThickness;

  const geom = computeBayWindowGeometry({
    cx: asm.cx,
    cy: asm.cy,
    ux: asm.ux,
    uy: asm.uy,
    outwardDir: nextDir,
    width: nextWidth,
    depth: nextDepth,
    shoulderAngle: nextAngle,
  });

  // Validate connected host left/right walls if width grew
  const leftHost = asm.hostLeftWallId ? mapDoc.walls.find((w) => w.id === asm.hostLeftWallId) : null;
  const rightHost = asm.hostRightWallId ? mapDoc.walls.find((w) => w.id === asm.hostRightWallId) : null;

  if (leftHost) {
    const newLeftLen = Math.hypot(geom.v0.x - leftHost.x1, geom.v0.y - leftHost.y1);
    const minReq = minimumLengthForWallOpenings(mapDoc, leftHost.id);
    if (newLeftLen + 1e-4 < minReq) {
      return { ok: false, reason: 'Bay width exceeds available space on left host wall.' };
    }
  }
  if (rightHost) {
    const newRightLen = Math.hypot(rightHost.x2 - geom.v3.x, rightHost.y2 - geom.v3.y);
    const minReq = minimumLengthForWallOpenings(mapDoc, rightHost.id);
    if (newRightLen + 1e-4 < minReq) {
      return { ok: false, reason: 'Bay width exceeds available space on right host wall.' };
    }
  }

  if (leftHost) {
    const oldLen = getWallMetrics(leftHost).length;
    leftHost.x2 = geom.v0.x;
    leftHost.y2 = geom.v0.y;
    const newLen = getWallMetrics(leftHost).length;
    fitOpeningsAfterEndpointChange(mapDoc, leftHost, oldLen, newLen, 2);
  }
  if (rightHost) {
    const oldLen = getWallMetrics(rightHost).length;
    rightHost.x1 = geom.v3.x;
    rightHost.y1 = geom.v3.y;
    const newLen = getWallMetrics(rightHost).length;
    fitOpeningsAfterEndpointChange(mapDoc, rightHost, oldLen, newLen, 1);
  }

  const [wLeft, wFront, wRight] = asm.wallIds.map((wid) => mapDoc.walls.find((w) => w.id === wid));
  if (!wLeft || !wFront || !wRight) return { ok: false, reason: 'Bay facet walls missing.' };

  const mat = getWallMaterial(nextType);
  [wLeft, wFront, wRight].forEach((w) => {
    w.type = mat.id;
    w.styleRef = mat.styleRef;
    w.thickness = nextThick;
  });

  wLeft.x1 = geom.v0.x; wLeft.y1 = geom.v0.y; wLeft.x2 = geom.v1.x; wLeft.y2 = geom.v1.y;
  wFront.x1 = geom.v1.x; wFront.y1 = geom.v1.y; wFront.x2 = geom.v2.x; wFront.y2 = geom.v2.y;
  wRight.x1 = geom.v2.x; wRight.y1 = geom.v2.y; wRight.x2 = geom.v3.x; wRight.y2 = geom.v3.y;

  // Rebuild bay glazing openings cleanly
  mapDoc.openings = (mapDoc.openings || []).filter((op) => op.assemblyId !== asm.id);
  const newOpIds = populateBayGlazingOpenings(mapDoc, asm.id, [wLeft, wFront, wRight], nextGlazing, geom.outwardDir);

  asm.width = roundCoord(nextWidth);
  asm.depth = geom.effectiveDepth;
  asm.shoulderAngle = roundCoord(nextAngle);
  asm.outwardDir = geom.outwardDir;
  asm.glazing = nextGlazing;
  asm.wallType = mat.id;
  asm.wallThickness = nextThick;
  asm.openingIds = newOpIds;
  if (patch.floorMaterialId) asm.floorMaterialId = patch.floorMaterialId;
  syncBayAssemblyInteriorSurface(mapDoc, asm, patch.floorMaterialId || null);

  syncWallOpeningRefs(mapDoc);
  return { ok: true, assembly: asm };
}

export function ungroupBayWindowAssembly(mapDoc, assemblyId) {
  const idx = (mapDoc.assemblies || []).findIndex((a) => a.id === assemblyId);
  if (idx < 0) return { ok: false };
  const asm = mapDoc.assemblies[idx];
  (mapDoc.walls || []).forEach((w) => {
    if (w.assemblyId === asm.id) w.assemblyId = null;
  });
  (mapDoc.openings || []).forEach((op) => {
    if (op.assemblyId === asm.id) op.assemblyId = null;
  });
  (mapDoc.surfaceRegions || []).forEach((sr) => {
    if (sr.associatedAssemblyId === asm.id) sr.associatedAssemblyId = null;
  });
  mapDoc.assemblies.splice(idx, 1);
  syncWallOpeningRefs(mapDoc);
  return { ok: true, wallIds: asm.wallIds, openingIds: asm.openingIds };
}

export function deleteBayWindowAssembly(mapDoc, assemblyId) {
  const idx = (mapDoc.assemblies || []).findIndex((a) => a.id === assemblyId);
  if (idx < 0) return { ok: false };
  const asm = mapDoc.assemblies[idx];

  const bayWallSet = new Set(asm.wallIds || []);
  mapDoc.openings = (mapDoc.openings || []).filter(
    (op) => op.assemblyId !== asm.id && !bayWallSet.has(op.wallId)
  );
  mapDoc.walls = (mapDoc.walls || []).filter((w) => !bayWallSet.has(w.id));
  if (Array.isArray(mapDoc.surfaceRegions)) {
    mapDoc.surfaceRegions = mapDoc.surfaceRegions.filter((sr) => sr.associatedAssemblyId !== asm.id);
  }

  // Heal/reconnect hostLeftWall and hostRightWall across the removed bay span if both remain
  const leftHost = asm.hostLeftWallId ? mapDoc.walls.find((w) => w.id === asm.hostLeftWallId) : null;
  const rightHost = asm.hostRightWallId ? mapDoc.walls.find((w) => w.id === asm.hostRightWallId) : null;
  if (leftHost && rightHost && leftHost.type === rightHost.type && !leftHost.assemblyId && !rightHost.assemblyId) {
    const spanBeforeRight = Math.hypot(rightHost.x1 - leftHost.x1, rightHost.y1 - leftHost.y1);
    leftHost.x2 = rightHost.x2;
    leftHost.y2 = rightHost.y2;
    getWallOpenings(mapDoc, rightHost.id).forEach((op) => {
      op.wallId = leftHost.id;
      op.offset = roundCoord(op.offset + spanBeforeRight);
    });
    mapDoc.walls = mapDoc.walls.filter((w) => w.id !== rightHost.id);
  }

  mapDoc.assemblies.splice(idx, 1);
  syncWallOpeningRefs(mapDoc);
  return { ok: true };
}

// ==================== STAGE E: CONTEXTUAL ROTATED FURNITURE SNAPPING & LOCAL RESIZING ====================

/**
 * Computes the half-extent of a rectangle `(w, h)` rotated by `rotDeg` along a unit normal `(nx, ny)`.
 */
export function getRotatedHalfExtentAlongNormal(w, h, rotDeg, nx, ny) {
  const rad = (rotDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  // Local +x axis in world is (cos, sin); local +y axis in world is (-sin, cos)
  const projX = Math.abs(cos * nx + sin * ny) * (w / 2);
  const projY = Math.abs(-sin * nx + cos * ny) * (h / 2);
  return projX + projY;
}

/**
 * Resolves furniture / scene-object placement accounting for:
 * - Actual current dimensions `(w, h)` (preserving resized dimensions!)
 * - Actual rotated footprint along nearby horizontal, vertical, OR diagonal walls
 * - Asset-specific `attachment: 'wall-align'` and `anchor.alignEdge: 'back'`
 *   (aligns the object's local `-y` back edge parallel to the nearest wall!)
 */
export function resolveFurniturePlacement(mapDoc, objSpec, rawX, rawY, baseRotation, {
  spatialSnap = 0.25,
  contextualSnap = true,
  altBypass = false,
  wallAlignCaptureDist = 0.65,
} = {}) {
  const w = Number(objSpec.w || 1);
  const h = Number(objSpec.h || 1);
  const effSpatial = altBypass ? 0 : Number(spatialSnap || 0);
  const wantsWallSnap =
    !altBypass &&
    contextualSnap &&
    (objSpec.attachment === 'wall-align' || objSpec.snap === 'wall');

  if (wantsWallSnap && Array.isArray(mapDoc?.walls) && mapDoc.walls.length > 0) {
    let bestWall = null;
    let bestProj = null;

    mapDoc.walls.forEach((wall) => {
      const proj = projectPointToSegment(rawX, rawY, wall.x1, wall.y1, wall.x2, wall.y2);
      if (proj.length < 0.25) return;
      if (proj.dist <= wallAlignCaptureDist && (!bestProj || proj.dist < bestProj.dist)) {
        bestWall = wall;
        bestProj = proj;
      }
    });

    if (bestWall && bestProj) {
      const m = getWallMetrics(bestWall);
      const sideSign = bestProj.signedNormal >= 0 ? 1 : -1;
      const outNx = m.nx * sideSign;
      const outNy = m.ny * sideSign;

      // Align object's back edge (local -y) toward the wall -> local +y points along (outNx, outNy)
      // Since local +y in world is (-sin θ, cos θ) = (outNx, outNy), θ = atan2(-outNx, outNy)
      let alignedRot = baseRotation;
      if (objSpec.anchor?.alignEdge === 'back' || objSpec.snap === 'wall') {
        alignedRot = (((Math.atan2(-outNx, outNy) * 180) / Math.PI) % 360 + 360) % 360;
      }

      // Snap position along the wall tangent while keeping exact rotated half-extent clearance normal to the wall!
      let along = bestProj.offset;
      if (effSpatial > 0) {
        along = Math.round(along / effSpatial) * effSpatial;
      }
      along = Math.max(0, Math.min(m.length, along));

      const wallHalfThick = (bestWall.thickness || 0.1) / 2;
      const clearMargin = 0.025;
      const halfExtentNormal = getRotatedHalfExtentAlongNormal(w, h, alignedRot, outNx, outNy);
      const normalDist = wallHalfThick + clearMargin + halfExtentNormal;

      return {
        x: roundCoord(bestWall.x1 + m.ux * along + outNx * normalDist),
        y: roundCoord(bestWall.y1 + m.uy * along + outNy * normalDist),
        rotation: roundCoord(alignedRot, 2),
        wallSnapped: true,
        hostWallId: bestWall.id,
      };
    }
  }

  return {
    x: snapScalar(rawX, effSpatial),
    y: snapScalar(rawY, effSpatial),
    rotation: roundCoord(((baseRotation % 360) + 360) % 360, 2),
    wallSnapped: false,
    hostWallId: null,
  };
}

/**
 * Computes resized `(w, h)` in the object's rotated local coordinate frame so resizing
 * a 35°- or 45°-rotated object operates accurately along its true width and depth axes.
 */
export function computeRotatedLocalResize(obj, pointerX, pointerY, constraints = {}) {
  const rad = -((obj.rotation || 0) * Math.PI) / 180;
  const dx = pointerX - obj.x;
  const dy = pointerY - obj.y;
  const localX = dx * Math.cos(rad) - dy * Math.sin(rad);
  const localY = dx * Math.sin(rad) + dy * Math.cos(rad);

  const minW = constraints.minW || 0.3;
  const minH = constraints.minH || 0.3;
  const maxW = constraints.maxW || 6.0;
  const maxH = constraints.maxH || 6.0;

  return {
    w: roundCoord(Math.max(minW, Math.min(maxW, Math.abs(localX) * 2)), 3),
    h: roundCoord(Math.max(minH, Math.min(maxH, Math.abs(localY) * 2)), 3),
  };
}

// ==================== HIT TESTING FOR DIRECT MANIPULATION ====================

export function hitTestOpening(mapDoc, tx, ty, tol = 0.18) {
  const wallById = new Map((mapDoc.walls || []).map((w) => [w.id, w]));
  for (let i = (mapDoc.openings || []).length - 1; i >= 0; i--) {
    const op = mapDoc.openings[i];
    const wall = wallById.get(op.wallId);
    if (!wall) continue;
    const proj = projectPointToSegment(tx, ty, wall.x1, wall.y1, wall.x2, wall.y2);
    const halfThick = Math.max(tol, (wall.thickness || 0.1) / 2 + 0.1);
    if (
      proj.dist <= halfThick &&
      proj.offset >= op.offset - op.width / 2 - 0.04 &&
      proj.offset <= op.offset + op.width / 2 + 0.04
    ) {
      return op;
    }
  }
  return null;
}

export function hitTestWallEndpoint(wall, tx, ty, tol = 0.2) {
  if (!wall) return null;
  if (Math.hypot(tx - wall.x1, ty - wall.y1) <= tol) return 1;
  if (Math.hypot(tx - wall.x2, ty - wall.y2) <= tol) return 2;
  return null;
}

export function hitTestWall(mapDoc, tx, ty, tol = 0.16) {
  let best = null;
  let bestDist = tol;
  (mapDoc.walls || []).forEach((w) => {
    const proj = projectPointToSegment(tx, ty, w.x1, w.y1, w.x2, w.y2);
    const effTol = Math.max(tol, (w.thickness || 0.1) / 2 + 0.08);
    if (proj.dist <= effTol && proj.dist <= bestDist) {
      bestDist = proj.dist;
      best = { wall: w, proj };
    }
  });
  return best;
}

export function hitTestSceneObject(mapDoc, tx, ty) {
  const list = mapDoc.sceneObjects || [];
  for (let i = list.length - 1; i >= 0; i--) {
    const o = list[i];
    const rad = -((o.rotation || 0) * Math.PI) / 180;
    const dx = tx - o.x;
    const dy = ty - o.y;
    const lx = dx * Math.cos(rad) - dy * Math.sin(rad);
    const ly = dx * Math.sin(rad) + dy * Math.cos(rad);
    if (lx >= -o.w / 2 && lx <= o.w / 2 && ly >= -o.h / 2 && ly <= o.h / 2) {
      return o;
    }
  }
  return null;
}

export function hitTestObjectResizeHandle(obj, tx, ty, tol = 0.24) {
  if (!obj) return false;
  const rad = ((obj.rotation || 0) * Math.PI) / 180;
  const hx = obj.x + (obj.w / 2) * Math.cos(rad) - (obj.h / 2) * Math.sin(rad);
  const hy = obj.y + (obj.w / 2) * Math.sin(rad) + (obj.h / 2) * Math.cos(rad);
  return Math.hypot(tx - hx, ty - hy) <= tol;
}


// ==================== STAGE G: VISUAL SURFACE REGIONS & PLANAR ROOM-FILL ====================

export function createSurfaceRegion({
  id,
  points = [],
  materialId = 'floor_wood',
  representationId = null,
  textureScale = 1.0,
  textureRotation = 0,
  zIndex = 0,
  associatedWallIds = [],
  associatedAssemblyId = null,
} = {}) {
  return {
    id: id || nextMapEntityId('surf'),
    points: points.map((p) => ({ x: roundCoord(p.x), y: roundCoord(p.y) })),
    materialId,
    representationId,
    textureScale: Math.max(0.25, Math.min(4.0, Number(textureScale) || 1.0)),
    textureRotation: Number(textureRotation) || 0,
    zIndex: Number(zIndex) || 0,
    associatedWallIds: Array.isArray(associatedWallIds) ? [...associatedWallIds] : [],
    associatedAssemblyId: associatedAssemblyId || null,
  };
}

export function buildRectangularSurfacePoints(p1, p2) {
  const minX = roundCoord(Math.min(p1.x, p2.x));
  const maxX = roundCoord(Math.max(p1.x, p2.x));
  const minY = roundCoord(Math.min(p1.y, p2.y));
  const maxY = roundCoord(Math.max(p1.y, p2.y));
  if (maxX - minX < 0.1 || maxY - minY < 0.1) return [];
  return [
    { x: minX, y: minY },
    { x: maxX, y: minY },
    { x: maxX, y: maxY },
    { x: minX, y: maxY },
  ];
}

export function computePolygonSignedArea(points) {
  if (!Array.isArray(points) || points.length < 3) return 0;
  let area2 = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    area2 += a.x * b.y - b.x * a.y;
  }
  return area2 / 2;
}

export function pointInPolygon(px, py, points) {
  if (!Array.isArray(points) || points.length < 3) return false;
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const xi = points[i].x, yi = points[i].y;
    const xj = points[j].x, yj = points[j].y;
    const intersect =
      yi > py !== yj > py &&
      px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function hitTestSurfaceVertex(region, tx, ty, tol = 0.22) {
  if (!region || !Array.isArray(region.points)) return -1;
  for (let i = 0; i < region.points.length; i++) {
    if (Math.hypot(tx - region.points[i].x, ty - region.points[i].y) <= tol) {
      return i;
    }
  }
  return -1;
}

export function hitTestSurfaceRegion(mapDoc, tx, ty) {
  const list = Array.isArray(mapDoc?.surfaceRegions) ? [...mapDoc.surfaceRegions] : [];
  list.sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));
  for (let i = list.length - 1; i >= 0; i--) {
    if (pointInPolygon(tx, ty, list[i].points)) {
      return list[i];
    }
  }
  return null;
}

function segmentIntersectionParams(ax1, ay1, ax2, ay2, bx1, by1, bx2, by2) {
  const rX = ax2 - ax1, rY = ay2 - ay1;
  const sX = bx2 - bx1, sY = by2 - by1;
  const denom = rX * sY - rY * sX;
  if (Math.abs(denom) < 1e-8) return null;
  const qpX = bx1 - ax1, qpY = by1 - ay1;
  const t = (qpX * sY - qpY * sX) / denom;
  const u = (qpX * rY - qpY * rX) / denom;
  if (t >= -1e-4 && t <= 1 + 1e-4 && u >= -1e-4 && u <= 1 + 1e-4) {
    return { t: Math.max(0, Math.min(1, t)), u: Math.max(0, Math.min(1, u)) };
  }
  return null;
}

/**
 * Planar Half-Edge Architectural Room-Fill Solver (Section 25):
 * Subdivides `mapDoc.walls` at T-junctions and X-intersections (treating attached doors and
 * windows as continuous room boundaries and following projecting bay window walls), prunes
 * dangling spurs, traces minimal closed planar faces, and returns the minimal enclosing room
 * polygon around `(seedX, seedY)`. Falls back to the clicked gameplay cell if unenclosed.
 */
export function computeEnclosedRoomPolygon(mapDoc, seedX, seedY) {
  const walls = (mapDoc?.walls || []).filter((w) => Math.hypot(w.x2 - w.x1, w.y2 - w.y1) >= MIN_WALL_LENGTH);
  const splitParams = walls.map(() => [0, 1]);

  // 1. Collect T-junctions and proper intersections across all wall pairs
  for (let i = 0; i < walls.length; i++) {
    const a = walls[i];
    for (let j = i + 1; j < walls.length; j++) {
      const b = walls[j];
      const hit = segmentIntersectionParams(a.x1, a.y1, a.x2, a.y2, b.x1, b.y1, b.x2, b.y2);
      if (hit) {
        splitParams[i].push(hit.t);
        splitParams[j].push(hit.u);
      }
      // Also check endpoint projection for near-collinear T-junctions within 0.035 tiles
      [[b.x1, b.y1], [b.x2, b.y2]].forEach(([px, py]) => {
        const proj = projectPointToSegment(px, py, a.x1, a.y1, a.x2, a.y2);
        if (proj.dist <= 0.035 && proj.t > 0.01 && proj.t < 0.99) splitParams[i].push(proj.t);
      });
      [[a.x1, a.y1], [a.x2, a.y2]].forEach(([px, py]) => {
        const proj = projectPointToSegment(px, py, b.x1, b.y1, b.x2, b.y2);
        if (proj.dist <= 0.035 && proj.t > 0.01 && proj.t < 0.99) splitParams[j].push(proj.t);
      });
    }
  }

  // 2. Build merged planar vertex table & undirected elementary edges
  const vertices = []; // { id, x, y }
  const findOrAddVertex = (x, y) => {
    for (let i = 0; i < vertices.length; i++) {
      if (Math.hypot(vertices[i].x - x, vertices[i].y - y) <= 0.035) return i;
    }
    vertices.push({ id: vertices.length, x: roundCoord(x, 4), y: roundCoord(y, 4) });
    return vertices.length - 1;
  };

  const edgeMap = new Map(); // "min-max" -> { u, v, wallIds: Set }
  walls.forEach((w, idx) => {
    const ts = splitParams[idx].slice().sort((a, b) => a - b);
    const uniqueTs = [ts[0]];
    for (let k = 1; k < ts.length; k++) {
      if (ts[k] - uniqueTs[uniqueTs.length - 1] > 1e-3) uniqueTs.push(ts[k]);
    }
    for (let k = 0; k < uniqueTs.length - 1; k++) {
      const t0 = uniqueTs[k], t1 = uniqueTs[k + 1];
      const u = findOrAddVertex(w.x1 + (w.x2 - w.x1) * t0, w.y1 + (w.y2 - w.y1) * t0);
      const v = findOrAddVertex(w.x1 + (w.x2 - w.x1) * t1, w.y1 + (w.y2 - w.y1) * t1);
      if (u === v) continue;
      const key = u < v ? `${u}-${v}` : `${v}-${u}`;
      if (!edgeMap.has(key)) edgeMap.set(key, { u, v, wallIds: new Set([w.id]) });
      else edgeMap.get(key).wallIds.add(w.id);
    }
  });

  // 3. Iteratively prune degree-1 dangling wall spurs so they don't create degenerate spike loops
  let pruned = true;
  while (pruned) {
    pruned = false;
    const deg = new Map();
    edgeMap.forEach(({ u, v }) => {
      deg.set(u, (deg.get(u) || 0) + 1);
      deg.set(v, (deg.get(v) || 0) + 1);
    });
    for (const [key, e] of Array.from(edgeMap.entries())) {
      if ((deg.get(e.u) || 0) <= 1 || (deg.get(e.v) || 0) <= 1) {
        edgeMap.delete(key);
        pruned = true;
      }
    }
  }

  if (edgeMap.size >= 3) {
    // 4. Build directed half-edges & angular adjacency lists
    const halfEdges = []; // { id, from, to, angle, twin, wallIds }
    const outgoing = new Map(); // vertexId -> halfEdge[]

    edgeMap.forEach(({ u, v, wallIds }) => {
      const id1 = halfEdges.length;
      const id2 = id1 + 1;
      const angUV = Math.atan2(vertices[v].y - vertices[u].y, vertices[v].x - vertices[u].x);
      const angVU = Math.atan2(vertices[u].y - vertices[v].y, vertices[u].x - vertices[v].x);
      const he1 = { id: id1, from: u, to: v, angle: angUV, twin: id2, wallIds };
      const he2 = { id: id2, from: v, to: u, angle: angVU, twin: id1, wallIds };
      halfEdges.push(he1, he2);
      if (!outgoing.has(u)) outgoing.set(u, []);
      if (!outgoing.has(v)) outgoing.set(v, []);
      outgoing.get(u).push(he1);
      outgoing.get(v).push(he2);
    });

    outgoing.forEach((list) => list.sort((a, b) => a.angle - b.angle));

    const visited = new Uint8Array(halfEdges.length);
    let bestPoly = null;
    let bestArea = Infinity;
    let bestWalls = [];

    for (let i = 0; i < halfEdges.length; i++) {
      if (visited[i]) continue;
      const cycleVerts = [];
      const cycleWallIds = new Set();
      let curr = halfEdges[i];
      let guard = 0;
      while (!visited[curr.id] && guard++ < 500) {
        visited[curr.id] = 1;
        cycleVerts.push({ x: vertices[curr.from].x, y: vertices[curr.from].y });
        curr.wallIds.forEach((wid) => cycleWallIds.add(wid));
        const twin = halfEdges[curr.twin];
        const list = outgoing.get(curr.to) || [];
        const twinIdx = list.findIndex((h) => h.id === twin.id);
        if (twinIdx < 0 || list.length === 0) break;
        // Next half-edge around interior face in screen coordinates (+y down): previous angle in sorted list
        const nextIdx = (twinIdx - 1 + list.length) % list.length;
        curr = list[nextIdx];
      }

      if (cycleVerts.length >= 3) {
        const signedArea = computePolygonSignedArea(cycleVerts);
        // In screen coords (+x right, +y down), interior clockwise/CCW orientation with positive signedArea corresponds to interior bounded faces
        if (signedArea > 0.15 && signedArea < bestArea && pointInPolygon(seedX, seedY, cycleVerts)) {
          bestArea = signedArea;
          bestPoly = cycleVerts;
          bestWalls = Array.from(cycleWallIds);
        }
      }
    }

    // Check negative-signed cycles as fallback if graph orientation differed
    if (!bestPoly) {
      visited.fill(0);
      for (let i = 0; i < halfEdges.length; i++) {
        if (visited[i]) continue;
        const cycleVerts = [];
        const cycleWallIds = new Set();
        let curr = halfEdges[i];
        let guard = 0;
        while (!visited[curr.id] && guard++ < 500) {
          visited[curr.id] = 1;
          cycleVerts.push({ x: vertices[curr.from].x, y: vertices[curr.from].y });
          curr.wallIds.forEach((wid) => cycleWallIds.add(wid));
          const twin = halfEdges[curr.twin];
          const list = outgoing.get(curr.to) || [];
          const twinIdx = list.findIndex((h) => h.id === twin.id);
          if (twinIdx < 0 || list.length === 0) break;
          const nextIdx = (twinIdx + 1) % list.length;
          curr = list[nextIdx];
        }
        if (cycleVerts.length >= 3) {
          const absArea = Math.abs(computePolygonSignedArea(cycleVerts));
          if (absArea > 0.15 && absArea < bestArea && pointInPolygon(seedX, seedY, cycleVerts)) {
            bestArea = absArea;
            bestPoly = cycleVerts;
            bestWalls = Array.from(cycleWallIds);
          }
        }
      }
    }

    if (bestPoly) {
      return {
        ok: true,
        enclosed: true,
        points: bestPoly,
        area: roundCoord(bestArea, 3),
        associatedWallIds: bestWalls,
      };
    }
  }

  // Fallback: single cell rectangle around (seedX, seedY)
  const c = Math.floor(seedX);
  const r = Math.floor(seedY);
  return {
    ok: true,
    enclosed: false,
    fallback: 'cell',
    points: [
      { x: c, y: r },
      { x: c + 1, y: r },
      { x: c + 1, y: r + 1 },
      { x: c, y: r + 1 },
    ],
    area: 1,
    associatedWallIds: [],
  };
}

/**
 * Ensures a projecting Victorian Bay Window assembly has an associated interior floor
 * surface region extending the room's interior material cleanly into the bay alcove
 * without modifying underlying gameplay cell terrain or hazard coordinates (Section 26).
 */
export function syncBayAssemblyInteriorSurface(mapDoc, assembly, overrideMaterialId = null) {
  if (!mapDoc || !assembly || assembly.kind !== 'bay_window') return null;
  if (!Array.isArray(mapDoc.surfaceRegions)) mapDoc.surfaceRegions = [];

  const [w0, w1, w2] = (assembly.wallIds || []).map((id) => mapDoc.walls.find((w) => w.id === id));
  if (!w0 || !w1 || !w2) return null;

  const nx = -(assembly.uy || 0) * (assembly.outwardDir || 1);
  const ny = (assembly.ux || 1) * (assembly.outwardDir || 1);

  // Sample interior floor material slightly inward from the bay base (checking existing surfaceRegions first, then base grid)
  let matId = overrideMaterialId || assembly.floorMaterialId || null;
  if (!matId) {
    const sampleX = (assembly.cx || 0) - nx * 0.35;
    const sampleY = (assembly.cy || 0) - ny * 0.35;
    const hitReg = (mapDoc.surfaceRegions || [])
      .filter((sr) => sr.associatedAssemblyId !== assembly.id)
      .find((sr) => pointInPolygon(sampleX, sampleY, sr.points));
    if (hitReg) {
      matId = hitReg.materialId;
    } else {
      const sc = Math.max(0, Math.min((mapDoc.cols || 12) - 1, Math.floor(sampleX)));
      const sr = Math.max(0, Math.min((mapDoc.rows || 6) - 1, Math.floor(sampleY)));
      matId = mapDoc.grid?.[sr]?.[sc]?.terrain || 'floor_wood';
    }
  }
  assembly.floorMaterialId = matId;

  // Extend base slightly inward (0.06t) so there is zero hairline seam along the interrupted host wall line
  const inset = 0.06;
  const pts = [
    { x: roundCoord(w0.x1 - nx * inset), y: roundCoord(w0.y1 - ny * inset) },
    { x: w0.x1, y: w0.y1 },
    { x: w0.x2, y: w0.y2 },
    { x: w1.x2, y: w1.y2 },
    { x: w2.x2, y: w2.y2 },
    { x: roundCoord(w2.x2 - nx * inset), y: roundCoord(w2.y2 - ny * inset) },
  ];

  let existing = mapDoc.surfaceRegions.find((sr) => sr.associatedAssemblyId === assembly.id);
  if (existing) {
    existing.points = pts;
    existing.materialId = matId;
    existing.associatedWallIds = [...assembly.wallIds];
    return existing;
  }

  const created = createSurfaceRegion({
    id: `${assembly.id}-floor-surf`,
    points: pts,
    materialId: matId,
    zIndex: 5,
    associatedWallIds: [...assembly.wallIds],
    associatedAssemblyId: assembly.id,
  });
  mapDoc.surfaceRegions.push(created);
  return created;
}
