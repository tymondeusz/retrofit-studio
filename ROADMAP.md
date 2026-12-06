# Retrofit Studio — Engineering Roadmap & Milestone Status

## Completed Milestones (Prior Phases)

- **Phase 1 & 1.1 — Canonical Artwork Distribution v1 & Typography Layout (`v1.1`)**
  - Reconciled all 160 source-defined cards (`96` Landscape Events, `36` Remedies, `20` Seasonal Weather, `8` Lightning Surges).
  - Bundled verified local `.woff2` fonts (`Libre Baskerville`, `Josefin Sans`, `Barlow Condensed`) and implemented two-pass auto-fit text wrapping.
- **Phase 2 & v2.1 — Deck Manager, Configurable Design System & Composition Polish (`v2.1.0`)**
  - Three-tier architecture (`Master Template → Deck → Card`), Deck Configuration Workspace, interactive Visual Region Editor, and 51-symbol Semantic Gameplay Symbol Dictionary.

---

## Current Milestone — Phase 3: Map Manager, Architectural Geometry and Editor UX

### Implementation Status by Stage

| Stage | Scope | Status | Notes |
| --- | --- | --- | --- |
| **Stage A** | Graphical Map Manager, Versioned Schema v2 Persistence & Auto-Draft Storage | **Completed (Stage 1)** | Default landing gallery with live canonical `<canvas>` thumbnails, factory starting points (`FP01`–`FP10`), copy-on-edit project protection, search/filter, duplicate/rename/archive/delete, and v1/v2 JSON import/export. |
| **Stage F (Core)** | Deterministic Migration of `FP01`–`FP10` & Shared Undo/Redo History Stack | **Completed (Stage 1)** | Shared-edge deduplication, collinear wall merging, orphan-opening host wall synthesis with diagnostic ambiguity report, legacy `bay_window` → parametric Victorian Bay Prefab conversion, and gesture-based `MapHistory`. |
| **Stage C** | Vector Wall Geometry, Simultaneous Spatial/Angular Snapping, 3 Construction Tools & Wall Editing | **Completed (Stage 2)** | Simultaneous spatial (`1`, `1/2`, `1/4`, `1/8`, `Free`) + angular (`90°`, `45°`, `15°`, `Free`) + endpoint-join solver; Wall Pencil, Connected Wall Pencil (`Enter`/`Esc`/polygon close), Rectangular Room Builder, connected endpoint/segment dragging, and wall splitting with opening migration. |
| **Stage D** | Wall-Attached Windows & Doors + Configurable Projecting Victorian Bay Window Prefab | **Completed (Stage 2)** | Nearest-wall cursor projection on horizontal, vertical, 45°, and freehand walls; solid-wall gap interruption; independent door hinge side & opening direction (`Flip [F]`); configurable Victorian Bay Window prefab (width, depth, shoulder angle, glazing, flip, ungroup). |
| **Stage B** | Direct Manipulation UX, Removal of `Select` Category, Visual Catalogue & Permanent Toolbar + Zoom/Pan | **Completed (Stage 3)** | `Select` category removed; default Furniture dock opens with `activeTool = null`; permanent graphical spatial/angular/contextual snapping & rotation toolbar; cursor-pinned wheel zoom vs placement rotation; `Space+Drag` / Middle-drag pan; `Fit` & `Focus`. |
| **Stage E** | Unified Rotation System, Diagonal/Rotated Contextual Furniture Snapping & Local-Space Resizing | **Completed (Stage 3)** | Wall-aligned assets snap parallel & offset by true rotated half-extent against horizontal, vertical, and 45°/diagonal walls while preserving resized `(w, h)`; corner resize operates in local rotated axes. |
| **Stage G** | Automated Geometry/Migration Test Suite & 20 Browser Acceptance Workflows + Visual Screenshots | **Completed (Stage 4)** | `20 / 20` Phase 3 automated geometry, migration & UX checks passed (`?mapdiag=suite`); `13 / 13` Phase 2 Card Studio / Deck Manager / 51-Symbol non-regression checks passed (`?tab=card-studio&diag=suite`); visually verified across 10 headless Firefox screenshots. |

---

## Outstanding Limitations & Explicit Future Work (Post-Phase 3)

1. **Map Artwork Regeneration & Decorative Board Styling**: Deferred to the dedicated map artwork milestone; migrated floorplans preserve logical architecture, openings, and existing SVG scene objects without inventing final board artwork.
2. **Universal Asset Pack Manager & Licence Compliance Auditing**: Existing bundled SVG assets carry explicit `provenance: 'unverified'` and `licence: 'unverified'` metadata until audited by the upcoming Asset Pack Manager.
3. **Gameplay Movement & Hazard Rules**: The 6×12 gameplay grid (`Row A–F`, `Col 1–12`), hazard zones, and start coordinates remain strictly separated from fractional/diagonal architectural geometry until official tabletop movement rules are finalised.
4. **Additional Structural Prefabs**: The parametric assembly architecture (`assemblies[]`) introduced for the Victorian Bay Window will be extended in future milestones to porches, alcoves, and chimney breasts.


---

## Map Editor Keyboard & Pointer Shortcuts Reference

All single-key shortcuts are automatically disabled while typing in `<input>`, `<textarea>`, or `<select>` controls, and standard browser shortcuts (`Ctrl+R`, `Ctrl+C`, `Ctrl+V`, `Ctrl+L`, `Ctrl+T`) are never intercepted.

| Shortcut / Gesture | Behaviour |
| --- | --- |
| **Left-Click / Drag (No Active Tool)** | Select and directly drag furniture, vector walls, wall endpoints, doors/windows, or bay window prefabs |
| **`R` / `Shift + R`** | Rotate active placement ghost or selected furniture (`+step` / `+15°` fine increment) |
| **`Ctrl` (standalone tap)** | Cycle spatial grid snapping (`1` → `1/2` → `1/4` → `1/8` → `Free`) |
| **`Alt` (hold)** | Temporarily bypass spatial, angular, and contextual wall snapping (or detach shared wall endpoint) |
| **`F`** | Flip door hinge/swing orientation, window exterior sill side, bay window projection side, or object `180°` |
| **`Enter`** | Complete active Connected Wall Pencil chain |
| **`Escape` / Right-Click** | Cancel unfinished chain segment (preserving committed segments), cancel active placement tool (keeping catalogue visible), or deselect |
| **`Delete` / `Backspace`** | Targeted deletion of selected element only (preserves underlying terrain, hazards, start position, and room labels) |
| **`Space + Drag` / Middle-Mouse Drag** | Smoothly pan map canvas |
| **Mouse Wheel** | Smooth rotation (`15°`, `5°` with `Shift`) while placing an object or holding `Alt` over selected furniture; cursor-centred canvas zoom when browsing |
| **`Ctrl + Z` / `Ctrl + Y` (`Ctrl + Shift + Z`)** | Undo / Redo completed logical user gesture |
