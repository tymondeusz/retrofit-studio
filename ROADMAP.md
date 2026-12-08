# Retrofit Studio — Engineering Roadmap, Architecture & Interchange Formats

## Completed Milestones

- **Phase 1 & 1.1 — Canonical Artwork Distribution v1 & Two-Pass Typography (`v1.1`)**
  - Reconciled all 160 source-defined cards (`96` Landscape Events, `36` Remedies, `20` Seasonal Weather, `8` Lightning Surges).
  - Bundled verified local `.woff2` fonts (`Libre Baskerville`, `Josefin Sans`, `Barlow Condensed`) and implemented two-pass auto-fit text wrapping with zero silent line truncation.
- **Phase 2 & v2.1 — Deck Manager, Configurable Design System & Composition Polish (`v2.1.0`)**
  - Reusable card architecture (`Master Template → Deck → Card`), Deck Configuration Workspace, interactive Visual Region Editor, and 51-symbol Semantic Gameplay Symbol Dictionary.
- **Phase 3 — Map Manager, Vector Architectural Geometry & Direct Manipulation UX (`v3.0.0`)**
  - Graphical Map Manager (`FP01`–`FP10` deterministic migration + copy-on-edit project protection), vector walls with simultaneous spatial/angular/endpoint snapping, wall-attached openings & parametric Victorian Bay Window assemblies, diagonal contextual furniture alignment, local-space rotated resizing, and shared gesture Undo/Redo (`20/20` Phase 3 checks).
- **Phase 3.3 — Universal Asset Manager, Interchangeable Themes & Visual Surface Composition (`v3.3.0`)**
  - Stabilised `symbol-review.html` (`102 / 102` gameplay symbol SVG variants verified with `naturalWidth > 0`) and dynamic-dimension / empty-board Map Builder refinements.
  - Universal Asset Registry, Application-Level Asset Pack Manager, 9-filter Universal Asset Browser, Safe Custom Asset Registration, Structured Provenance & Granular Licensing, Release Profile Advisory Auditor, and ABOM Inventory.
  - Interchangeable Card Visual Themes & Map Drawing Styles, Graphical Style Manager, and Non-Destructive Side-by-Side Comparison Workspace (*Style Comparison / Design Review*).
  - Polygonal Visual Surface Regions (independent of gameplay cells, including automatic projecting bay window interior floor coverage), separated wall construction methods vs wall materials, 10-layer canonical map renderer, and IndexedDB binary platform storage abstraction (`30/30` Phase 3.3 isolated acceptance checks).

---

## 1. Universal Asset Registry Architecture

Retrofit Studio (`js/assetRegistry.js`) separates **what a tabletop element is** from **how it is drawn** across three versioned entities:

1. **Semantic Asset Definition (`semanticAssets`)**
   - Defines semantic identity, display name, category/subcategory, search keywords, default physical dimensions in board tiles `(w, h)`, placement anchor (`center` or `back`), contextual attachment (`free` or `wall-align`), rotation behaviour, and component compatibility (`map`, `card`, `token`, `board`).
   - Preserves `legacyAliases` (for example, `'sofa'` resolves deterministically to `'furniture.sofa'`) so existing saved v2 maps and Phase 2 decks continue rendering without manual asset reassignment.
2. **Graphical Representation (`representations`)**
   - Binds a particular artwork file (`fileRef`, e.g. `idb://...` or static relative path), format (`svg`, `png`, `jpeg`, `webp`), `drawingStyle` tag (`studio-deco`, `architect-schematic`, `heritage-engraved`, `conservatory-wicker`, etc.), intrinsic pixel dimensions, SHA-256 content hash, structured provenance, granular licence record, and optional BYOLLM generation metadata to a `semanticId` and `packId`.
   - Switching representations never mutates an object's position, physical tile dimensions `(w, h)`, rotation, or gameplay coordinates.
3. **Asset Pack (`packs`)**
   - Distributable namespaced collection (`builtin.*`, `custom.*`, `user.*`) grouping representations, custom semantic definitions, version, dependencies, compatibility declarations, and licence documentation.

### Semantic Identifier Conventions

Always use lowercase dot-namespaced semantic identifiers (`<domain>.<snake_case_slug>`), never deriving semantic identity from arbitrary filenames:

| Domain Prefix | Examples | Purpose |
| --- | --- | --- |
| `furniture.*` | `furniture.sofa`, `furniture.armchair`, `furniture.dining_set`, `furniture.fireplace` | Interior movable seating, tables, rugs, hearths |
| `kitchen_bath.*` | `kitchen_bath.kitchen_counter` | Fitted wet-room and kitchen joinery |
| `hvac.*` | `hvac.boiler`, `hvac.cast_iron_radiator` | Heating, ventilation, heat pumps, emitters |
| `appliances.*` | `appliances.stove` | Domestic cooking and electrical equipment |
| `architecture.*` | `architecture.stairs`, `architecture.wall_ext`, `architecture.wall_party`, `architecture.wall_glazed` | Structural elements and wall material definitions |
| `surface.*` | `surface.floor_wood`, `surface.floor_kitchen`, `surface.garden`, `surface.garden_path` | Floor coverings and exterior ground materials |
| `exterior.*` | `exterior.tree`, `exterior.hedge`, `exterior.rainwater_butt` | Vegetation, drainage, and site objects |
| `symbol.*` | `symbol.draught-seal`, `symbol.budget`, `symbol.action-points` | All 51 semantic gameplay symbols |
| `card.*` | `card.illustration.*`, `card.<v1-shared-slot-id>` | Card illustrations, frames, plaques, medallions, ornaments |
| `tokens.*` / `board.*` | `tokens.*`, `board.*` | Prepared namespaces for future Token Studio & board components |

---

## 2. Deterministic Asset Resolution & Theme Inheritance

### Five-Tier Asset Representation Resolver (`assetRegistry.resolveAssetRepresentation`)

Used identically across the live Map Editor, Map Manager thumbnails, Card Studio, Style Comparison workspace, and PNG exports:

1. **Tier 1 — Individual Element Override**: `sceneObject.representationId` or `surfaceRegion.representationId` (or card-level asset override).
2. **Tier 2 — Document Override**: `mapDoc.assetOverrides[semanticId]` or `deck.designPreset` layer/slot override.
3. **Tier 3 — Active Visual Theme**: Explicit `theme.representations[semanticId]`, then first enabled representation matching `theme.preferredDrawingStyle`.
4. **Tier 4 — Project Default**: User-selected project-wide default (`assetRegistry.setProjectDefaultRepresentation(semanticId, repId)`).
5. **Tier 5 — Built-in Fallback**: `semanticAsset.defaultRepresentationId` (or first enabled representation). If all representations are missing or disabled, returns a deterministic crimson dashed `MISSING` diagnostic SVG (`isMissingFallback: true`) and logs an entry in `assetRegistry.diagnostics`.

### Four-Tier Card Visual Inheritance (`deckStore.resolveEffectiveCardSpec`)

Extends Phase 2 without replacing existing deck presets or regenerating card artwork:

$$\text{1. Card Override} \longrightarrow \text{2. Deck Configuration} \longrightarrow \text{3. Card Visual Theme} \longrightarrow \text{4. Master Template}$$

- Switching a deck or preview across `theme.card.studio-deco`, `theme.card.heritage-parchment`, `theme.card.architect-spec`, or `theme.card.original-collection` updates background washes, border treatments, typography defaults, and inline gameplay symbol variant (`tile` vs `ink` vs `pill`) while **strictly preserving** canonical gameplay data (`sourceData`, `fieldOverrides`), resolved text, and main card illustrations (`artDataUrl` / `artAssetId`).

---

## 3. Platform Storage Architecture (`js/platformStorage.js`)

- **Binary Artwork Store (`IndexedDB`)**: Custom uploaded images and imported `.assetpack.json` files are stored as raw `Uint8Array` records in IndexedDB (`retrofitStudio.platform.v1` → `artworkBlobs`) and addressed via lightweight `idb://<blobKey>` references. Large artwork packs are **never** stuffed as base64 strings into `localStorage`.
- **Synchronous 2D Canvas Cache**: `platformStorage` maintains an in-memory URL cache hydrated at startup so synchronous HTML5 `<canvas>` rendering pipelines (`mapRenderer.js`, `v1Templates.js`) suffer zero async race conditions.
- **Future Native Desktop Hook**: `platformStorage.registerNativeAdapter(adapter)` allows a future Tauri wrapper to swap filesystem/SQLite persistence without changing map, deck, theme, or pack schemas.
- **Zero-Credential Security Guard**: `assertNoCredentialsInObject` recursively inspects persisted state and exported packs/themes, throwing immediately if any field matching API keys, secrets, tokens, or passwords is present.
- **Isolated Diagnostic Mode**: `platformStorage.setIsolatedMode(true)` redirects all reads/writes (`assetRegistry`, `themeRegistry`, `mapStore`, `deckStore`) to ephemeral in-memory maps so automated diagnostics (`?p33diag=suite`) cannot overwrite or delete user projects.

---

## 4. Provenance, Granular Licensing, Release Profiles & ABOM

- **Provenance Metadata**: Every representation records `creator`, `sourceUrl`, `acquisitionDate`, `originalPack`, `originalFilename`, `sourceVersion`, `originCategory` (`user-original`, `third-party`, `public-domain`, `ai-generated`, `derived`, `unknown`), `modificationHistory`, `derivedFromRepId`, `copyrightHolder`, and `verificationStatus` (`verified`, `provisional`, `unverified`).
- **Non-Automatic Legal Clearance**: Legacy assets with unconfirmed history remain explicitly `'unverified'` with `'unknown'` permissions. Recording `originCategory: 'ai-generated'` describes origin only and **never** automatically marks an asset as verified or commercially cleared.
- **Granular Licence Permissions**: Permissions are tracked independently (`allowed` | `prohibited` | `conditional` | `unknown`) across:
  - `commercialUse`
  - `nonCommercialUse`
  - `modification`
  - `componentRedistribution` (distribution baked into finished printed/digital game boards or cards)
  - `rawRedistribution` (standalone redistribution of raw SVG/PNG source files, e.g. in a public open-source Git repository)
  - `attributionRequired` and `shareAlike`
- **Project Release Profiles & ABOM**: Designers can select any non-exclusive combination of `private-prototype`, `educational`, `non-commercial`, `open-source`, and `commercial-publication`. `assetRegistry.generateProjectAbom()` distinguishes library-installed count from project-referenced assets, computes SHA-256 hashes, tracks pack dependencies, blocks accidental deletion of referenced custom packs, and emits advisory restriction notices.

---

## 5. Polygonal Surface Regions & 10-Layer Canonical Map Pipeline

### Polygonal Surface Region Data Model (`mapDoc.surfaceRegions[]`)

Visual floor and terrain surfaces can now follow fractional or diagonal architectural boundaries independently of the underlying `rows × cols` gameplay grid:

```json
{
  "id": "surf-conservatory-1",
  "points": [
    { "x": 6.0, "y": 1.0 },
    { "x": 8.5, "y": 2.25 },
    { "x": 8.5, "y": 3.75 },
    { "x": 6.0, "y": 5.0 }
  ],
  "materialId": "floor_kitchen",
  "representationId": null,
  "textureScale": 1.15,
  "textureRotation": 45,
  "zIndex": 4,
  "associatedWallIds": [],
  "associatedAssemblyId": null
}
```

- **Three Construction Tools**: *Polygon Surface Pencil* (click snapped vertices, close polygon, drag vertices in direct-manipulation mode), *Rectangular Surface* (fractional drag), and *Room-Fill* (planar half-edge cycle tracer `computeEnclosedRoomPolygon` treating wall-attached doors and windows as continuous room enclosure).
- **Projecting Victorian Bay Window Coverage**: `syncBayAssemblyInteriorSurface` automatically extends the room's interior floor material into projecting bay window alcoves (`FP01`, `FP04`, and newly placed bays) over exterior garden/hedge cells without altering hazard coordinates or gameplay cell terrain.

### Canonical 10-Layer Map Composition Order (`CANONICAL_MAP_LAYERS`)

Shared across Map Manager thumbnails, live Map Editor, Style Comparison, and clean PNG exports (Layer 10 is suppressed automatically when `isExport: true`):

1. `board-background` — Outer canvas backdrop & board margins
2. `base-terrain` — Underlying cell terrain base layer
3. `visual-surface-regions` — `zIndex`-sorted polygonal surface regions with clipped world-space patterns
4. `architectural-geometry` — Vector walls (`solid`, `cad-double`, or `engraved-masonry`) interrupted cleanly at openings
5. `openings-detailing` — Wall-attached windows, exterior sills, door leaves & swing arcs, bay glazing mullions
6. `furniture-equipment` — Scene objects resolved via the 5-tier Universal Asset Resolver
7. `gameplay-overlays` — Configurable grid lines, translucent hazard washes, and start pawn marker
8. `labels-coordinates` — Room name cartouches and `A–Z` / `1–N` perimeter coordinate rings
9. `board-decorations-frame` — Themed outer architectural frame (`art-deco-sunburst`, `architect-titleblock`, `heritage-fleuron`) and title plaque
10. `editor-indicators` — Editor-only hover ghosts, snap guides, polygon vertex handles, and selection gizmos

---

## 6. Producing Compatible External Asset Packs & Visual Themes

External artists and parallel artwork pipelines can package new artwork collections without modifying any JavaScript source files:

1. **Artwork Preparation Rules**:
   - Formats supported: **SVG** (recommended for schematic/architectural symbols), **PNG**, **WebP**, or **JPEG** (<= 15 MB per file).
   - **Strict SVG Safety**: SVGs must be pure declarative vector graphics. `<script>`, `<foreignObject>`, `<iframe>`, inline `on*` event attributes (`onload`, `onclick`, etc.), `javascript:` URIs, and external `http(s)://` image/stylesheet references are rejected by `sanitizeSvgMarkup`.
   - **Safe Archive Paths**: Every `archivePath` inside `files` must be a clean relative POSIX path (e.g. `artwork/furniture/chesterfield-sofa.svg`). Leading `/`, drive letters, backslashes, protocol URIs, and `..` traversal segments are rejected by `validateSafeArchivePath`.
   - **Overhead Orientation Convention**: Wall-aligning furniture/equipment (`attachment: "wall-align"`) should have its wall-facing back edge along the **top (`-Y`)** edge of the SVG/PNG canvas so contextual wall snapping aligns it automatically to horizontal, vertical, and 45° walls.

### Complete Example: Portable Asset Pack Manifest (`.assetpack.json`)

Save as `my-collection.assetpack.json` and import via **Asset Manager → Import .assetpack.json**:

```json
{
  "format": "retrofit-assetpack/v1",
  "schemaVersion": 1,
  "pack": {
    "id": "custom.edwardian-parlour-v1",
    "name": "Edwardian Parlour & Hydronics Pack",
    "description": "Alternative overhead engraved and schematic representations for parlour seating and radiators.",
    "author": "Retrofit Artwork Studio",
    "version": "1.0.0",
    "categories": ["furniture", "hvac"],
    "dependencies": ["builtin.retrofit-studio-deco"],
    "compatibility": {
      "minAppVersion": "3.3.0",
      "components": ["map"]
    },
    "licenceSummary": "Commercial game components allowed; raw standalone file redistribution prohibited; attribution required."
  },
  "files": {
    "LICENCES/PACK-LICENCE.txt": {
      "mime": "text/plain",
      "content": "Permitted inside finished commercial/non-commercial tabletop maps and cards with credit. Do not redistribute raw SVG/PNG files standalone."
    },
    "artwork/furniture/edwardian-settee.svg": {
      "mime": "image/svg+xml",
      "content": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"185\" height=\"90\" viewBox=\"0 0 185 90\"><rect x=\"5\" y=\"6\" width=\"175\" height=\"78\" rx=\"10\" fill=\"#c9a66b\" stroke=\"#3c2818\" stroke-width=\"3\"/><rect x=\"20\" y=\"26\" width=\"145\" height=\"50\" rx=\"6\" fill=\"#efe4ce\" stroke=\"#3c2818\" stroke-width=\"2\"/></svg>"
    }
  },
  "semanticAssets": [
    {
      "id": "hvac.towel_warmer_rail",
      "legacyAliases": ["towel_warmer_rail"],
      "name": "Hydronic Heated Towel Rail",
      "description": "Wall-mounted bathroom hydronic rail.",
      "category": "hvac",
      "subcategory": "emitters",
      "keywords": ["radiator", "towel", "bathroom", "heating"],
      "defaultDimensions": { "w": 0.75, "h": 0.28 },
      "anchor": { "x": 0.5, "y": 0.5, "alignEdge": "back" },
      "attachment": "wall-align",
      "compatibility": { "components": ["map"] }
    }
  ],
  "representations": [
    {
      "id": "rep.edwardian.sofa-settee",
      "semanticId": "furniture.sofa",
      "drawingStyle": "edwardian-engraved",
      "label": "Edwardian Upholstered Parlour Settee",
      "archivePath": "artwork/furniture/edwardian-settee.svg",
      "format": "svg",
      "intrinsicDimensions": { "width": 185, "height": 90 },
      "version": "1.0.0",
      "provenance": {
        "creator": "Retrofit Artwork Studio",
        "originCategory": "user-original",
        "originalFilename": "edwardian-settee.svg",
        "acquisitionDate": "2026-12-07",
        "copyrightHolder": "Retrofit Project",
        "verificationStatus": "verified"
      },
      "licence": {
        "spdxId": "LicenseRef-StudioComponent-1.0",
        "licenceName": "Studio Component Licence 1.0",
        "attributionText": "Artwork © Retrofit Artwork Studio",
        "commercialUse": "allowed",
        "nonCommercialUse": "allowed",
        "modification": "allowed",
        "componentRedistribution": "allowed",
        "rawRedistribution": "prohibited",
        "attributionRequired": "required",
        "shareAlike": "not-required",
        "customConditions": "Raw SVG/PNG source files may not be redistributed standalone."
      }
    }
  ]
}
```

> **Note for binary PNG/WebP files in `.assetpack.json`**: Set `"mime": "image/png"`, `"encoding": "base64"`, and `"content": "<raw-base64-payload>"` inside `files["artwork/..."]`; upon import, `assetRegistry` decodes the binary bytes directly into `IndexedDB` and computes its SHA-256 hash.

### Complete Example: Visual Theme Manifest (`.theme.json`)

Save as `edwardian-blueprint.theme.json` and import via **Style & Comparison → Import .theme.json**:

```json
{
  "format": "retrofit-theme/v1",
  "schemaVersion": 1,
  "theme": {
    "id": "theme.map.edwardian-survey",
    "name": "Edwardian Surveyor's Wash Plan",
    "collection": "Heritage Collection",
    "componentFamily": "map",
    "version": "1.0.0",
    "description": "Warm surveyor ink lines with double-ruled walls and explicit Edwardian parlour sofa mapping.",
    "compatibility": {
      "components": ["map"],
      "aspectRatios": ["any"]
    },
    "preferredDrawingStyle": "heritage-engraved",
    "representations": {
      "furniture.sofa": "rep.edwardian.sofa-settee"
    },
    "palette": {
      "canvasBackdrop": "#16120e",
      "boardBackground": "#2a2018",
      "framePrimary": "#c49a52",
      "frameSecondary": "#ead09b",
      "titleColor": "#f4e1b8",
      "plaqueFill": "#f6eedc",
      "plaqueStroke": "#8a6230",
      "plaqueInk": "#2a2018",
      "gridLine": "rgba(70, 48, 28, 0.22)",
      "roomLabelFill": "rgba(248, 240, 224, 0.92)",
      "roomLabelInk": "#2a2018",
      "startPawnFill": "#8f3d2c",
      "startPawnInk": "#fcf6e8"
    },
    "typography": {
      "titleFont": "\"Libre Baskerville\", Georgia, serif",
      "labelFont": "\"Libre Baskerville\", Georgia, serif",
      "coordFont": "\"Libre Baskerville\", Georgia, serif"
    },
    "architectureStyle": {
      "wallMode": "engraved-masonry",
      "wallPrimary": "#382415",
      "wallExterior": "#26170c",
      "wallParty": "#201208",
      "wallPartyCore": "#c49a52",
      "wallYard": "#5c4632",
      "wallGlazed": "#5f6e78",
      "windowGlass": "rgba(215, 232, 238, 0.86)",
      "windowFrame": "#382415",
      "windowSill": "#efe2c8",
      "doorLeaf": "#6e4526",
      "doorSwing": "rgba(92, 58, 33, 0.72)"
    },
    "surfaceOverrides": {
      "floor_wood": "#eadac0",
      "garden": "#c6d0ae"
    },
    "boardDecoration": {
      "frameStyle": "heritage-fleuron",
      "cornerOrnaments": true,
      "hazardOpacity": 0.32
    }
  }
}
```

---

## 7. Current Limitations & Explicit Future Milestones

1. **Provisional Reference Collections**: Built-in *Architect's Collection* and *Heritage Collection* representations and the *Original Collection* theme slots are clearly marked provisional infrastructure; full production artwork packs and reconstructed original author maps/cards will be delivered through the external `.assetpack.json` workflow.
2. **Advisory vs Legal Compliance**: Release-profile warnings (`generateProjectAbom`) surface recorded metadata conflicts (`commercialUse`, `rawRedistribution`, `unverified` provenance, `ai-generated` origin) and never claim automated legal clearance or perceptual copyright similarity detection.
3. **Prepared Future Scopes**: Full Token Studio, multi-component Game Project Manager, Tauri desktop packaging, live BYOLLM provider authentication/generation queues, and remote collaborative design voting remain dedicated future phases built atop Phase 3.3's registry and platform storage layer.


## 2026-12-08 — Draught & Craft seasonal matrix draft collection

- Fourteen complete 12-row × 6-column source matrices registered as independent factory maps DC26-01–DC26-14; existing FP01–FP10 and saved projects retained. DC26-15 (East Village) is descriptive only and intentionally not registered as a playable map.
- 996 indoor cells, 12 excluded yard cells, 3,984 ordered seasonal hazard values. Source cell annotations, row labels, column descriptions, location titles and fabric/physics notes preserved in `js/seasonalFloorplans.js`. Source values are independent of the legacy single-colour hazard brush and visual geometry. Source Teal uses existing haz_teal; draft rulebook calls damp Green. No inferred walls, furniture or start positions.
- Canonical renderer displays numeric source rows and four diagonal triangular regions, using a **provisional** top/right/bottom/left seasonal convention and explicit legend. Legacy single-colour painting disabled on these draft maps; start placement disallowed in explicitly excluded cells. Editable seasonal matrix tools, exact triangle orientation, map reconstruction, excluded-roll handling and playable rules engine remain future work.
- Rulebook discrepancies to resolve: 10 maps versus 15 described/14 complete; 72 indoor zones versus FP draft terrace with 60; 24 season cards in rules versus 20 in earlier inventory; Surge setup versus Level 3-only instructions; season-based dice vs per-cell seasonal colour, token adjacency and exact start squares. No game-rule mechanics changed by this import.
- Validation: source row counts, column counts, legal hazard enum, ordered four-value encoding and exclusions checked independently. Browser acceptance still pending.
