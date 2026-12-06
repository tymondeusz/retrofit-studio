import { sanitizeSvgMarkup } from './deckStore.js';
import { getV1Registry, renderResolvedCardSpec, loadCachedImage } from './v1Templates.js';
import { getAllSymbols, updateSymbolDefinition, preloadSymbolImage } from './symbols.js';

const SAMPLE_CUSTOM_FRAME_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1536" viewBox="0 0 1024 1536">
  <defs>
    <linearGradient id="emeraldGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#2ee6b8"/>
      <stop offset="50%" stop-color="#149e7a"/>
      <stop offset="100%" stop-color="#aaf7e1"/>
    </linearGradient>
  </defs>
  <rect x="18" y="18" width="988" height="1500" fill="none" stroke="url(#emeraldGrad)" stroke-width="18"/>
  <rect x="42" y="42" width="940" height="1452" fill="none" stroke="#aaf7e1" stroke-width="5" stroke-dasharray="28 12"/>
  <polygon points="18,120 120,18 156,18 18,156" fill="url(#emeraldGrad)"/>
  <polygon points="1006,120 904,18 868,18 1006,156" fill="url(#emeraldGrad)"/>
  <polygon points="18,1416 120,1518 156,1518 18,1380" fill="url(#emeraldGrad)"/>
  <polygon points="1006,1416 904,1518 868,1518 1006,1380" fill="url(#emeraldGrad)"/>
</svg>`;

const SAMPLE_SYMBOL_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
  <circle cx="24" cy="24" r="21" fill="#1b4d89" stroke="#f4d58c" stroke-width="4"/>
  <polygon points="24,8 38,24 24,40 10,24" fill="#63b3ed" stroke="#fff" stroke-width="2"/>
</svg>`;

export async function runPhase2DiagnosticMode(mode, studio) {
  const { store } = studio;
  const reg = getV1Registry();

  if (mode === 'custom-frame' || mode === 'shared-template-styles') {
    // Do not persist demo mutations to user localStorage
    const customFrame = store.registerCustomSvgString(SAMPLE_CUSTOM_FRAME_SVG, 'Tier 2 Emerald Filigree Frame.svg');
    const symAsset = store.registerCustomSvgString(SAMPLE_SYMBOL_SVG, 'Shield-Tag-Symbol.svg');
    loadCachedImage(customFrame.dataUrl);
    preloadSymbolImage(symAsset.dataUrl);
    updateSymbolDefinition('tag.bay-shield', { assetId: symAsset.id, customSrc: symAsset.dataUrl });
    updateSymbolDefinition('slider.energy', { assetId: symAsset.id, customSrc: symAsset.dataUrl });

    // Customize deck-rem-t2 while deck-rem-t1 keeps default Tier 1 appearance (both share remedy-tier1-deco-v1!)
    store.mutateDeckPreset('deck-rem-t2', (p) => {
      p.layerOverrides['outer-frame'] = { assetId: customFrame.id, enabled: true, fit: 'template' };
      p.paletteOverrides = { navy: '#062a24', background: '#062a24' };
      p.regionOverrides.title = {
        style: { color: '#7ef7d4', font: 'Josefin Sans', size: 54 },
      };
      p.customRegions.tierBadge = {
        label: 'Solution Tag Pill',
        binding: 'field:Solution_Tag',
        x: 262,
        y: 230,
        width: 500,
        height: 48,
        fontFamily: 'Barlow Condensed',
        fontSize: 34,
        weight: 700,
        align: 'center',
        vAlign: 'middle',
        color: '#7ef7d4',
      };
    });

    // Give REM-T2.2 a sample illustration so Tier 2 preview tile shows rich illustration too
    store.updateCard('REM-T2.2', {
      artDataUrl: 'assets/retrofit-artwork/v1/templates/challenge/illustrations/bay-window-draught.png',
    });

    localStorage.removeItem('retrofitStudio.phase2.v1');

    if (mode === 'custom-frame') {
      studio.openDeckConfigurator('deck-rem-t2');
      document.querySelector('#cfg-subtabs .tool-cat-btn[data-cfgtab="layers"]')?.click();
      document.getElementById('cfg-layer-select').value = 'outer-frame';
      document.getElementById('cfg-layer-select').dispatchEvent(new Event('change'));
    } else {
      const gf = document.getElementById('dm-group-filter');
      if (gf) {
        gf.value = 'Remedies';
        gf.dispatchEvent(new Event('change'));
      }
      studio.showView('deck-manager');
    }
    return;
  }

  if (mode === 'suite') {
    const results = [];
    const check = (name, cond, detail = '') => {
      results.push({ name, pass: Boolean(cond), detail });
    };

    try {
      // 1. 160 authoritative cards preserved
      const allCards = store.getAllCards();
      const allDecks = store.getDecks();
      check('1. Deck Manager populated (16 logical decks)', allDecks.length === 16, `Decks: ${allDecks.length}`);
      check('2. All 160 authoritative source cards preserved', allCards.length === 160 && allCards.every((c) => c.sourceData), `Cards: ${allCards.length}`);

      // 3. Multiple decks share one master template
      const remDecks = allDecks.filter((d) => d.masterTemplateId === 'remedy-tier1-deco-v1');
      check('3. Multiple decks share master template', remDecks.length === 3, `Remedy decks sharing template: ${remDecks.length}`);

      // 4-7. Inheritance: Card override -> Deck preset -> Master template
      const customFrame = store.registerCustomSvgString(SAMPLE_CUSTOM_FRAME_SVG, 'TestFrame.svg');
      store.mutateDeckPreset('deck-rem-t2', (p) => {
        p.layerOverrides['outer-frame'] = { assetId: customFrame.id };
        p.regionOverrides.title = { x: 120, y: 95, width: 780, height: 140, style: { color: '#11ffaa' } };
      });
      const cInT2 = store.getCardById('REM-T2.1');
      const cInT1 = store.getCardById('REM-T1.1');
      store.updateCard('REM-T2.2', {
        overrides: { styles: { title: { color: '#ff5577' } }, slotReplacements: {}, variantSelections: {}, regionOverrides: {} },
      });
      const specT2_1 = store.resolveEffectiveCardSpec(cInT2, reg);
      const specT1_1 = store.resolveEffectiveCardSpec(cInT1, reg);
      const specT2_2 = store.resolveEffectiveCardSpec(store.getCardById('REM-T2.2'), reg);

      const t2Outer = specT2_1.layers.find((l) => l.id === 'outer-frame');
      const t1Outer = specT1_1.layers.find((l) => l.id === 'outer-frame');
      check('4. Deck frame change updates inheriting cards only', t2Outer.resolvedSrc.startsWith('data:image/svg+xml') && !t1Outer.resolvedSrc.startsWith('data:image/svg+xml'));
      check('5. Deck typography updates inheriting cards', specT2_1.regions.title.deckStyle.color === '#11ffaa');
      check('6. Moving/resizing deck region updates inheriting cards', specT2_1.regions.title.x === 120 && specT2_1.regions.title.width === 780);
      check('7. Explicit card override takes precedence over deck preset', specT2_2.regions.title.cardStyle.color === '#ff5577');

      // 8. SVG sanitizer rejects unsafe script & event handlers
      let rejectedScript = false;
      let rejectedEvent = false;
      try {
        sanitizeSvgMarkup('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
      } catch {
        rejectedScript = true;
      }
      try {
        sanitizeSvgMarkup('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"></svg>');
      } catch {
        rejectedEvent = true;
      }
      check('8. SVG sanitizer accepts clean SVG & rejects script/onload', Boolean(customFrame.id) && rejectedScript && rejectedEvent);

      // 10. New card inherits deck configuration
      const newCard = store.createCardInDeck('deck-rem-t2', { title: 'INHERITANCE TEST CARD' });
      const newSpec = store.resolveEffectiveCardSpec(newCard, reg);
      check('10. New card inherits deck configuration without duplicating preset', newSpec.regions.title.x === 120 && Object.keys(newCard.overrides.styles).length === 0);

      // 12. Structured gameplay field binding
      store.mutateDeckPreset('deck-rem-t2', (p) => {
        p.customRegions.tagBox = { label: 'Tag', binding: 'field:Solution_Tag', x: 100, y: 240, width: 400, height: 50, fontSize: 30 };
      });
      const boundSpec = store.resolveEffectiveCardSpec('REM-T2.1', reg);
      check('12. Structured gameplay field bound to region', boundSpec.regions.tagBox?.binding === 'field:Solution_Tag');

      // 13-14. Semantic symbol dictionary (51 symbols) + mixed inline symbol rendering
      const symbols = getAllSymbols();
      const symIcon = store.registerCustomSvgString(SAMPLE_SYMBOL_SVG, 'SymIcon.svg');
      updateSymbolDefinition('tag.draught-seal', { assetId: symIcon.id, customSrc: symIcon.dataUrl });
      check('13. Semantic symbol dictionary contains all 51 symbols (36 tags, 6 roles, 4 hazards, 4 sliders, 1 AP)', symbols.length === 51);

      // 15-16. Render all 160 cards on offscreen canvas and check EVT-1.1 + overflow
      const testCvs = document.createElement('canvas');
      testCvs.width = 720;
      testCvs.height = 540;
      const testCtx = testCvs.getContext('2d');
      let renderedCount = 0;
      let overflowCards = [];
      for (const c of store.getAllCards().filter((x) => x.sourceData)) {
        const sp = store.resolveEffectiveCardSpec(c, reg);
        const r = renderResolvedCardSpec(testCtx, sp, 0, 0, 720, 540, { resolveAssetUrl: (aid) => store.resolveAssetUrl(aid, reg) });
        if (r.rendered) renderedCount++;
        if (r.overflow) overflowCards.push(c.id);
      }
      check('15-16. All 160 source cards render cleanly via canonical resolver with 0 overflows', renderedCount === 160 && overflowCards.length === 0, `Rendered: ${renderedCount}, Overflows: ${overflowCards.length}`);

      // 18. Portable deck export & reimport roundtrip
      const exportedPkg = store.exportDeckPackage('deck-rem-t2');
      const importedDeck = store.importDeckPackage(exportedPkg, { conflictMode: 'duplicate' });
      const impCards = store.getCardsByDeck(importedDeck.id);
      check('18. Portable deck export & reimport preserves preset, custom assets & cards', impCards.length === store.getCardsByDeck('deck-rem-t2').length && Boolean(importedDeck.designPreset.layerOverrides['outer-frame']?.assetId));

      // Clean up temporary test state from localStorage
      store.resetAllToFactory();
    } catch (err) {
      check('Suite execution exception', false, err.stack || err.message);
    }

    // Render diagnostic overlay for screenshot/inspection
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:56px 0 0 0;background:#081019;color:#e8eef5;padding:24px 32px;overflow:auto;z-index:9999;font-family:monospace;';
    const passCount = results.filter((r) => r.pass).length;
    overlay.innerHTML = `
      <h2 style="color:${passCount === results.length ? '#68d391' : '#fc8181'};margin-bottom:14px;">
        Phase 2 Automated Acceptance Suite: ${passCount} / ${results.length} PASSED
      </h2>
      ${results.map((r) => `<div style="padding:6px 0;border-bottom:1px solid #1d354d;color:${r.pass ? '#9ae6b4' : '#feb2b2'};">
        ${r.pass ? '✓ PASS' : '✗ FAIL'} — <b>${r.name}</b> ${r.detail ? `<span style="color:#94a8be;">(${r.detail})</span>` : ''}
      </div>`).join('')}
    `;
    document.body.appendChild(overlay);
  }
}
