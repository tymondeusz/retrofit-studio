import { FLOORPLAN_PRESETS } from './presets.js';

const ROWS = 6;
const COLS = 12;

export const BLOCK_PALETTE = {
  terrain: [
    { id: 'floor_wood', name: 'Parlour Floor', color: '#f4ebd9' },
    { id: 'floor_hall', name: 'Hallway Tile', color: '#e6d8b5' },
    { id: 'floor_kitchen', name: 'Kitchen Tile', color: '#ddeae4' },
    { id: 'street', name: 'Front Path', color: '#d8dce0' },
    { id: 'hedge', name: 'Street Greenery', color: '#b7d7a8' },
    { id: 'garden', name: 'Garden / Lawn', color: '#cfe3c4' },
    { id: 'garden_path', name: 'Garden Path', color: '#dfd9c8' },
    { id: 'roof', name: 'Extension Roof', color: '#c8c2b4' },
  ],
  structure: [
    { id: 'wall', name: 'Wall', color: '#1b3650' },
    { id: 'wall_party', name: 'Party Wall', color: '#0f2336' },
    { id: 'wall_yard', name: 'Yard Wall', color: '#4a5568' },
    { id: 'wall_dashed', name: 'Extension Line', color: '#2d3748' },
    { id: 'door', name: 'Doorway', color: '#8c6239' },
    { id: 'window', name: 'Window', color: '#6baed6' },
    { id: 'bay_window', name: 'Bay Window', color: '#4292c6' },
  ],
  fixtures: [
    { id: 'stairs', name: 'Stairs', color: '#b59a6a' },
    { id: 'boiler', name: 'Gas Boiler', color: '#4a6b82' },
    { id: 'stove', name: 'Cooking Stove', color: '#525252' },
    { id: 'sink', name: 'Kitchen Sink', color: '#718096' },
    { id: 'sofa', name: 'Sofa / Lounge', color: '#7a4949' },
    { id: 'armchair', name: 'Armchair', color: '#8c5a5a' },
    { id: 'fireplace', name: 'Fireplace', color: '#5a3825' },
    { id: 'table', name: 'Dining Table', color: '#8f6b47' },
    { id: 'porch_steps', name: 'Porch Steps', color: '#a0aec0' },
    { id: 'start', name: 'Start Pawn', color: '#d4af37' },
  ],
  hazards: [
    { id: 'haz_blue', name: 'Blue: Energy Loss', color: '#2b6cb0' },
    { id: 'haz_teal', name: 'Teal: Moisture/Damp', color: '#2c7a7b' },
    { id: 'haz_orange', name: 'Orange: Overheating', color: '#dd6b20' },
    { id: 'haz_purple', name: 'Purple: Air Pollution', color: '#6b46c1' },
    { id: 'haz_clear', name: 'Clear Hazard', color: '#334155' },
  ],
};

function createEmptyGrid() {
  return Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({
      terrain: 'floor_wood',
      walls: { top: false, right: false, bottom: false, left: false },
      openings: { top: null, right: null, bottom: null, left: null },
      fixture: null,
      hazard: null,
      rotation: 0,
      label: '',
    }))
  );
}

export function initMapBuilder() {
  const canvas = document.getElementById('map-canvas');
  const ctx = canvas.getContext('2d');
  const paletteEl = document.getElementById('map-palette');
  const presetSelect = document.getElementById('map-preset-select');
  const titleInput = document.getElementById('map-title');
  const hoverCoordEl = document.getElementById('map-hover-coord');
  const toggleHazardEl = document.getElementById('toggle-hazard-overlay');
  const toggleGridEl = document.getElementById('toggle-grid-lines');
  const rotateAngleEl = document.getElementById('rotate-angle');
  const cellLabelInput = document.getElementById('cell-label-input');

  let grid = createEmptyGrid();
  let activeCat = 'terrain';
  let activeTool = BLOCK_PALETTE.terrain[0];
  let rotation = 0;
  let doorFlipped = false;
  let selectedCell = { r: 0, c: 0 };
  let hoverCell = null;
  let isDrawing = false;

  // Populate presets
  FLOORPLAN_PRESETS.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = `${p.id}: ${p.name}`;
    presetSelect.appendChild(opt);
  });

  function renderPalette() {
    paletteEl.innerHTML = '';
    BLOCK_PALETTE[activeCat].forEach((item) => {
      const btn = document.createElement('button');
      btn.className = `palette-item ${activeTool.id === item.id ? 'active' : ''}`;
      btn.innerHTML = `<span class="swatch" style="background:${item.color}"></span><span>${item.name}</span>`;
      btn.addEventListener('click', () => {
        activeTool = item;
        renderPalette();
      });
      paletteEl.appendChild(btn);
    });
  }

  document.querySelectorAll('.tool-cat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tool-cat-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeCat = btn.dataset.cat;
      activeTool = BLOCK_PALETTE[activeCat][0];
      renderPalette();
    });
  });

  function rotateBlock() {
    rotation = (rotation + 90) % 360;
    rotateAngleEl.textContent = `${rotation}°`;
    draw();
  }

  document.getElementById('btn-rotate-block').addEventListener('click', rotateBlock);
  window.addEventListener('keydown', (e) => {
    if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') return;
    if (e.key.toLowerCase() === 'r') {
      rotateBlock();
    } else if (e.key.toLowerCase() === 'f') {
      doorFlipped = !doorFlipped;
      draw();
    }
  });

  function parseCoord(coord) {
    const m = /^R(\d+)C(\d+)$/.exec(coord);
    if (!m) return null;
    return { r: parseInt(m[1], 10) - 1, c: parseInt(m[2], 10) - 1 };
  }

  function loadPreset(presetId) {
    const preset = FLOORPLAN_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    grid = createEmptyGrid();
    titleInput.value = preset.name;
    // Default exterior columns
    for (let r = 0; r < ROWS; r++) {
      grid[r][0].terrain = 'street';
      grid[r][COLS - 1].terrain = 'garden';
    }
    if (preset.layout) {
      Object.entries(preset.layout.terrain || {}).forEach(([coord, val]) => {
        const pos = parseCoord(coord);
        if (pos && grid[pos.r]?.[pos.c]) grid[pos.r][pos.c].terrain = val;
      });
      Object.entries(preset.layout.walls || {}).forEach(([coord, w]) => {
        const pos = parseCoord(coord);
        if (pos && grid[pos.r]?.[pos.c]) {
          grid[pos.r][pos.c].walls = { top: false, right: false, bottom: false, left: false, ...w };
        }
      });
      Object.entries(preset.layout.openings || {}).forEach(([coord, o]) => {
        const pos = parseCoord(coord);
        if (pos && grid[pos.r]?.[pos.c]) {
          grid[pos.r][pos.c].openings = { top: null, right: null, bottom: null, left: null, ...o };
        }
      });
      Object.entries(preset.layout.fixtures || {}).forEach(([coord, f]) => {
        const pos = parseCoord(coord);
        if (pos && grid[pos.r]?.[pos.c]) grid[pos.r][pos.c].fixture = f;
      });
      Object.entries(preset.layout.labels || {}).forEach(([coord, lbl]) => {
        const pos = parseCoord(coord);
        if (pos && grid[pos.r]?.[pos.c]) grid[pos.r][pos.c].label = lbl;
      });
    }
    const applyHazard = (list, haz) => {
      list.forEach((coord) => {
        const pos = parseCoord(coord);
        if (pos && grid[pos.r]?.[pos.c]) grid[pos.r][pos.c].hazard = haz;
      });
    };
    applyHazard(preset.blue, 'haz_blue');
    applyHazard(preset.teal, 'haz_teal');
    applyHazard(preset.orange, 'haz_orange');
    applyHazard(preset.purple, 'haz_purple');
    const startPos = parseCoord(preset.start);
    if (startPos) grid[startPos.r][startPos.c].fixture = 'start';
    draw();
  }

  presetSelect.addEventListener('change', () => loadPreset(presetSelect.value));

  document.getElementById('btn-map-clear').addEventListener('click', () => {
    grid = createEmptyGrid();
    draw();
  });

  document.getElementById('btn-apply-label').addEventListener('click', () => {
    const { r, c } = selectedCell;
    grid[r][c].label = cellLabelInput.value.trim();
    draw();
  });

  // Save & Load JSON
  document.getElementById('btn-map-save-json').addEventListener('click', () => {
    const data = { title: titleInput.value, rows: ROWS, cols: COLS, grid };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${titleInput.value.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'retrofit-map'}.json`;
    a.click();
  });

  document.getElementById('input-map-load-json').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (data.grid && Array.isArray(data.grid)) {
          grid = data.grid;
          if (data.title) titleInput.value = data.title;
          draw();
        }
      } catch {
        alert('Invalid map JSON file.');
      }
    };
    reader.readAsText(file);
  });

  // Canvas coordinates
  const PAD_X = 76;
  const PAD_Y = 76;
  const GRID_W = canvas.width - PAD_X * 2;
  const GRID_H = canvas.height - PAD_Y * 2;
  const CELL_W = GRID_W / COLS;
  const CELL_H = GRID_H / ROWS;

  function getCellFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX - PAD_X;
    const y = (e.clientY - rect.top) * scaleY - PAD_Y;
    const c = Math.floor(x / CELL_W);
    const r = Math.floor(y / CELL_H);
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return null;
    const nx = (x - c * CELL_W) / CELL_W;
    const ny = (y - r * CELL_H) / CELL_H;
    return { r, c, nx, ny };
  }

  function getWallSideFromRotation(rot) {
    if (rot === 90) return 'right';
    if (rot === 180) return 'bottom';
    if (rot === 270) return 'left';
    return 'top';
  }

  function getSnappedOpeningRotation(cell, pos, fallbackRot) {
    if (!cell?.walls) return fallbackRot;
    const candidates = [
      { side: 'top', rot: 0, dist: pos ? pos.ny : 0.5 },
      { side: 'right', rot: 90, dist: pos ? 1 - pos.nx : 0.5 },
      { side: 'bottom', rot: 180, dist: pos ? 1 - pos.ny : 0.5 },
      { side: 'left', rot: 270, dist: pos ? pos.nx : 0.5 },
    ].filter((c) => cell.walls[c.side]);

    if (candidates.length === 0) return fallbackRot;
    candidates.sort((a, b) => a.dist - b.dist);
    return candidates[0].rot;
  }

  function applyTool(pos, erase = false) {
    const { r, c } = pos;
    const cell = grid[r][c];
    selectedCell = { r, c };
    cellLabelInput.value = cell.label || '';
    if (erase) {
      cell.walls = { top: false, right: false, bottom: false, left: false };
      cell.openings = { top: null, right: null, bottom: null, left: null };
      cell.fixture = null;
      cell.hazard = null;
      cell.label = '';
    } else if (activeCat === 'terrain') {
      cell.terrain = activeTool.id;
    } else if (activeCat === 'structure') {
      if (activeTool.id.startsWith('wall')) {
        if (!cell.walls) cell.walls = { top: false, right: false, bottom: false, left: false };
        cell.walls[getWallSideFromRotation(rotation)] = activeTool.id;
      } else {
        if (!cell.openings) cell.openings = { top: null, right: null, bottom: null, left: null };
        const snappedRot = getSnappedOpeningRotation(cell, pos, rotation);
        const side = getWallSideFromRotation(snappedRot);
        cell.openings[side] = { type: activeTool.id, flipped: doorFlipped };
      }
    } else if (activeCat === 'fixtures') {
      cell.fixture = activeTool.id;
      cell.rotation = rotation;
    } else if (activeCat === 'hazards') {
      cell.hazard = activeTool.id === 'haz_clear' ? null : activeTool.id;
    }
    draw();
  }

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('mousedown', (e) => {
    const pos = getCellFromEvent(e);
    if (!pos) return;
    isDrawing = true;
    applyTool(pos, e.button === 2);
  });
const ROW_LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];

  canvas.addEventListener('mousemove', (e) => {
    const pos = getCellFromEvent(e);
    hoverCell = pos;
    hoverCoordEl.textContent = pos ? `Hover: ${ROW_LABELS[pos.r]}${pos.c + 1}` : 'Hover: --';
    if (isDrawing && pos) {
      applyTool(pos, e.buttons === 2);
    } else {
      draw();
    }
  });
  canvas.addEventListener('mouseleave', () => {
    hoverCell = null;
    hoverCoordEl.textContent = 'Hover: --';
    draw();
  });
  window.addEventListener('mouseup', () => {
    isDrawing = false;
  });

  toggleHazardEl.addEventListener('change', draw);
  toggleGridEl.addEventListener('change', draw);
  titleInput.addEventListener('input', draw);

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Outer Art Deco Frame
    ctx.fillStyle = '#0d1f30';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

    // Corner Art Deco Sunbursts
    const cornerPts = [
      [18, 18, 0, Math.PI / 2],
      [canvas.width - 18, 18, Math.PI / 2, Math.PI],
      [canvas.width - 18, canvas.height - 18, Math.PI, Math.PI * 1.5],
      [18, canvas.height - 18, Math.PI * 1.5, Math.PI * 2],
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

    // Board Title at Top
    ctx.fillStyle = '#f0d77a';
    ctx.font = '700 18px Cinzel, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(titleInput.value.toUpperCase(), canvas.width / 2, 30);

    // Column & Row Plaques (1..12 and A..F)
    ctx.font = '700 12px Inter, sans-serif';
    for (let c = 0; c < COLS; c++) {
      const cx = PAD_X + c * CELL_W + CELL_W / 2;
      [PAD_Y - 18, canvas.height - PAD_Y + 20].forEach((py) => {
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
    for (let r = 0; r < ROWS; r++) {
      const cy = PAD_Y + r * CELL_H + CELL_H / 2;
      [PAD_X - 28, canvas.width - PAD_X + 28].forEach((px) => {
        ctx.fillStyle = '#f5f0e1';
        ctx.beginPath();
        ctx.roundRect(px - 12, cy - 10, 24, 20, 10);
        ctx.fill();
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#0d1f30';
        ctx.fillText(ROW_LABELS[r], px, cy + 0.5);
      });
    }

    // Draw Grid Cells
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = grid[r][c];
        const x = PAD_X + c * CELL_W;
        const y = PAD_Y + r * CELL_H;

        // Terrain
        const tObj = BLOCK_PALETTE.terrain.find((t) => t.id === cell.terrain) || BLOCK_PALETTE.terrain[0];
        ctx.fillStyle = tObj.color;
        ctx.fillRect(x, y, CELL_W, CELL_H);

        // Architectural terrain details
        if (cell.terrain === 'floor_kitchen') {
          ctx.strokeStyle = 'rgba(44, 122, 123, 0.18)';
          ctx.lineWidth = 1;
          for (let i = 1; i < 4; i++) {
            ctx.beginPath();
            ctx.moveTo(x + (CELL_W / 4) * i, y);
            ctx.lineTo(x + (CELL_W / 4) * i, y + CELL_H);
            ctx.moveTo(x, y + (CELL_H / 4) * i);
            ctx.lineTo(x + CELL_W, y + (CELL_H / 4) * i);
            ctx.stroke();
          }
        } else if (cell.terrain === 'floor_hall') {
          ctx.strokeStyle = 'rgba(140, 98, 57, 0.28)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 6, y + 6, CELL_W - 12, CELL_H - 12);
          ctx.beginPath();
          ctx.moveTo(x + CELL_W / 2, y + 6);
          ctx.lineTo(x + CELL_W - 6, y + CELL_H / 2);
          ctx.lineTo(x + CELL_W / 2, y + CELL_H - 6);
          ctx.lineTo(x + 6, y + CELL_H / 2);
          ctx.closePath();
          ctx.stroke();
        } else if (cell.terrain === 'floor_wood') {
          ctx.strokeStyle = 'rgba(140, 98, 57, 0.12)';
          ctx.lineWidth = 1;
          for (let i = 1; i < 4; i++) {
            ctx.beginPath();
            ctx.moveTo(x, y + (CELL_H / 4) * i);
            ctx.lineTo(x + CELL_W, y + (CELL_H / 4) * i);
            ctx.stroke();
          }
        } else if (cell.terrain === 'street') {
          ctx.strokeStyle = 'rgba(74, 85, 104, 0.22)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 4, y + 4, CELL_W - 8, CELL_H / 2 - 6);
          ctx.strokeRect(x + 4, y + CELL_H / 2 + 2, CELL_W - 8, CELL_H / 2 - 6);
        } else if (cell.terrain === 'hedge') {
          ctx.fillStyle = '#38761d';
          ctx.globalAlpha = 0.35;
          for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.arc(x + CELL_W * (0.25 + i * 0.25), y + CELL_H * 0.35, 8, 0, Math.PI * 2);
            ctx.arc(x + CELL_W * (0.25 + i * 0.25), y + CELL_H * 0.7, 7, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        } else if (cell.terrain === 'garden_path') {
          ctx.strokeStyle = 'rgba(113, 128, 150, 0.35)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x + CELL_W * 0.2, y);
          ctx.quadraticCurveTo(x + CELL_W * 0.8, y + CELL_H * 0.5, x + CELL_W * 0.3, y + CELL_H);
          ctx.stroke();
        } else if (cell.terrain === 'garden') {
          ctx.fillStyle = 'rgba(47, 133, 90, 0.25)';
          ctx.beginPath();
          ctx.arc(x + CELL_W * 0.28, y + CELL_H * 0.3, 9, 0, Math.PI * 2);
          ctx.arc(x + CELL_W * 0.72, y + CELL_H * 0.68, 11, 0, Math.PI * 2);
          ctx.fill();
        }

        // Hazard overlay
        if (toggleHazardEl.checked && cell.hazard) {
          const hColors = {
            haz_blue: 'rgba(43, 108, 176, 0.38)',
            haz_teal: 'rgba(44, 122, 123, 0.38)',
            haz_orange: 'rgba(221, 107, 32, 0.38)',
            haz_purple: 'rgba(107, 70, 193, 0.38)',
          };
          ctx.fillStyle = hColors[cell.hazard] || 'transparent';
          ctx.fillRect(x, y, CELL_W, CELL_H);
        }

        // Grid lines
        if (toggleGridEl.checked) {
          ctx.strokeStyle = 'rgba(27, 54, 80, 0.25)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, CELL_W, CELL_H);
        }

        // Walls (supports multiple edges & variants per cell)
        if (cell.walls) {
          const drawWallEdge = (type, wx, wy, ww, wh) => {
            if (!type) return;
            if (type === 'wall_dashed') {
              ctx.save();
              ctx.strokeStyle = '#2d3748';
              ctx.lineWidth = 2.5;
              ctx.setLineDash([6, 4]);
              ctx.beginPath();
              if (ww > wh) {
                ctx.moveTo(wx, wy + wh / 2);
                ctx.lineTo(wx + ww, wy + wh / 2);
              } else {
                ctx.moveTo(wx + ww / 2, wy);
                ctx.lineTo(wx + ww / 2, wy + wh);
              }
              ctx.stroke();
              ctx.restore();
            } else if (type === 'wall_party') {
              ctx.fillStyle = '#0f2336';
              ctx.fillRect(wx, wy, ww, wh);
              ctx.fillStyle = '#d4af37';
              if (ww > wh) ctx.fillRect(wx, wy + wh / 2 - 1, ww, 2);
              else ctx.fillRect(wx + ww / 2 - 1, wy, 2, wh);
            } else if (type === 'wall_yard') {
              ctx.fillStyle = '#4a5568';
              ctx.fillRect(wx, wy, ww, wh);
            } else {
              ctx.fillStyle = '#1b3650';
              ctx.fillRect(wx, wy, ww, wh);
            }
          };
          drawWallEdge(cell.walls.top, x, y, CELL_W, cell.walls.top === 'wall_party' ? 11 : 8);
          drawWallEdge(cell.walls.bottom, x, y + CELL_H - (cell.walls.bottom === 'wall_party' ? 11 : 8), CELL_W, cell.walls.bottom === 'wall_party' ? 11 : 8);
          drawWallEdge(cell.walls.left, x, y, cell.walls.left === 'wall_party' ? 11 : 8, CELL_H);
          drawWallEdge(cell.walls.right, x + CELL_W - (cell.walls.right === 'wall_party' ? 11 : 8), y, cell.walls.right === 'wall_party' ? 11 : 8, CELL_H);
        }

        // Doors & Windows overlaid per wall edge
        if (cell.openings) {
          const sideAngles = { top: 0, right: 90, bottom: 180, left: 270 };
          Object.entries(cell.openings).forEach(([side, op]) => {
            if (!op) return;
            ctx.save();
            ctx.translate(x + CELL_W / 2, y + CELL_H / 2);
            ctx.rotate((sideAngles[side] * Math.PI) / 180);
            ctx.translate(-CELL_W / 2, -CELL_H / 2);
            if (op.type === 'door') {
              ctx.fillStyle = tObj.color;
              ctx.fillRect(CELL_W * 0.22, -1, CELL_W * 0.56, 10);
              ctx.fillStyle = '#8c6239';
              ctx.fillRect(CELL_W * 0.25, 0, CELL_W * 0.5, 8);
              ctx.strokeStyle = '#8c6239';
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              if (op.flipped) {
                ctx.arc(CELL_W * 0.75, 4, CELL_W * 0.45, Math.PI / 2, Math.PI);
              } else {
                ctx.arc(CELL_W * 0.25, 4, CELL_W * 0.45, 0, Math.PI / 2);
              }
              ctx.stroke();
            } else if (op.type === 'window') {
              ctx.fillStyle = '#6baed6';
              ctx.fillRect(CELL_W * 0.15, 0, CELL_W * 0.7, 8);
              ctx.strokeStyle = '#1b3650';
              ctx.lineWidth = 1;
              ctx.strokeRect(CELL_W * 0.15, 0, CELL_W * 0.7, 8);
            } else if (op.type === 'bay_window') {
              ctx.fillStyle = '#dceefb';
              ctx.strokeStyle = '#1b3650';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(CELL_W * 0.12, 4);
              ctx.lineTo(CELL_W * 0.28, -10);
              ctx.lineTo(CELL_W * 0.72, -10);
              ctx.lineTo(CELL_W * 0.88, 4);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            }
            ctx.restore();
          });
        }

        // Fixture
        if (cell.fixture) {
          ctx.save();
          ctx.translate(x + CELL_W / 2, y + CELL_H / 2);
          ctx.rotate((cell.rotation * Math.PI) / 180);
          if (cell.fixture === 'stairs') {
            ctx.strokeStyle = '#5a4632';
            ctx.lineWidth = 2;
            for (let i = -3; i <= 3; i++) {
              ctx.beginPath();
              ctx.moveTo(-CELL_W * 0.35, i * 8);
              ctx.lineTo(CELL_W * 0.35, i * 8);
              ctx.stroke();
            }
          } else if (cell.fixture === 'start') {
            ctx.fillStyle = '#d4af37';
            ctx.beginPath();
            ctx.arc(0, 0, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#081019';
            ctx.font = '700 10px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('START', 0, 0);
          } else if (cell.fixture === 'boiler') {
            ctx.fillStyle = '#e2e8f0';
            ctx.strokeStyle = '#1b3650';
            ctx.lineWidth = 2;
            ctx.fillRect(-16, -18, 32, 36);
            ctx.strokeRect(-16, -18, 32, 36);
            ctx.fillStyle = '#dd6b20';
            ctx.beginPath();
            ctx.arc(0, 2, 6, 0, Math.PI * 2);
            ctx.fill();
          } else if (cell.fixture === 'stove') {
            ctx.fillStyle = '#cbd5e0';
            ctx.strokeStyle = '#2d3748';
            ctx.lineWidth = 2;
            ctx.fillRect(-18, -16, 36, 32);
            ctx.strokeRect(-18, -16, 36, 32);
            ctx.fillStyle = '#1a202c';
            [[-8, -7], [8, -7], [-8, 7], [8, 7]].forEach(([bx, by]) => {
              ctx.beginPath();
              ctx.arc(bx, by, 4, 0, Math.PI * 2);
              ctx.fill();
            });
          } else if (cell.fixture === 'sofa') {
            ctx.fillStyle = '#7a4949';
            ctx.strokeStyle = '#3b1d1d';
            ctx.lineWidth = 1.5;
            ctx.fillRect(-22, -12, 44, 24);
            ctx.strokeRect(-22, -12, 44, 24);
            ctx.fillRect(-22, -14, 44, 7);
          } else if (cell.fixture === 'sink') {
            ctx.fillStyle = '#edf2f7';
            ctx.strokeStyle = '#4a5568';
            ctx.lineWidth = 1.5;
            ctx.fillRect(-16, -12, 32, 24);
            ctx.strokeRect(-16, -12, 32, 24);
            ctx.fillStyle = '#a0aec0';
            ctx.fillRect(-10, -7, 20, 14);
          } else if (cell.fixture === 'armchair') {
            ctx.fillStyle = '#8c5a5a';
            ctx.strokeStyle = '#3b1d1d';
            ctx.lineWidth = 1.5;
            ctx.fillRect(-12, -12, 24, 24);
            ctx.strokeRect(-12, -12, 24, 24);
            ctx.fillRect(-12, -14, 24, 6);
          } else if (cell.fixture === 'fireplace') {
            ctx.fillStyle = '#5a3825';
            ctx.strokeStyle = '#2d1a10';
            ctx.lineWidth = 1.5;
            ctx.fillRect(-18, -10, 36, 20);
            ctx.strokeRect(-18, -10, 36, 20);
            ctx.fillStyle = '#dd6b20';
            ctx.beginPath();
            ctx.arc(0, 2, 5, 0, Math.PI * 2);
            ctx.fill();
          } else if (cell.fixture === 'porch_steps') {
            ctx.fillStyle = '#cbd5e0';
            ctx.strokeStyle = '#4a5568';
            ctx.lineWidth = 1.2;
            for (let i = -1; i <= 1; i++) {
              ctx.fillRect(-18, i * 8 - 3, 36, 6);
              ctx.strokeRect(-18, i * 8 - 3, 36, 6);
            }
          } else if (cell.fixture === 'table') {
            ctx.fillStyle = '#8f6b47';
            ctx.strokeStyle = '#4a3520';
            ctx.lineWidth = 1.5;
            ctx.fillRect(-20, -14, 40, 28);
            ctx.strokeRect(-20, -14, 40, 28);
          } else {
            const fObj = BLOCK_PALETTE.fixtures.find((f) => f.id === cell.fixture);
            ctx.fillStyle = fObj ? fObj.color : '#444';
            ctx.fillRect(-CELL_W * 0.3, -CELL_H * 0.25, CELL_W * 0.6, CELL_H * 0.5);
          }
          ctx.restore();
        }

        // Room Label
        if (cell.label) {
          ctx.fillStyle = '#0d1f30';
          ctx.font = '700 11px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(cell.label, x + CELL_W / 2, y + CELL_H / 2);
        }
      }
    }

    // Hover Ghost Preview
    if (hoverCell) {
      const hx = PAD_X + hoverCell.c * CELL_W;
      const hy = PAD_Y + hoverCell.r * CELL_H;
      ctx.save();
      ctx.globalAlpha = 0.55;
      if (activeCat === 'terrain' || activeCat === 'hazards') {
        ctx.fillStyle = activeTool.color;
        ctx.fillRect(hx, hy, CELL_W, CELL_H);
      } else if (activeCat === 'structure') {
        const previewRot = activeTool.id.startsWith('wall')
          ? rotation
          : getSnappedOpeningRotation(grid[hoverCell.r][hoverCell.c], hoverCell, rotation);
        ctx.translate(hx + CELL_W / 2, hy + CELL_H / 2);
        ctx.rotate((previewRot * Math.PI) / 180);
        ctx.translate(-CELL_W / 2, -CELL_H / 2);
        if (activeTool.id.startsWith('wall')) {
          ctx.fillStyle = activeTool.color;
          ctx.fillRect(0, 0, CELL_W, 8);
        } else if (activeTool.id === 'door') {
          ctx.fillStyle = '#8c6239';
          ctx.fillRect(CELL_W * 0.25, 0, CELL_W * 0.5, 8);
          ctx.strokeStyle = '#8c6239';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          if (doorFlipped) {
            ctx.arc(CELL_W * 0.75, 4, CELL_W * 0.45, Math.PI / 2, Math.PI);
          } else {
            ctx.arc(CELL_W * 0.25, 4, CELL_W * 0.45, 0, Math.PI / 2);
          }
          ctx.stroke();
        } else if (activeTool.id === 'window' || activeTool.id === 'bay_window') {
          ctx.fillStyle = '#6baed6';
          ctx.fillRect(CELL_W * 0.15, 0, CELL_W * 0.7, 8);
        }
      } else if (activeCat === 'fixtures') {
        ctx.translate(hx + CELL_W / 2, hy + CELL_H / 2);
        ctx.rotate((rotation * Math.PI) / 180);
        ctx.fillStyle = activeTool.color;
        ctx.fillRect(-16, -14, 32, 28);
      }
      ctx.restore();

      ctx.strokeStyle = '#f0d77a';
      ctx.lineWidth = 2;
      ctx.strokeRect(hx + 1, hy + 1, CELL_W - 2, CELL_H - 2);
    }
  }

  renderPalette();
  presetSelect.value = 'FP01';
  loadPreset('FP01');

  return {
    exportPNG: () => {
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `${titleInput.value.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'retrofit-map'}.png`;
      a.click();
    },
  };
}
