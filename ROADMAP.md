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
| **Stage B** | Direct Manipulation UX, Removal of `Select` Category, Visual Catalogue & Permanent Toolbar + Zoom/Pan | **In Progress (Next: Stage 3)** | `Select` category removed, visual bottom dock & permanent toolbar active; full direct furniture/surface/gameplay manipulation, zoom/pan camera navigation, and contextual mouse-wheel rotation vs zoom scheduled next. |
| **Stage E** | Unified Rotation System, Diagonal/Rotated Contextual Furniture Snapping & Local-Space Resizing | **In Progress (Next: Stage 3)** | Pure rotated wall-alignment & local-coordinate resize solvers implemented in `js/mapGeometry.js`; full interactive furniture placement/dragging/resizing & rotation toolbar controls scheduled in Stage 3. |
| **Stage G** | Automated Geometry/Migration Test Suite & 20 Browser Acceptance Workflows + Visual Screenshots | **Pending (Stage 4)** | Scheduled after Stage 3 completion. |

---

## Outstanding Limitations & Explicit Future Work (Post-Phase 3)

1. **Map Artwork Regeneration & Decorative Board Styling**: Deferred to the dedicated map artwork milestone; migrated floorplans preserve logical architecture, openings, and existing SVG scene objects without inventing final board artwork.
2. **Universal Asset Pack Manager & Licence Compliance Auditing**: Existing bundled SVG assets carry explicit `provenance: 'unverified'` and `licence: 'unverified'` metadata until audited by the upcoming Asset Pack Manager.
3. **Gameplay Movement & Hazard Rules**: The 6×12 gameplay grid (`Row A–F`, `Col 1–12`), hazard zones, and start coordinates remain strictly separated from fractional/diagonal architectural geometry until official tabletop movement rules are finalised.
4. **Additional Structural Prefabs**: The parametric assembly architecture (`assemblies[]`) introduced for the Victorian Bay Window will be extended in future milestones to porches, alcoves, and chimney breasts.
