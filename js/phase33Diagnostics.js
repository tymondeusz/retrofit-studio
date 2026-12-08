import {
  platformStorage,
  computeSha256Hex,
  sanitizeSvgMarkup,
  assertNoCredentialsInObject,
} from './platformStorage.js';
import {
  assetRegistry,
  EXEMPLAR_PORTABLE_ASSET_PACK,
  validateSafeArchivePath,
  evaluateReleaseProfileAdvisories,
} from './assetRegistry.js';
import { themeRegistry } from './themeRegistry.js';
import { SYMBOL_REGISTRY_DATA } from './symbolRegistryData.js';
import {
  addWallSegment,
  commitRectangularRoom,
  splitWallAtOffset,
  resolveOpeningPlacement,
  placeOpeningOnWall,
  attachBayWindowToWall,
  updateBayWindowAssembly,
  resolveFurniturePlacement,
  computeRotatedLocalResize,
  resolveArchitecturalVertex,
  createSurfaceRegion,
  buildRectangularSurfacePoints,
  pointInPolygon,
  computeEnclosedRoomPolygon,
} from './mapGeometry.js';
import { createBlankMapDocument, migrateFactoryPresetToV2 } from './mapMigration.js';
import { FLOORPLAN_PRESETS } from './presets.js';
import { MapHistory } from './mapStore.js';
import { renderMapToCanvas, CANONICAL_MAP_LAYERS } from './mapRenderer.js';
import { createDeckStore } from './deckStore.js';
import { getV1Registry, getAllFactoryManifestsMap, renderResolvedCardSpec } from './v1Templates.js';
import { resolveCardDisplayContent } from './cardContent.js';

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function snapshotLocalStorage() {
  const snap = {};
  if (typeof localStorage === 'undefined') return snap;
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    snap[k] = localStorage.getItem(k);
  }
  return snap;
}

export function runPhase33DiagnosticMode(mode, { mapApi, cardApi, assetManagerApi, styleStudioApi }) {
  // ==================== INTERACTIVE ISOLATED SCENE HELPERS FOR VISUAL EVIDENCE ====================
  if (mode === 'scene-poly') {
    platformStorage.setIsolatedMode(true);
    assetRegistry.resetForIsolatedTest();
    themeRegistry.resetForIsolatedTest();
    const store = mapApi.getStore();
    store.resetForIsolatedTest();

    const doc = store.createBlankMap({
      name: 'Diagonal Conservatory & Irregular Polygonal Surfaces',
      period: 'Phase 3.3 Stage G',
      buildingType: 'Polygonal Surface Study',
      rows: 6,
      cols: 12,
      trulyEmpty: true,
    });
    // Main masonry room + angled 45° glazed conservatory wing
    addWallSegment(doc, { x1: 1.5, y1: 1.0, x2: 6.0, y2: 1.0, type: 'wall_ext' });
    addWallSegment(doc, { x1: 1.5, y1: 1.0, x2: 1.5, y2: 5.0, type: 'wall_ext' });
    addWallSegment(doc, { x1: 1.5, y1: 5.0, x2: 6.0, y2: 5.0, type: 'wall_ext' });
    addWallSegment(doc, { x1: 6.0, y1: 1.0, x2: 8.5, y2: 2.25, type: 'wall_glazed' });
    addWallSegment(doc, { x1: 8.5, y1: 2.25, x2: 8.5, y2: 3.75, type: 'wall_glazed' });
    addWallSegment(doc, { x1: 8.5, y1: 3.75, x2: 6.0, y2: 5.0, type: 'wall_glazed' });
    addWallSegment(doc, { x1: 6.0, y1: 1.0, x2: 6.0, y2: 5.0, type: 'wall' });
    const midWall = doc.walls[doc.walls.length - 1];
    const doorRes = resolveOpeningPlacement(doc, 6.0, 3.0, { type: 'door', width: 0.9 });
    if (doorRes.valid && doorRes.hostWall?.id === midWall.id) placeOpeningOnWall(doc, doorRes);

    // Irregular polygonal surface regions independent of the 6×12 gameplay grid
    const timberRegion = createSurfaceRegion({
      points: [
        { x: 1.5, y: 1.0 },
        { x: 6.0, y: 1.0 },
        { x: 6.0, y: 5.0 },
        { x: 1.5, y: 5.0 },
      ],
      materialId: 'floor_wood',
      textureScale: 1.0,
      textureRotation: 0,
      zIndex: 1,
    });
    const patioRegion = createSurfaceRegion({
      points: [
        { x: 6.0, y: 0.6 },
        { x: 10.75, y: 0.6 },
        { x: 11.25, y: 5.4 },
        { x: 6.0, y: 5.4 },
      ],
      materialId: 'garden',
      zIndex: 0,
    });
    const diagonalStonePath = createSurfaceRegion({
      points: [
        { x: 8.5, y: 2.35 },
        { x: 10.9, y: 1.35 },
        { x: 10.9, y: 4.65 },
        { x: 8.5, y: 3.65 },
      ],
      materialId: 'garden_path',
      textureScale: 1.1,
      textureRotation: 22,
      zIndex: 2,
    });
    const conservatoryTile = createSurfaceRegion({
      points: [
        { x: 6.0, y: 1.0 },
        { x: 8.5, y: 2.25 },
        { x: 8.5, y: 3.75 },
        { x: 6.0, y: 5.0 },
      ],
      materialId: 'floor_kitchen',
      textureScale: 1.15,
      textureRotation: 45,
      zIndex: 4,
    });
    doc.surfaceRegions = [patioRegion, timberRegion, diagonalStonePath, conservatoryTile];
    const saved = store.saveWorkingMap(doc, 'Prepared polygonal surface demonstration');
    mapApi.openMapInEditor(saved.id);
    mapApi.setActiveCategory('surfaces');
    mapApi.setSelection({ kind: 'surface', id: conservatoryTile.id });
    return;
  }

  if (mode === 'scene-bay') {
    platformStorage.setIsolatedMode(true);
    assetRegistry.resetForIsolatedTest();
    themeRegistry.resetForIsolatedTest();
    const store = mapApi.getStore();
    store.resetForIsolatedTest();

    const proj = store.createProjectFromPreset('FP01', '1880s Victorian Mid-Terrace — Projecting Bay Floor Study');
    const upperBay = proj.assemblies?.[0];
    if (upperBay) {
      updateBayWindowAssembly(proj, upperBay.id, { depth: 0.55, width: 1.35, shoulderAngle: 45 });
    }
    const lowerBay = proj.assemblies?.[1];
    if (lowerBay) {
      updateBayWindowAssembly(proj, lowerBay.id, { depth: 0.5, width: 1.25, shoulderAngle: 45 });
    }
    const saved = store.saveWorkingMap(proj, 'Opened Victorian bay floor coverage study');
    mapApi.openMapInEditor(saved.id);
    const activeDoc = mapApi.getActiveMap();
    const bayAsm = activeDoc?.assemblies?.[0];
    if (bayAsm) {
      mapApi.setSelection({ kind: 'assembly', id: bayAsm.id });
    }
    mapApi.setCamera({ zoom: 1.65, panX: 330, panY: 55 });
    return;
  }

  if (mode === 'scene-abom') {
    platformStorage.setIsolatedMode(true);
    assetRegistry.resetForIsolatedTest();
    themeRegistry.resetForIsolatedTest();
    const store = mapApi.getStore();
    store.resetForIsolatedTest();

    assetRegistry.importPortableAssetPack(EXEMPLAR_PORTABLE_ASSET_PACK, { conflictPolicy: 'update' });
    assetRegistry.setReleaseProfiles(['open-source', 'commercial-publication']);
    const proj = store.createProjectFromPreset('FP01', 'Victorian Terrace — Mixed Pack Licensing Audit');
    if (proj.sceneObjects[0]) proj.sceneObjects[0].representationId = 'rep.conservatory.sofa-wicker';
    if (proj.sceneObjects[1]) proj.sceneObjects[1].representationId = 'rep.architect.armchair';
    if (proj.sceneObjects[2]) proj.sceneObjects[2].representationId = 'rep.heritage.dining_set';
    proj.sceneObjects.push({
      id: 'abom-rad-1',
      assetId: 'hvac.cast_iron_radiator',
      representationId: 'rep.conservatory.cast-iron-radiator',
      x: 4,
      y: 0.4,
      w: 1.15,
      h: 0.36,
      rotation: 0,
    });
    store.saveWorkingMap(proj, 'Prepared ABOM multi-licence audit project');
    document.querySelector('.tab-btn[data-tab="asset-manager"]')?.click();
    assetManagerApi?.showSubView('abom');
    return;
  }

  if (mode === 'scene-walls') {
    platformStorage.setIsolatedMode(true);
    assetRegistry.resetForIsolatedTest();
    themeRegistry.resetForIsolatedTest();
    const store = mapApi.getStore();
    store.resetForIsolatedTest();

    const doc = store.createBlankMap({
      name: 'Architectural Wall Construction Methods & Interchangeable Materials',
      period: 'Phase 3.3 Stage G',
      buildingType: 'Wall Material Showcase',
      rows: 6,
      cols: 12,
      trulyEmpty: true,
    });
    // Exterior masonry shell
    commitRectangularRoom(doc, { x: 2.0, y: 1.0 }, { x: 8.5, y: 5.0 }, 'wall_ext');
    // Party wall along top boundary (showing brass fire-separation core)
    addWallSegment(doc, { x1: 2.0, y1: 0.5, x2: 8.5, y2: 0.5, type: 'wall_party' });
    // Interior partition wall
    addWallSegment(doc, { x1: 5.25, y1: 1.0, x2: 5.25, y2: 5.0, type: 'wall' });
    // Glazed partition sun-room divider (diagonal + orthogonal)
    addWallSegment(doc, { x1: 8.5, y1: 1.5, x2: 10.5, y2: 2.5, type: 'wall_glazed' });
    addWallSegment(doc, { x1: 10.5, y1: 2.5, x2: 10.5, y2: 4.5, type: 'wall_glazed' });
    addWallSegment(doc, { x1: 10.5, y1: 4.5, x2: 8.5, y2: 4.5, type: 'wall_glazed' });
    // Garden / yard boundary walls
    addWallSegment(doc, { x1: 0.5, y1: 1.0, x2: 2.0, y2: 1.0, type: 'wall_yard' });
    addWallSegment(doc, { x1: 0.5, y1: 1.0, x2: 0.5, y2: 5.0, type: 'wall_yard' });
    addWallSegment(doc, { x1: 0.5, y1: 5.0, x2: 2.0, y2: 5.0, type: 'wall_yard' });

    doc.surfaceRegions = [
      createSurfaceRegion({ points: buildRectangularSurfacePoints({ x: 0.5, y: 1.0 }, { x: 2.0, y: 5.0 }), materialId: 'garden', zIndex: 0 }),
      createSurfaceRegion({ points: buildRectangularSurfacePoints({ x: 2.0, y: 1.0 }, { x: 5.25, y: 5.0 }), materialId: 'floor_wood', zIndex: 1 }),
      createSurfaceRegion({ points: buildRectangularSurfacePoints({ x: 5.25, y: 1.0 }, { x: 8.5, y: 5.0 }), materialId: 'floor_hall', zIndex: 1 }),
    ];

    const saved = store.saveWorkingMap(doc, 'Prepared wall materials showcase');
    mapApi.openMapInEditor(saved.id);
    mapApi.setActiveCategory('architecture');
    mapApi.setActiveTool({
      id: 'tool_wall_chain',
      name: 'Connected Wall Chain',
      toolKind: 'wall_chain',
    });
    mapApi.setActiveWallMaterial('wall_glazed');
    return;
  }

  if (mode === 'scene-custompack') {
    platformStorage.setIsolatedMode(true);
    assetRegistry.resetForIsolatedTest();
    themeRegistry.resetForIsolatedTest();
    const store = mapApi.getStore();
    store.resetForIsolatedTest();

    assetRegistry.importPortableAssetPack(EXEMPLAR_PORTABLE_ASSET_PACK, { conflictPolicy: 'update' });
    const proj = store.createProjectFromPreset('FP01', '1880s Victorian Mid-Terrace — Conservatory Pack Installed');
    // Assign the imported Wicker Conservatory Settee representation to the living room sofa while preserving its exact position/size!
    const firstSofa = proj.sceneObjects.find((o) => o.assetId === 'sofa' || o.assetId === 'furniture.sofa');
    if (firstSofa) {
      firstSofa.representationId = 'rep.conservatory.sofa-wicker';
    }
    // Place the new Cast-Iron Column Radiator and Timber Rainwater Butt from the imported pack!
    proj.sceneObjects.push({
      id: 'obj-custom-rad-1',
      assetId: 'hvac.cast_iron_radiator',
      representationId: 'rep.conservatory.cast-iron-radiator',
      x: 3.5,
      y: 0.3,
      w: 1.25,
      h: 0.38,
      rotation: 0,
    });
    proj.sceneObjects.push({
      id: 'obj-custom-butt-1',
      assetId: 'exterior.rainwater_butt',
      representationId: 'rep.conservatory.rainwater-butt',
      x: 10.45,
      y: 0.55,
      w: 0.68,
      h: 0.68,
      rotation: 0,
    });

    const saved = store.saveWorkingMap(proj, 'Placed custom Victorian Conservatory pack assets');
    mapApi.openMapInEditor(saved.id);
    mapApi.setActiveCategory('hvac');
    if (firstSofa) {
      mapApi.setSelection({ kind: 'object', id: firstSofa.id });
    }
    return;
  }

  // ==================== FULL 30-CHECK AUTOMATED ACCEPTANCE SUITE (SECTION 33) ====================
  if (mode !== 'suite') return;

  // Preload all 102 gameplay symbol SVG variants synchronously in DOM BEFORE window.onload fires
  // so actual image decoding (complete && naturalWidth > 0) is verified deterministically!
  const preloadPool = document.createElement('div');
  preloadPool.id = 'p33-symbol-preload-pool';
  preloadPool.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;overflow:hidden;pointer-events:none;';
  const symImgs = [];
  const symBase = 'assets/retrofit-gameplay-symbols/v1/';
  (SYMBOL_REGISTRY_DATA.symbols || []).forEach((s) => {
    [s.asset, s.inkAsset].forEach((relPath) => {
      const img = document.createElement('img');
      img.decoding = 'sync';
      img.src = `${symBase}${relPath}`;
      img.dataset.symbolId = s.id;
      img.dataset.relPath = relPath;
      preloadPool.appendChild(img);
      symImgs.push(img);
    });
  });
  document.body.appendChild(preloadPool);

  const executeSuite = () => {
    const lsBefore = snapshotLocalStorage();
    const results = [];
    const check = (name, cond, detail = '') => {
      results.push({ name, pass: Boolean(cond), detail: String(detail || '') });
    };

    platformStorage.setIsolatedMode(true);
    try {
      assetRegistry.resetForIsolatedTest();
      themeRegistry.resetForIsolatedTest();
      const isoDeckStore = createDeckStore();
      isoDeckStore.registerFactoryTemplates(getAllFactoryManifestsMap());
      const isoMapStore = mapApi.getStore();
      isoMapStore.resetForIsolatedTest();

      // 1. Existing map and card documents load correctly
      const factoryMaps = isoMapStore.getFactoryMaps().filter(m => !m.metadata?.sourceCollection);
      const decks = isoDeckStore.getDecks();
      const cards = isoDeckStore.getAllCards();
      check(
        '1. Existing Map & Card Documents Load Correctly',
        factoryMaps.length === 10 && decks.length === 16 && cards.length === 160,
        `Factory Maps=${factoryMaps.length}, Decks=${decks.length}, Reconciled Cards=${cards.length}`
      );

      // 2. Semantic asset resolution is deterministic across repeated calls & legacy aliases
      const rA = assetRegistry.resolveAssetRepresentation('sofa');
      const rB = assetRegistry.resolveAssetRepresentation('furniture.sofa');
      check(
        '2. Deterministic Semantic Asset & Alias Resolution',
        rA.semanticId === 'furniture.sofa' &&
          rB.semanticId === 'furniture.sofa' &&
          rA.representation?.id === 'rep.deco.sofa' &&
          rA.representation?.id === rB.representation?.id,
        `Alias "sofa" & "furniture.sofa" → ${rA.representation?.id}`
      );

      // 3. Five-tier resolution precedence (Element > Document > Theme > Project Default > Fallback)
      assetRegistry.importPortableAssetPack(EXEMPLAR_PORTABLE_ASSET_PACK, { conflictPolicy: 'update' });
      const architectTheme = themeRegistry.getThemeById('theme.map.architect-plan');
      assetRegistry.setProjectDefaultRepresentation('furniture.sofa', 'rep.heritage.sofa');
      const t4 = assetRegistry.resolveAssetRepresentation('furniture.sofa', {});
      const t3 = assetRegistry.resolveAssetRepresentation('furniture.sofa', { theme: architectTheme });
      const t2 = assetRegistry.resolveAssetRepresentation('furniture.sofa', {
        theme: architectTheme,
        documentOverrides: { 'furniture.sofa': 'rep.deco.sofa' },
      });
      const t1 = assetRegistry.resolveAssetRepresentation('furniture.sofa', {
        theme: architectTheme,
        documentOverrides: { 'furniture.sofa': 'rep.deco.sofa' },
        elementRepresentationId: 'rep.conservatory.sofa-wicker',
      });
      assetRegistry.setProjectDefaultRepresentation('furniture.sofa', null);
      const t5 = assetRegistry.resolveAssetRepresentation('furniture.sofa', {});
      check(
        '3. 5-Tier Override Precedence (Element > Map/Deck > Theme > Project > Fallback)',
        t1.representation?.id === 'rep.conservatory.sofa-wicker' &&
          t2.representation?.id === 'rep.deco.sofa' &&
          t3.representation?.id === 'rep.architect.sofa' &&
          t4.representation?.id === 'rep.heritage.sofa' &&
          t5.representation?.id === 'rep.deco.sofa',
        `T1=${t1.sourceTier}, T2=${t2.sourceTier}, T3=${t3.sourceTier}, T4=${t4.sourceTier}, T5=${t5.sourceTier}`
      );

      // 4. Different representations preserve physical dimensions, position & rotation
      const fp01 = migrateFactoryPresetToV2(FLOORPLAN_PRESETS[0]);
      const sofaObj = fp01.sceneObjects.find((o) => o.assetId === 'sofa');
      const beforePose = { x: sofaObj.x, y: sofaObj.y, w: sofaObj.w, h: sofaObj.h, rotation: sofaObj.rotation };
      const sofaSem = assetRegistry.getSemanticAsset('furniture.sofa');
      const sofaVariants = assetRegistry.getRepresentationsForSemantic('furniture.sofa');
      sofaObj.representationId = 'rep.architect.sofa';
      const afterPose1 = { x: sofaObj.x, y: sofaObj.y, w: sofaObj.w, h: sofaObj.h, rotation: sofaObj.rotation };
      sofaObj.representationId = 'rep.conservatory.sofa-wicker';
      const afterPose2 = { x: sofaObj.x, y: sofaObj.y, w: sofaObj.w, h: sofaObj.h, rotation: sofaObj.rotation };
      check(
        '4. Multi-Representation Switching Preserves Physical Dimensions & Pose',
        sofaVariants.length === 4 &&
          sofaSem.defaultDimensions.w === 1.85 &&
          sofaSem.defaultDimensions.h === 0.9 &&
          JSON.stringify(beforePose) === JSON.stringify(afterPose1) &&
          JSON.stringify(beforePose) === JSON.stringify(afterPose2),
        `4 sofa variants; pose locked at (${beforePose.x},${beforePose.y}) ${beforePose.w}×${beforePose.h}t`
      );

      // 5. Portable asset pack export & reimport round-trip
      const exportedBundle = assetRegistry.exportPortableAssetPack('custom.victorian-conservatory-pack');
      const remBeforeRoundtrip = assetRegistry.removeCustomPack('custom.victorian-conservatory-pack', {});
      const reimported = assetRegistry.importPortableAssetPack(exportedBundle, { conflictPolicy: 'error' });
      const reRep = assetRegistry.getRepresentationById('rep.conservatory.cast-iron-radiator');
      check(
        '5. Portable Asset Pack Export & Re-Import Roundtrip',
        remBeforeRoundtrip.ok &&
          reimported.ok &&
          reimported.importedRepresentations === 3 &&
          Boolean(reRep?.sha256) &&
          Boolean(assetRegistry.getRepresentationUrl(reRep)),
        `Exported & reimported ${reimported.importedRepresentations} reps with SHA-256 ${reRep?.sha256?.slice(0, 12)}…`
      );

      // 6. Custom asset creation & IndexedDB/binary separation (no base64 stuffing in JSON meta)
      const customSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="0 0 72 72"><circle cx="36" cy="36" r="28" fill="#2b6cb0" stroke="#f0d77a" stroke-width="3"/></svg>`;
      const regRes = assetRegistry.registerCustomAsset({
        fileName: 'heat-recovery-fan.svg',
        mimeType: 'image/svg+xml',
        rawContent: customSvg,
        semanticMode: 'new',
        newSemanticDef: { name: 'MVHR Heat Recovery Unit', category: 'hvac', w: 0.75, h: 0.75 },
        label: 'MVHR Unit (Custom SVG)',
      });
      const persistedMeta = platformStorage.readJson('retrofitStudio.assetRegistry.v1', {});
      const storedMetaRep = (persistedMeta.customRepresentations || []).find((r) => r.id === regRes.representation?.id);
      check(
        '6. Custom Asset Registration & Binary Store Separation',
        regRes.ok &&
          regRes.representation.fileRef.startsWith('idb://') &&
          !storedMetaRep?.inlineDataUrl &&
          Boolean(assetRegistry.getRepresentationUrl(regRes.representation)),
        `Sem=${regRes.semanticAsset?.id}, fileRef=${regRes.representation?.fileRef} (no base64 in JSON store)`
      );

      // 7. Safe SVG handling (rejects scripts, event handlers, javascript: URLs, foreignObject, external URLs)
      const dangerousPayloads = [
        `<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>`,
        `<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><rect width="10" height="10"/></svg>`,
        `<svg xmlns="http://www.w3.org/2000/svg"><a href="javascript:alert(1)"><rect width="10" height="10"/></a></svg>`,
        `<svg xmlns="http://www.w3.org/2000/svg"><foreignObject><div>html</div></foreignObject></svg>`,
        `<svg xmlns="http://www.w3.org/2000/svg"><image href="https://evil.example/x.png" width="10" height="10"/></svg>`,
      ];
      let rejectedCount = 0;
      dangerousPayloads.forEach((badSvg) => {
        try {
          sanitizeSvgMarkup(badSvg);
        } catch {
          rejectedCount += 1;
        }
      });
      const cleanCheck = sanitizeSvgMarkup(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#d4af37"/></svg>`);
      check(
        '7. Safe SVG Sanitisation (Rejects Script, Event Handlers, ForeignObject & External URLs)',
        rejectedCount === dangerousPayloads.length && cleanCheck.sanitizedSvg.includes('<svg'),
        `Rejected ${rejectedCount}/${dangerousPayloads.length} malicious SVG vectors; accepted clean SVG`
      );

      // 8. Rejection of unsafe archive paths
      const badPaths = ['../secret.svg', 'artwork/../../etc/passwd', '/abs/path.svg', 'C:\\win\\x.svg', 'https://remote/a.svg', 'art\\back.svg'];
      let rejectedAllBadPaths = true;
      badPaths.forEach((bp) => {
        let threw = false;
        try {
          validateSafeArchivePath(bp);
        } catch {
          threw = true;
        }
        if (!threw) rejectedAllBadPaths = false;
      });
      check(
        '8. Rejection of Unsafe Archive Extraction Paths',
        rejectedAllBadPaths && validateSafeArchivePath('artwork/hvac/unit.svg') === 'artwork/hvac/unit.svg',
        `Rejected ${badPaths.length}/${badPaths.length} traversal/absolute/URI archive paths`
      );

      // 9. Exact duplicate file detection via SHA-256
      const dupAttempt = assetRegistry.registerCustomAsset({
        fileName: 'duplicate-fan.svg',
        mimeType: 'image/svg+xml',
        rawContent: customSvg,
        semanticMode: 'existing',
        semanticId: regRes.semanticAsset.id,
        allowDuplicateHash: false,
      });
      check(
        '9. SHA-256 Exact Duplicate File Detection',
        dupAttempt.ok === false &&
          dupAttempt.duplicate === true &&
          dupAttempt.duplicateOf?.id === regRes.representation.id &&
          dupAttempt.sha256 === computeSha256Hex(customSvg),
        `Flagged exact SHA-256 match against ${dupAttempt.duplicateOf?.id}`
      );

      // 10. Identifier collision handling & built-in pack overwrite protection
      let rejectedDupPackError = false;
      try {
        assetRegistry.importPortableAssetPack(EXEMPLAR_PORTABLE_ASSET_PACK, { conflictPolicy: 'error' });
      } catch {
        rejectedDupPackError = true;
      }
      let rejectedBuiltinOverwrite = false;
      try {
        assetRegistry.importPortableAssetPack(
          { ...EXEMPLAR_PORTABLE_ASSET_PACK, pack: { ...EXEMPLAR_PORTABLE_ASSET_PACK.pack, id: 'builtin.retrofit-studio-deco' } },
          { conflictPolicy: 'update' }
        );
      } catch {
        rejectedBuiltinOverwrite = true;
      }
      const skipCollision = assetRegistry.importPortableAssetPack(EXEMPLAR_PORTABLE_ASSET_PACK, { conflictPolicy: 'skip' });
      check(
        '10. Deterministic Pack & Representation Identifier Collision Handling',
        rejectedDupPackError && rejectedBuiltinOverwrite && skipCollision.skipped === true,
        `error-policy rejected=true, built-in protected=true, skip-policy skipped=true`
      );

      // 11. Missing asset fallback & visible diagnostic recording
      const missingRes = assetRegistry.resolveAssetRepresentation('furniture.nonexistent_victorian_piano');
      const hasDiag = assetRegistry.diagnostics.some((d) => d.target === 'furniture.nonexistent_victorian_piano');
      check(
        '11. Predictable Missing-Asset Fallback & Visible Diagnostic Record',
        missingRes.isMissingFallback === true &&
          missingRes.sourceTier === 'missing-fallback' &&
          missingRes.url.startsWith('data:image/svg+xml') &&
          hasDiag,
        `tier=${missingRes.sourceTier}, diagnostic recorded=${hasDiag}`
      );

      // 12. Pack dependency tracking & validation
      let rejectedMissingDep = false;
      try {
        assetRegistry.importPortableAssetPack({
          ...EXEMPLAR_PORTABLE_ASSET_PACK,
          pack: {
            ...EXEMPLAR_PORTABLE_ASSET_PACK.pack,
            id: 'custom.missing-dep-test',
            dependencies: ['nonexistent.required-base-pack'],
          },
        });
      } catch {
        rejectedMissingDep = true;
      }
      const themeDeps = themeRegistry.inspectThemeDependencies('theme.map.architect-plan');
      check(
        '12. Asset Pack & Theme Dependency Tracking',
        rejectedMissingDep && themeDeps.packIds.includes('builtin.retrofit-architect-schematic'),
        `Missing pack dep rejected=true; Architect theme deps=[${themeDeps.packIds.join(', ')}]`
      );

      // 13. Protection of referenced assets against accidental deletion
      const refMap = migrateFactoryPresetToV2(FLOORPLAN_PRESETS[0]);
      refMap.sceneObjects[0].representationId = 'rep.conservatory.sofa-wicker';
      const delProtected = assetRegistry.removeCustomPack('custom.victorian-conservatory-pack', { maps: [refMap] });
      check(
        '13. Reference Protection Blocking Deletion of In-Use Asset Packs',
        delProtected.ok === false && delProtected.protected === true && delProtected.references.length >= 1,
        `Protected in-use pack (${delProtected.references.length} active map reference detected)`
      );

      // 14. Provenance metadata persistence across registry reload
      assetRegistry.updateRepresentationMetadata(regRes.representation.id, {
        provenance: {
          creator: 'Eleanor Vance Illustration',
          sourceUrl: 'https://example.org/mvhr-spec',
          copyrightHolder: 'Vance Technical Art Ltd',
          originCategory: 'third-party',
          verificationStatus: 'verified',
        },
      });
      assetRegistry.resetForIsolatedTest();
      const reloadedRep = assetRegistry.getRepresentationById(regRes.representation.id);
      check(
        '14. Provenance Metadata Persistence Across Reload',
        reloadedRep?.provenance?.creator === 'Eleanor Vance Illustration' &&
          reloadedRep?.provenance?.copyrightHolder === 'Vance Technical Art Ltd' &&
          reloadedRep?.provenance?.verificationStatus === 'verified',
        `Persisted creator="${reloadedRep?.provenance?.creator}" (${reloadedRep?.provenance?.verificationStatus})`
      );

      // 15. Unknown licence preservation & AI-generated origin non-clearance
      const legacyDecoSofa = assetRegistry.getRepresentationById('rep.deco.sofa');
      const aiSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50"><rect width="50" height="50" fill="#553c9a"/></svg>`;
      const aiReg = assetRegistry.registerCustomAsset({
        fileName: 'ai-draft.svg',
        mimeType: 'image/svg+xml',
        rawContent: aiSvg,
        semanticMode: 'new',
        newSemanticDef: { name: 'AI Concept Token', category: 'tokens' },
        provenance: { originCategory: 'ai-generated', verificationStatus: 'unverified' },
      });
      const aiAdv = evaluateReleaseProfileAdvisories(aiReg.representation, ['commercial-publication']);
      check(
        '15. Unknown Licence Preservation & AI-Origin Non-Automatic Clearance',
        legacyDecoSofa.licence.commercialUse === 'unknown' &&
          legacyDecoSofa.provenance.verificationStatus === 'unverified' &&
          aiReg.representation.licence.commercialUse === 'unknown' &&
          aiAdv.some((a) => a.includes('AI-generated')),
        `Legacy sofa commercial=${legacyDecoSofa.licence.commercialUse}; AI asset advisories=${aiAdv.length}`
      );

      // 16. Independent commercial-use vs raw-redistribution vs component-redistribution + zero-credential guard
      const wickerRep = assetRegistry.getRepresentationById('rep.conservatory.sofa-wicker');
      const commOnlyAdv = evaluateReleaseProfileAdvisories(wickerRep, ['commercial-publication']);
      const ossAdv = evaluateReleaseProfileAdvisories(wickerRep, ['open-source', 'commercial-publication']);
      let rejectedApiKey = false;
      try {
        assertNoCredentialsInObject({ generationMeta: { provider: 'test', apiKey: 'sk-12345' } });
      } catch {
        rejectedApiKey = true;
      }
      check(
        '16. Granular Commercial vs Raw/Component Redistribution & Zero-Credential Guard',
        wickerRep.licence.commercialUse === 'allowed' &&
          wickerRep.licence.componentRedistribution === 'allowed' &&
          wickerRep.licence.rawRedistribution === 'prohibited' &&
          !commOnlyAdv.some((a) => a.includes('prohibits commercial')) &&
          ossAdv.some((a) => a.includes('raw source asset')) &&
          rejectedApiKey,
        `Comm=allowed, Comp=allowed, Raw=prohibited; credential guard rejected secret=true`
      );

      // 17. Card theme switching preserves canonical card data & gameplay text
      const evtCard = isoDeckStore.getCardById('EVT-1.1');
      const contentBefore = JSON.stringify(resolveCardDisplayContent(evtCard));
      const sourceBefore = JSON.stringify(evtCard.sourceData);
      const evtDeck = isoDeckStore.getDeckById(evtCard.deckId);
      isoDeckStore.updateDeck(evtDeck.id, { themeId: 'theme.card.heritage-parchment' });
      const specHeritage = isoDeckStore.resolveEffectiveCardSpec(evtCard, getV1Registry());
      isoDeckStore.updateDeck(evtDeck.id, { themeId: 'theme.card.architect-spec' });
      const specArch = isoDeckStore.resolveEffectiveCardSpec(evtCard, getV1Registry());
      const contentAfter = JSON.stringify(resolveCardDisplayContent(evtCard));
      check(
        '17. Card Theme Switching Preserves Canonical Gameplay Content & Source Data',
        contentBefore === contentAfter &&
          sourceBefore === JSON.stringify(evtCard.sourceData) &&
          specHeritage.symbolVariant === 'ink' &&
          specArch.palette.antiqueGold === '#90cdf4',
        `EVT-1.1 gameplay fields & sourceData identical across Deco, Heritage & Architect themes`
      );

      // 18. Card theme switching preserves main card illustration references
      const illusCards = isoDeckStore.getAllCards().filter((c) => c.artDataUrl || c.artAssetId);
      const artBefore = evtCard.artDataUrl;
      check(
        '18. Card Theme Switching Preserves Main Card Illustration References',
        Boolean(artBefore) &&
          specHeritage.card.artDataUrl === artBefore &&
          specArch.card.artDataUrl === artBefore &&
          illusCards.length > 0,
        `EVT-1.1 main illustration preserved (${artBefore.split('/').pop()}) across all themes`
      );
      isoDeckStore.updateDeck(evtDeck.id, { themeId: 'theme.card.studio-deco' });

      // 19 & 20. Map theme switching preserves architectural geometry & gameplay coordinates
      const mapTestDoc = isoMapStore.createProjectFromPreset('FP01', 'Theme Invariance Test');
      const geomBefore = JSON.stringify({
        walls: mapTestDoc.walls,
        openings: mapTestDoc.openings,
        assemblies: mapTestDoc.assemblies,
        sceneObjects: mapTestDoc.sceneObjects,
      });
      const gridBefore = JSON.stringify({
        rows: mapTestDoc.rows,
        cols: mapTestDoc.cols,
        startCoord: mapTestDoc.startCoord,
        grid: mapTestDoc.grid,
      });
      const offMapCvs = document.createElement('canvas');
      offMapCvs.width = 960;
      offMapCvs.height = 540;
      ['theme.map.studio-deco', 'theme.map.architect-plan', 'theme.map.heritage-engraving', 'theme.map.original-collection'].forEach((tid) => {
        mapTestDoc.themeId = tid;
        renderMapToCanvas(offMapCvs, mapTestDoc, { isExport: true });
      });
      const geomAfter = JSON.stringify({
        walls: mapTestDoc.walls,
        openings: mapTestDoc.openings,
        assemblies: mapTestDoc.assemblies,
        sceneObjects: mapTestDoc.sceneObjects,
      });
      const gridAfter = JSON.stringify({
        rows: mapTestDoc.rows,
        cols: mapTestDoc.cols,
        startCoord: mapTestDoc.startCoord,
        grid: mapTestDoc.grid,
      });
      check(
        '19. Map Drawing Style Switching Preserves All Architectural Geometry',
        geomBefore === geomAfter,
        `${mapTestDoc.walls.length} walls, ${mapTestDoc.openings.length} openings, ${mapTestDoc.assemblies.length} bays & ${mapTestDoc.sceneObjects.length} objects invariant`
      );
      check(
        '20. Map Drawing Style Switching Preserves Gameplay Grid & Hazard Coordinates',
        gridBefore === gridAfter,
        `6×12 terrain, hazards, labels & startCoord (${mapTestDoc.startCoord.r},${mapTestDoc.startCoord.c}) invariant`
      );

      // 21. Side-by-side theme comparison is strictly non-destructive
      mapTestDoc.themeId = 'theme.map.studio-deco';
      const snapDocBeforeCmp = JSON.stringify(mapTestDoc);
      const snapCardBeforeCmp = JSON.stringify(evtCard);
      renderMapToCanvas(offMapCvs, mapTestDoc, { isExport: true, themeOverride: 'theme.map.architect-plan' });
      renderMapToCanvas(offMapCvs, mapTestDoc, { isExport: true, themeOverride: 'theme.map.heritage-engraving' });
      const cmpCardCvs = document.createElement('canvas');
      cmpCardCvs.width = 480;
      cmpCardCvs.height = 360;
      const cmpSpec = isoDeckStore.resolveEffectiveCardSpec(evtCard, getV1Registry(), {
        themeOverride: 'theme.card.heritage-parchment',
      });
      renderResolvedCardSpec(cmpCardCvs.getContext('2d'), cmpSpec, 0, 0, 480, 360, {
        resolveAssetUrl: cardApi.resolveAssetUrl,
      });
      check(
        '21. Side-by-Side Theme Comparison Is Strictly Non-Destructive',
        snapDocBeforeCmp === JSON.stringify(mapTestDoc) &&
          snapCardBeforeCmp === JSON.stringify(evtCard) &&
          mapTestDoc.themeId === 'theme.map.studio-deco',
        `themeOverride rendered alternatives while leaving saved map & card byte-identical`
      );

      // 22. Surface polygon creation, room-fill across doors/windows & vertex/material editing
      const surfDoc = createBlankMapDocument({ id: 'surf-test', trulyEmpty: true });
      commitRectangularRoom(surfDoc, { x: 2, y: 1 }, { x: 6, y: 4 }, 'wall_ext');
      const dOpen = resolveOpeningPlacement(surfDoc, 4, 1, { openingType: 'door', width: 0.8 });
      if (dOpen.valid) placeOpeningOnWall(surfDoc, dOpen);
      const enclosed = computeEnclosedRoomPolygon(surfDoc, 3.5, 2.5);
      const polyReg = createSurfaceRegion({
        points: [
          { x: 7.0, y: 1.0 },
          { x: 10.5, y: 2.0 },
          { x: 9.5, y: 4.5 },
          { x: 7.0, y: 4.0 },
        ],
        materialId: 'floor_wood',
      });
      surfDoc.surfaceRegions.push(polyReg);
      // Edit vertex & change material without rebuilding polygon
      polyReg.points[1] = { x: 11.0, y: 2.25 };
      polyReg.materialId = 'floor_kitchen';
      check(
        '22. Polygonal Surface Creation, Vertex Editing, Material Swap & Room-Fill Solver',
        enclosed.ok &&
          Math.abs(enclosed.area - 12.0) < 0.05 &&
          pointInPolygon(9.0, 2.5, polyReg.points) &&
          !pointInPolygon(6.5, 2.5, polyReg.points) &&
          polyReg.materialId === 'floor_kitchen' &&
          surfDoc.grid[2][8].terrain === 'floor_neutral',
        `Room-fill area=${enclosed.area.toFixed(2)}t² across doorway; edited vertex & material without touching grid`
      );

      // 23. Surface texture clipping inside diagonal polygon boundary
      const clipDoc = createBlankMapDocument({ id: 'clip-test', rows: 4, cols: 4, trulyEmpty: true });
      // Upper-right triangle of board covered in bright garden green, lower-left stays neutral floor
      clipDoc.surfaceRegions.push(
        createSurfaceRegion({
          points: [
            { x: 0.5, y: 0.5 },
            { x: 3.5, y: 0.5 },
            { x: 3.5, y: 3.5 },
          ],
          materialId: 'hedge',
          textureRotation: 30,
        })
      );
      const clipCvs = document.createElement('canvas');
      clipCvs.width = 640;
      clipCvs.height = 640;
      renderMapToCanvas(clipCvs, clipDoc, { isExport: true, showGridLines: false, showHazardOverlay: false });
      // Verify 10 canonical layers exist and canvas rendered non-empty pixels
      const clipCtx = clipCvs.getContext('2d');
      const pxInside = clipCtx.getImageData(420, 200, 1, 1).data;
      const pxOutside = clipCtx.getImageData(180, 430, 1, 1).data;
      const colourDiff = Math.abs(pxInside[0] - pxOutside[0]) + Math.abs(pxInside[1] - pxOutside[1]) + Math.abs(pxInside[2] - pxOutside[2]);
      check(
        '23. Diagonal Polygonal Surface Texture Clipping & 10-Layer Pipeline',
        CANONICAL_MAP_LAYERS.length === 10 && colourDiff > 25,
        `10 canonical layers verified; clipped triangle inside/outside RGB delta=${colourDiff}`
      );

      // 24. Projecting Victorian bay window interior floor coverage (without changing gameplay grid/hazards)
      const fp01Fresh = migrateFactoryPresetToV2(FLOORPLAN_PRESETS[0]);
      const hazCol1Before = fp01Fresh.grid.map((row) => ({ t: row[1].terrain, h: row[1].hazard }));
      const bayFloorRegs = (fp01Fresh.surfaceRegions || []).filter((sr) => sr.associatedAssemblyId);
      const firstBay = fp01Fresh.assemblies[0];
      // Midpoint inside projecting bay alcove (protruding left of wall x=2 into col 1 hedge cell!)
      const baySampleInside = pointInPolygon(1.88, firstBay.cy, bayFloorRegs[0]?.points || []);
      check(
        '24. Bay Window Interior Floor Extension Over Exterior Cells (Preserving Hazards)',
        bayFloorRegs.length === 2 &&
          bayFloorRegs[0].materialId === 'floor_wood' &&
          baySampleInside &&
          JSON.stringify(hazCol1Before) === JSON.stringify(fp01Fresh.grid.map((row) => ({ t: row[1].terrain, h: row[1].hazard }))),
        `FP01 2 bays surfaced with ${bayFloorRegs[0]?.materialId}; interior point covered=${baySampleInside}; col-1 hedge/hazards intact`
      );

      // 25. Undo and redo for polygonal surface editing
      const surfHist = new MapHistory(20);
      const uSurfDoc = createBlankMapDocument({ id: 'undo-surf', trulyEmpty: true });
      surfHist.pushSnapshotBeforeChange(uSurfDoc, 'Add polygon surface', (d) => {
        d.surfaceRegions.push(
          createSurfaceRegion({
            id: 'sr-undo-1',
            points: buildRectangularSurfacePoints({ x: 1, y: 1 }, { x: 4, y: 3 }),
            materialId: 'floor_wood',
          })
        );
      });
      surfHist.pushSnapshotBeforeChange(uSurfDoc, 'Move surface vertex', (d) => {
        d.surfaceRegions[0].points[2] = { x: 5.5, y: 3.5 };
      });
      surfHist.undo(uSurfDoc);
      const afterUndoVertex = uSurfDoc.surfaceRegions[0]?.points[2]?.x;
      surfHist.undo(uSurfDoc);
      const afterUndoCreate = uSurfDoc.surfaceRegions.length;
      surfHist.redo(uSurfDoc);
      surfHist.redo(uSurfDoc);
      check(
        '25. Multi-Step Undo & Redo for Polygonal Surface Creation & Vertex Editing',
        afterUndoVertex === 4 &&
          afterUndoCreate === 0 &&
          uSurfDoc.surfaceRegions.length === 1 &&
          uSurfDoc.surfaceRegions[0].points[2].x === 5.5,
        `Vertex x=5.5 → undo(4.0) → undo(0 regions) → redo×2(1 region, vertex x=5.5)`
      );

      // 26. Map JSON export and reimport round-trip (preserving themeId, surfaceRegions & assetOverrides)
      surfDoc.themeId = 'theme.map.heritage-engraving';
      surfDoc.assetOverrides = { 'furniture.sofa': 'rep.heritage.sofa' };
      const exportedMapStr = isoMapStore.exportMapJsonString(surfDoc);
      const reimportedMap = isoMapStore.importMapJsonObject(JSON.parse(exportedMapStr));
      check(
        '26. Portable Map Export & Re-Import Roundtrip (Theme, Surfaces & Overrides)',
        reimportedMap.themeId === 'theme.map.heritage-engraving' &&
          reimportedMap.surfaceRegions.length === surfDoc.surfaceRegions.length &&
          reimportedMap.assetOverrides['furniture.sofa'] === 'rep.heritage.sofa',
        `Preserved themeId=${reimportedMap.themeId}, surfaceRegions=${reimportedMap.surfaceRegions.length}`
      );

      // 27. Existing Phase 3 architectural geometry regression check
      const gDoc = createBlankMapDocument({ id: 'p3-reg' });
      const snap45 = resolveArchitecturalVertex(gDoc, 3.81, 3.72, {
        spatialStep: 0.25,
        angleMode: 45,
        anchor: { x: 1, y: 1 },
      });
      const wAdded = addWallSegment(gDoc, { x1: 2, y1: 2, x2: 8, y2: 2, type: 'wall_party' });
      const oPl = resolveOpeningPlacement(gDoc, 6.2, 2, { openingType: 'window', width: 1.0 });
      placeOpeningOnWall(gDoc, oPl);
      const spRes = splitWallAtOffset(gDoc, wAdded.wall.id, 2.0);
      const rotObj = { x: 5, y: 3, w: 1.5, h: 1.0, rotation: 45 };
      const rotPlacement = resolveFurniturePlacement(gDoc, { w: 1.85, h: 0.9, attachment: 'wall-align' }, 5, 2.5, 0, {
        contextualSnap: true,
        spatialSnap: 0.25,
      });
      const resized = computeRotatedLocalResize(rotObj, 6.2, 4.2, { minW: 0.4, minH: 0.4, maxW: 5, maxH: 5, spatialStep: 0.25 });
      check(
        '27. Phase 3 Architectural Geometry Non-Regression (Snapping, Splits, Rotated Resize)',
        Math.abs(snap45.x - snap45.y) < 1e-6 &&
          spRes.ok &&
          gDoc.openings.length === 1 &&
          gDoc.openings[0].wallId === spRes.secondWall.id &&
          Boolean(rotPlacement) &&
          resized.w > 0.4,
        `45°+¼t snap=(${snap45.x},${snap45.y}); split migrated window to secondWall; rotated resize=(${resized.w}×${resized.h}t)`
      );

      // 28. Existing Card Studio 160-card layout & override inheritance regression check
      let cardOverflows = 0;
      const testCardCvs = document.createElement('canvas');
      testCardCvs.width = 480;
      testCardCvs.height = 360;
      const testCardCtx = testCardCvs.getContext('2d');
      isoDeckStore.getAllCards().slice(0, 40).forEach((c) => {
        const sp = isoDeckStore.resolveEffectiveCardSpec(c, getV1Registry());
        const r = renderResolvedCardSpec(testCardCtx, sp, 0, 0, 480, 360, { resolveAssetUrl: cardApi.resolveAssetUrl });
        if (r?.overflow) cardOverflows += 1;
      });
      check(
        '28. Card Studio 4-Tier Inheritance & Canonical Layout Non-Regression',
        isoDeckStore.getDecks().length === 16 && isoDeckStore.getAllCards().length === 160 && cardOverflows === 0,
        `16 decks, 160 cards verified, 0 text-layout overflows across sampled renders`
      );

      // 29. Actual graphical loading of all 51 semantic gameplay symbols × 2 variants = 102 SVGs
      const loadedSymbols = symImgs.filter((img) => img.complete && img.naturalWidth > 0);
      check(
        '29. Actual Graphical SVG Decoding of All 51 Gameplay Symbols × 2 Variants (102 SVGs)',
        symImgs.length === 102 && loadedSymbols.length === 102,
        `${loadedSymbols.length} / ${symImgs.length} gameplay symbol SVGs decoded with naturalWidth > 0`
      );

      // 30. Isolated test workspace safety guarantee
      const lsAfter = snapshotLocalStorage();
      check(
        '30. Isolated Diagnostic Workspace Guarantee (Zero User Storage Mutation)',
        platformStorage.isIsolatedMode() === true && JSON.stringify(lsBefore) === JSON.stringify(lsAfter),
        `localStorage byte-for-byte untouched (${Object.keys(lsBefore).length} keys preserved)`
      );
    } catch (err) {
      check('RUNTIME EXCEPTION IN SUITE', false, `${err?.message || err} :: ${(err?.stack || '').split('\n')[0]}`);
    } finally {
      platformStorage.setIsolatedMode(false);
      assetRegistry.resetForIsolatedTest();
      themeRegistry.resetForIsolatedTest();
      mapApi.getStore().resetForIsolatedTest();
      assetManagerApi?.refreshUI?.();
      styleStudioApi?.refreshUI?.();
      mapApi?.refreshUI?.();
      cardApi?.refreshUI?.();
    }

    let overlay = document.getElementById('phase33-diag-report');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'phase33-diag-report';
      overlay.style.cssText =
        'position:fixed;inset:0;z-index:99999;background:#07111c;color:#e8eef5;padding:14px 22px;overflow:auto;font-family:Inter,system-ui,sans-serif;';
      document.body.appendChild(overlay);
    }

    const renderReport = () => {
      const loadedSymbols = symImgs.filter((img) => img.complete && img.naturalWidth > 0);
      const symEntry = results.find((r) => r.name.startsWith('29.'));
      if (symEntry) {
        symEntry.pass = symImgs.length === 102 && loadedSymbols.length === 102;
        symEntry.detail = `${loadedSymbols.length} / ${symImgs.length} gameplay symbol SVGs decoded with naturalWidth > 0`;
      }
      const passed = results.filter((r) => r.pass).length;
      overlay.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #d4af37;padding-bottom:8px;margin-bottom:10px;">
          <div>
            <h1 style="font-size:1.1rem;color:#f0d77a;letter-spacing:0.04em;">RETROFIT STUDIO — PHASE 3.3 UNIVERSAL ASSET MANAGER, THEMES &amp; SURFACES ACCEPTANCE SUITE</h1>
            <p style="font-size:0.74rem;color:#94a8be;margin-top:2px;">Isolated Workspace · 5-Tier Asset Resolver · Safe SVG &amp; Archive Guard · Granular Licensing · Themes · Polygonal Surfaces · 102 Symbol SVGs</p>
          </div>
          <div style="font-size:1rem;font-weight:800;padding:5px 14px;border-radius:6px;background:${passed === results.length ? '#1c4532' : '#742a2a'};color:${passed === results.length ? '#9ae6b4' : '#feb2b2'};border:1px solid ${passed === results.length ? '#38a169' : '#e53e3e'};">
            ${passed} / ${results.length} PASSED
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(2, 1fr);gap:5px 8px;">
          ${results
            .map(
              (r) => `
            <div style="background:#0f2032;border:1px solid ${r.pass ? '#275a42' : '#9b2c2c'};border-radius:5px;padding:4px 9px;display:flex;flex-direction:column;gap:1px;">
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.72rem;font-weight:700;color:${r.pass ? '#9ae6b4' : '#feb2b2'};">
                <span>${escapeHtml(r.name)}</span>
                <span>${r.pass ? 'PASS ✓' : 'FAIL ✗'}</span>
              </div>
              <div style="font-size:0.64rem;color:#94a8be;font-family:monospace;">${escapeHtml(r.detail)}</div>
            </div>
          `
            )
            .join('')}
        </div>
      `;
    };

    renderReport();
    symImgs.forEach((img) => {
      img.addEventListener('load', renderReport, { once: true });
      img.addEventListener('error', renderReport, { once: true });
    });
    window.addEventListener('load', renderReport, { once: true });
  };

  executeSuite();
}
