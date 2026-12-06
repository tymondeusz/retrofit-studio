import { getWallMaterial } from './assets.js';

export const EPS = 1e-4;

let idSeq = 1;
export function nextMapEntityId(prefix = 'ent') {
  idSeq += 1;
  return `${prefix}-${Date.now().toString(36)}-${idSeq.toString(36)}`;
}

export function roundCoord(val, precision = 6) {
  const f = 10 ** precision;
  return Math.round(val * f) / f;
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
  // Right-hand normal relative to (ux, uy) in screen/board coords (+x right, +y down)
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

/**
 * Computes the solid uninterrupted sub-segments [sStart, sEnd] along a wall of length L,
 * removing each attached opening's physical span [offset - width/2, offset + width/2].
 */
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

/**
 * Computes the 4 connected vertices V0 -> V1 -> V2 -> V3 of a symmetrical projecting
 * Victorian Bay Window assembly centred at (cx, cy) along tangent (ux, uy) and projecting
 * along outwardDir * (nx, ny).
 */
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

/**
 * Attaches a parametric Victorian Bay Window Prefab onto an existing host wall segment at
 * `offset` along the host wall, interrupting/splitting the host wall cleanly and connecting
 * the 3 projecting bay walls + attached glazing openings.
 */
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

  // Ensure no existing openings overlap [s0, s1]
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

  // Replace host wall with before/after remnants so the bay interrupts the wall cleanly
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

  // Migrate existing openings on hostWall to leftWall or rightWall
  existingOpenings.forEach((op) => {
    if (op.offset <= s0 + EPS && hostLeftWallId) {
      op.wallId = hostLeftWallId;
    } else if (op.offset >= s1 - EPS && hostRightWallId) {
      op.wallId = hostRightWallId;
      op.offset = roundCoord(op.offset - s1);
    }
  });

  // Update any assembly references pointing at the old hostWall id
  (mapDoc.assemblies || []).forEach((asm) => {
    if (asm.hostRightWallId === hostWall.id && hostLeftWallId) {
      asm.hostRightWallId = hostLeftWallId;
    }
    if (asm.hostLeftWallId === hostWall.id && hostRightWallId) {
      asm.hostLeftWallId = hostRightWallId;
    }
  });

  // Create the 3 connected bay wall segments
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

  // Attach glazing windows to the bay facets according to glazing configuration
  const bayOpenings = [];
  const addFacetWindow = (facetWall, suffix) => {
    const fm = getWallMetrics(facetWall);
    if (fm.length < 0.18) return;
    const winW = Math.max(0.14, Math.min(fm.length - 0.08, fm.length * 0.74));
    const win = createCanonicalOpening({
      id: `${id}-win-${suffix}`,
      wallId: facetWall.id,
      offset: fm.length / 2,
      width: winW,
      type: 'window',
      assetId: 'arch_sash_window',
      sillSide: outwardDir,
      assemblyId: id,
    });
    mapDoc.openings.push(win);
    bayOpenings.push(win.id);
  };

  if (glazing === 'all' || glazing === 'shoulders_only') {
    addFacetWindow(wLeft, 'left');
  }
  if (glazing === 'all' || glazing === 'front_only') {
    addFacetWindow(wFront, 'front');
  }
  if (glazing === 'all' || glazing === 'shoulders_only') {
    addFacetWindow(wRight, 'right');
  }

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

  syncWallOpeningRefs(mapDoc);
  return { ok: true, assembly };
}
