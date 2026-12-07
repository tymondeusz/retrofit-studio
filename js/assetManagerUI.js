import {
  assetRegistry,
  EXEMPLAR_PORTABLE_ASSET_PACK,
  RELEASE_PROFILES,
  ORIGIN_CATEGORIES,
  summarizeLicenceStatus,
  evaluateReleaseProfileAdvisories,
} from './assetRegistry.js';
import { themeRegistry } from './themeRegistry.js';
import { computeSha256Hex, sanitizeSvgMarkup, dataUrlToBytes } from './platformStorage.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function downloadJson(obj, filename) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}

const CATEGORY_LABELS = {
  furniture: 'Furniture & Seating',
  kitchen_bath: 'Kitchen & Bath',
  hvac: 'HVAC & Heating',
  appliances: 'Appliances',
  architecture: 'Architecture & Stairs',
  surfaces: 'Surface Materials',
  exterior: 'Vegetation & Exterior',
  'gameplay-symbol': 'Gameplay Symbols',
  'card-frame': 'Card Frames & Layers',
  'card-ornament': 'Card Ornaments & Medallions',
  'card-illustration': 'Card Illustrations',
  tokens: 'Tokens (Prepared)',
  'board-components': 'Board Components (Prepared)',
};

const SAMPLE_SOLAR_INVERTER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="84" height="64" viewBox="0 0 84 64">
  <rect x="4" y="6" width="76" height="52" rx="6" fill="#18344a" stroke="#d4af37" stroke-width="3"/>
  <rect x="12" y="14" width="34" height="22" rx="3" fill="#0b1d2c" stroke="#63b3ed" stroke-width="1.8"/>
  <path d="M18 28l7-8 6 5 8-9" fill="none" stroke="#68d391" stroke-width="2.2" stroke-linecap="round"/>
  <circle cx="62" cy="22" r="7" fill="#234e52" stroke="#68d391" stroke-width="2"/>
  <rect x="12" y="42" width="60" height="8" rx="2" fill="#26425c"/>
</svg>`;

export function initAssetManagerUI({ mapApi, cardApi, onRegistryChanged }) {
  const rootEl = document.getElementById('tab-asset-manager');
  if (!rootEl) return null;

  let activeSubView = 'packs'; // 'packs' | 'browser' | 'register' | 'abom'
  let showNewPackDrawer = false;
  let pendingDeleteProtection = null; // { pack, references }
  let bannerMessage = null; // { text, tone: 'ok' | 'warn' | 'err' }

  // Browser filter state (all 9 required filters from Section 9)
  const filters = {
    search: '',
    category: 'all',
    packId: 'all',
    drawingStyle: 'all',
    semanticId: 'all',
    format: 'all',
    licence: 'all',
    commercialUse: 'all',
    verificationStatus: 'all',
    projectUsage: 'all',
  };

  let selectedRepId = 'rep.deco.sofa';

  // Custom registration staging state
  let stagedUpload = {
    fileName: 'solar-hybrid-inverter.svg',
    mimeType: 'image/svg+xml',
    rawContent: SAMPLE_SOLAR_INVERTER_SVG,
    previewUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(SAMPLE_SOLAR_INVERTER_SVG)}`,
    sha256: computeSha256Hex(SAMPLE_SOLAR_INVERTER_SVG),
    intrinsic: { width: 84, height: 64 },
    error: null,
  };

  function getProjectContext() {
    const maps = mapApi?.getStore?.()?.getAllMaps?.({ includeArchived: true }) || [];
    const decks = cardApi?.store?.getDecks?.({ includeArchived: true }) || [];
    const cards = cardApi?.store?.getAllCards?.() || [];
    const themes = themeRegistry.getThemesByFamily();
    return {
      maps,
      decks,
      cards,
      themes,
      activeMapTheme: themeRegistry.getEffectiveMapTheme(mapApi?.getActiveMap?.()),
      activeCardTheme: themeRegistry.getEffectiveCardTheme(),
    };
  }

  function setBanner(text, tone = 'ok') {
    bannerMessage = text ? { text, tone } : null;
  }

  function notifyAllEditors() {
    mapApi?.refreshUI?.();
    cardApi?.refreshUI?.();
    onRegistryChanged?.();
  }

  // Render outer shell once
  rootEl.innerHTML = `
    <div class="am-shell studio-subview">
      <div class="canvas-toolbar am-top-toolbar">
        <div class="btn-row" style="align-items:center;">
          <div class="am-subnav" role="tablist">
            <button type="button" class="btn btn-sm am-subtab-btn active" data-amview="packs">Installed Packs</button>
            <button type="button" class="btn btn-sm am-subtab-btn" data-amview="browser">Universal Asset Browser</button>
            <button type="button" class="btn btn-sm am-subtab-btn" data-amview="register">Register Custom Artwork</button>
            <button type="button" class="btn btn-sm am-subtab-btn" data-amview="abom">Licensing, Release Profiles &amp; ABOM</button>
          </div>
          <span id="am-summary-badge" class="coord-badge">0 Packs · 0 Assets</span>
        </div>
        <div class="btn-row" style="align-items:center;">
          <button type="button" id="btn-am-install-exemplar" class="btn btn-secondary btn-sm" title="Install the bundled Victorian Conservatory & Retrofits portable pack">
            + Exemplar Conservatory Pack
          </button>
          <label class="btn btn-secondary btn-sm file-btn">
            Import .assetpack.json
            <input type="file" id="input-am-import-pack" accept=".json,.assetpack.json" hidden />
          </label>
          <button type="button" id="btn-am-new-pack" class="btn btn-gold btn-sm">+ Create Custom Pack</button>
        </div>
      </div>

      <div id="am-banner-slot"></div>
      <div id="am-modal-slot"></div>
      <div id="am-view-container" class="am-view-container"></div>
    </div>
  `;

  const summaryBadgeEl = rootEl.querySelector('#am-summary-badge');
  const bannerSlotEl = rootEl.querySelector('#am-banner-slot');
  const modalSlotEl = rootEl.querySelector('#am-modal-slot');
  const viewContainerEl = rootEl.querySelector('#am-view-container');

  function syncTopToolbar() {
    const packs = assetRegistry.getAllPacks();
    const sems = assetRegistry.getAllSemanticAssets();
    const reps = assetRegistry.getAllRepresentations();
    if (summaryBadgeEl) {
      summaryBadgeEl.textContent = `${packs.length} Packs · ${sems.length} Semantic Definitions · ${reps.length} Representations`;
    }
    rootEl.querySelectorAll('.am-subtab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.amview === activeSubView);
    });

    if (bannerMessage) {
      const cls = bannerMessage.tone === 'err' ? 'am-banner-err' : bannerMessage.tone === 'warn' ? 'am-banner-warn' : 'am-banner-ok';
      bannerSlotEl.innerHTML = `
        <div class="am-banner ${cls}">
          <span>${escapeHtml(bannerMessage.text)}</span>
          <button type="button" id="btn-am-dismiss-banner" class="btn btn-secondary btn-sm">Dismiss</button>
        </div>
      `;
      bannerSlotEl.querySelector('#btn-am-dismiss-banner')?.addEventListener('click', () => {
        bannerMessage = null;
        syncTopToolbar();
      });
    } else {
      bannerSlotEl.innerHTML = '';
    }
  }

  function renderModals() {
    if (pendingDeleteProtection) {
      const { pack, references } = pendingDeleteProtection;
      modalSlotEl.innerHTML = `
        <div class="am-protection-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:8px;">
            <strong style="color:#fbd38d;">⚠ Dependency Protection: "${escapeHtml(pack.name)}" is actively referenced (${references.length} usage${references.length === 1 ? '' : 's'})</strong>
            <button type="button" id="btn-prot-retain" class="btn btn-gold btn-sm">Retain Pack (Safe Cancel)</button>
          </div>
          <p class="hint" style="margin-bottom:8px;">
            Deleting an in-use asset pack without migrating references would leave missing graphics. Review active usages below:
          </p>
          <ul class="am-ref-list">
            ${references.slice(0, 8).map((r) => `<li><b>${escapeHtml(r.kind.toUpperCase())}:</b> ${escapeHtml(r.docName)} — <span>${escapeHtml(r.detail)}</span></li>`).join('')}
          </ul>
          <div class="btn-row" style="margin-top:10px;">
            <button type="button" id="btn-prot-fallback-remove" class="btn btn-secondary btn-sm">Clear Element Overrides to Built-in Fallback &amp; Remove Pack</button>
          </div>
        </div>
      `;
      modalSlotEl.querySelector('#btn-prot-retain')?.addEventListener('click', () => {
        pendingDeleteProtection = null;
        renderModals();
      });
      modalSlotEl.querySelector('#btn-prot-fallback-remove')?.addEventListener('click', () => {
        const ctx = getProjectContext();
        const packRepIds = new Set(
          assetRegistry.getAllRepresentations().filter((r) => r.packId === pack.id).map((r) => r.id)
        );
        ctx.maps.forEach((m) => {
          let touched = false;
          (m.sceneObjects || []).forEach((o) => {
            if (o.representationId && packRepIds.has(o.representationId)) {
              o.representationId = null;
              touched = true;
            }
          });
          if (touched) mapApi?.getStore?.()?.saveWorkingMap?.(m, 'Cleared removed pack overrides');
        });
        assetRegistry.removeCustomPack(pack.id, ctx, { force: true });
        pendingDeleteProtection = null;
        setBanner(`Removed pack "${pack.name}" and reverted element overrides to built-in fallbacks.`, 'warn');
        notifyAllEditors();
        renderActiveSubView();
      });
      return;
    }

    if (showNewPackDrawer) {
      modalSlotEl.innerHTML = `
        <div class="am-drawer-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong style="color:var(--gold-light);">Create New Custom Asset Pack</strong>
            <button type="button" id="btn-cancel-new-pack" class="btn btn-secondary btn-sm">Close</button>
          </div>
          <div class="am-form-grid-4">
            <label class="field"><span>Pack Name</span><input type="text" id="np-name" value="Custom Retrofit Expansion Pack" /></label>
            <label class="field"><span>Namespaced ID (optional)</span><input type="text" id="np-id" placeholder="user.custom-expansion" /></label>
            <label class="field"><span>Author / Studio</span><input type="text" id="np-author" value="Studio Designer" /></label>
            <label class="field"><span>Version</span><input type="text" id="np-version" value="1.0.0" /></label>
          </div>
          <div class="am-form-grid-2" style="margin-top:6px;">
            <label class="field"><span>Description</span><input type="text" id="np-desc" value="User-curated tabletop graphics and architectural symbols." /></label>
            <label class="field"><span>Licence Summary</span><input type="text" id="np-lic" value="Studio internal / custom terms (see per-asset licences)" /></label>
          </div>
          <div class="btn-row" style="margin-top:8px;">
            <button type="button" id="btn-confirm-new-pack" class="btn btn-gold btn-sm">Create Asset Pack</button>
          </div>
        </div>
      `;
      modalSlotEl.querySelector('#btn-cancel-new-pack')?.addEventListener('click', () => {
        showNewPackDrawer = false;
        renderModals();
      });
      modalSlotEl.querySelector('#btn-confirm-new-pack')?.addEventListener('click', () => {
        try {
          const created = assetRegistry.createCustomPack({
            id: modalSlotEl.querySelector('#np-id').value.trim() || undefined,
            name: modalSlotEl.querySelector('#np-name').value.trim() || 'Custom Asset Pack',
            author: modalSlotEl.querySelector('#np-author').value.trim() || 'Studio User',
            version: modalSlotEl.querySelector('#np-version').value.trim() || '1.0.0',
            description: modalSlotEl.querySelector('#np-desc').value.trim(),
            licenceSummary: modalSlotEl.querySelector('#np-lic').value.trim(),
            categories: ['furniture', 'architecture', 'card-illustration'],
          });
          showNewPackDrawer = false;
          setBanner(`Created custom asset pack "${created.name}" (${created.id}).`, 'ok');
          renderActiveSubView();
        } catch (err) {
          setBanner(err.message, 'err');
          syncTopToolbar();
        }
      });
      return;
    }

    modalSlotEl.innerHTML = '';
  }

  // ==================== SUBVIEW 1: INSTALLED ASSET PACKS GALLERY ====================
  function renderPacksView() {
    const packs = assetRegistry.getAllPacks();
    const allReps = assetRegistry.getAllRepresentations({ includeDisabledPacks: true });
    const ctx = getProjectContext();

    const cardsHtml = packs.map((pack) => {
      const packReps = allReps.filter((r) => r.packId === pack.id);
      const sampleReps = packReps.slice(0, 4);
      const refs = assetRegistry.findPackProjectReferences(pack.id, ctx);
      const sourceLabel = pack.isBuiltin ? 'Built-in Factory' : (pack.source === 'imported-pack' ? 'Imported Pack' : 'User Created');
      const statusTone = pack.enabled ? 'ok' : 'pending';

      const thumbsHtml = sampleReps.length > 0
        ? sampleReps.map((r) => {
            const url = assetRegistry.getRepresentationUrl(r);
            return `<div class="am-pack-mini-thumb" title="${escapeHtml(r.label)}">${url ? `<img src="${escapeHtml(url)}" alt="${escapeHtml(r.label)}" />` : ''}</div>`;
          }).join('')
        : `<div class="am-pack-empty-thumb">Empty Custom Pack — Register artwork to populate</div>`;

      return `
        <article class="deck-tile am-pack-tile ${pack.enabled ? '' : 'archived'}" data-pack-id="${escapeHtml(pack.id)}">
          <div class="am-pack-preview-strip">
            ${thumbsHtml}
          </div>
          <div class="map-tile-title-row">
            <div>
              <div class="map-tile-title-text" style="min-height:auto;">${escapeHtml(pack.name)}</div>
              <div class="hint" style="font-family:monospace;font-size:0.68rem;">${escapeHtml(pack.id)} · v${escapeHtml(pack.version || '1.0.0')}</div>
            </div>
            <span class="art-status-pill ${statusTone}">${pack.enabled ? 'Enabled' : 'Disabled'}</span>
          </div>
          <p class="am-pack-desc">${escapeHtml(pack.description || 'No description provided.')}</p>
          <div class="deck-stats-row">
            <span><b>${pack.representationCount}</b> representations</span>
            <span>${escapeHtml(sourceLabel)}</span>
            <span>${refs.length > 0 ? `<b>${refs.length}</b> project refs` : '0 active refs'}</span>
          </div>
          <div class="am-pack-meta-box">
            <div><b>Categories:</b> ${escapeHtml((pack.categories || []).join(', ') || 'general')}</div>
            <div><b>Dependencies:</b> ${escapeHtml((pack.dependencies || []).join(', ') || 'None (standalone)')}</div>
            <div><b>Licence:</b> ${escapeHtml(pack.licenceSummary || 'Unverified / Mixed')}</div>
          </div>
          <div class="btn-row" style="margin-top:auto;padding-top:6px;">
            <button type="button" class="btn btn-gold btn-sm act-pack-browse">Browse (${pack.representationCount})</button>
            <button type="button" class="btn btn-secondary btn-sm act-pack-toggle">${pack.enabled ? 'Disable' : 'Enable'}</button>
            <button type="button" class="btn btn-secondary btn-sm act-pack-export">Export</button>
            <button type="button" class="btn btn-secondary btn-sm act-pack-dup">Duplicate</button>
            ${!pack.isBuiltin ? `<button type="button" class="btn btn-secondary btn-sm act-pack-remove" style="color:#feb2b2;">Remove</button>` : ''}
          </div>
        </article>
      `;
    }).join('');

    viewContainerEl.innerHTML = `
      <div class="deck-manager-scroll">
        <div class="deck-group-section">
          <h3>
            <span>Installed Creative Asset Packs (${packs.length})</span>
            <span class="coord-badge">Portable Format: retrofit-assetpack/v1 · IndexedDB Binary Store</span>
          </h3>
          <div class="am-packs-grid">
            ${cardsHtml}
          </div>
        </div>
      </div>
    `;

    viewContainerEl.querySelectorAll('.am-pack-tile').forEach((tile) => {
      const packId = tile.dataset.packId;
      const pack = packs.find((p) => p.id === packId);
      if (!pack) return;

      tile.querySelector('.act-pack-browse')?.addEventListener('click', () => {
        filters.packId = packId;
        activeSubView = 'browser';
        renderActiveSubView();
      });

      tile.querySelector('.act-pack-toggle')?.addEventListener('click', () => {
        assetRegistry.setPackEnabled(packId, !pack.enabled);
        setBanner(`${!pack.enabled ? 'Enabled' : 'Disabled'} asset pack "${pack.name}".`, 'ok');
        notifyAllEditors();
        renderActiveSubView();
      });

      tile.querySelector('.act-pack-export')?.addEventListener('click', () => {
        const bundle = assetRegistry.exportPortableAssetPack(packId);
        const slug = packId.replace(/[^a-z0-9._-]+/gi, '-').toLowerCase();
        downloadJson(bundle, `${slug}.assetpack.json`);
        setBanner(`Exported portable asset pack "${slug}.assetpack.json" (${bundle.representations.length} representations).`, 'ok');
        syncTopToolbar();
      });

      tile.querySelector('.act-pack-dup')?.addEventListener('click', () => {
        const dup = assetRegistry.duplicatePack(packId, `${pack.name} (Custom Copy)`);
        setBanner(`Duplicated pack as "${dup.name}" (${dup.id}).`, 'ok');
        renderActiveSubView();
      });

      tile.querySelector('.act-pack-remove')?.addEventListener('click', () => {
        const res = assetRegistry.removeCustomPack(packId, getProjectContext());
        if (res.protected) {
          pendingDeleteProtection = { pack, references: res.references };
          renderModals();
          return;
        }
        if (!res.ok) {
          setBanner(res.reason || 'Could not remove pack.', 'err');
          syncTopToolbar();
          return;
        }
        setBanner(`Removed unused custom pack "${pack.name}".`, 'ok');
        notifyAllEditors();
        renderActiveSubView();
      });
    });
  }

  // ==================== SUBVIEW 2: UNIVERSAL GRAPHICAL ASSET BROWSER & MULTI-REP INSPECTOR ====================
  function computeUsedRepIds() {
    const abom = assetRegistry.generateProjectAbom(getProjectContext());
    return new Set(abom.entries.map((e) => e.repId));
  }

  function renderBrowserView() {
    const allPacks = assetRegistry.getAllPacks();
    const allSems = assetRegistry.getAllSemanticAssets();
    const allReps = assetRegistry.getAllRepresentations({ includeDisabledPacks: true });
    const usedRepIds = computeUsedRepIds();

    const distinctStyles = Array.from(new Set(allReps.map((r) => r.drawingStyle).filter(Boolean))).sort();
    const distinctLicences = Array.from(new Set(allReps.map((r) => r.licence?.spdxId || 'UNVERIFIED'))).sort();

    const matchingReps = allReps.filter((rep) => {
      const sem = assetRegistry.getSemanticAsset(rep.semanticId);
      if (filters.category !== 'all' && sem?.category !== filters.category) return false;
      if (filters.packId !== 'all' && rep.packId !== filters.packId) return false;
      if (filters.drawingStyle !== 'all' && rep.drawingStyle !== filters.drawingStyle) return false;
      if (filters.semanticId !== 'all' && rep.semanticId !== filters.semanticId) return false;
      if (filters.format !== 'all' && (rep.format || 'svg').toLowerCase() !== filters.format) return false;
      const spdx = rep.licence?.spdxId || 'UNVERIFIED';
      if (filters.licence !== 'all' && spdx !== filters.licence) return false;
      const comm = rep.licence?.commercialUse || 'unknown';
      if (filters.commercialUse !== 'all' && comm !== filters.commercialUse) return false;
      const ver = rep.provenance?.verificationStatus || 'unverified';
      if (filters.verificationStatus !== 'all' && ver !== filters.verificationStatus) return false;
      const isUsed = usedRepIds.has(rep.id);
      if (filters.projectUsage === 'in-use' && !isUsed) return false;
      if (filters.projectUsage === 'library-only' && isUsed) return false;

      if (filters.search.trim()) {
        const q = filters.search.trim().toLowerCase();
        const hay = [
          rep.id,
          rep.label,
          rep.semanticId,
          rep.drawingStyle,
          sem?.name || '',
          ...(sem?.keywords || []),
          rep.provenance?.creator || '',
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!selectedRepId || !assetRegistry.getRepresentationById(selectedRepId)) {
      selectedRepId = matchingReps[0]?.id || allReps[0]?.id || null;
    }

    const activeRep = selectedRepId ? assetRegistry.getRepresentationById(selectedRepId) : null;
    const activeSem = activeRep ? assetRegistry.getSemanticAsset(activeRep.semanticId) : null;
    const siblingReps = activeSem
      ? assetRegistry.getRepresentationsForSemantic(activeSem.id, { includeDisabledPacks: true })
      : [];

    viewContainerEl.innerHTML = `
      <div class="am-browser-layout">
        <div class="am-browser-main">
          <div class="am-filter-bar">
            <input type="text" id="amb-search" placeholder="Search name, semantic ID, keyword, creator..." value="${escapeHtml(filters.search)}" style="min-width:210px;flex:1.4;" />
            <select id="amb-cat" title="Filter by Category">
              <option value="all">All Categories</option>
              ${Object.entries(CATEGORY_LABELS).map(([k, lbl]) => `<option value="${k}" ${filters.category === k ? 'selected' : ''}>${escapeHtml(lbl)}</option>`).join('')}
            </select>
            <select id="amb-pack" title="Filter by Asset Pack">
              <option value="all">All Packs (${allPacks.length})</option>
              ${allPacks.map((p) => `<option value="${escapeHtml(p.id)}" ${filters.packId === p.id ? 'selected' : ''}>${escapeHtml(p.name)}</option>`).join('')}
            </select>
            <select id="amb-style" title="Filter by Drawing Style">
              <option value="all">All Drawing Styles</option>
              ${distinctStyles.map((st) => `<option value="${escapeHtml(st)}" ${filters.drawingStyle === st ? 'selected' : ''}>Style: ${escapeHtml(st)}</option>`).join('')}
            </select>
            <select id="amb-sem" title="Filter by Semantic Identity">
              <option value="all">All Semantic Objects (${allSems.length})</option>
              ${allSems.slice(0, 140).map((s) => `<option value="${escapeHtml(s.id)}" ${filters.semanticId === s.id ? 'selected' : ''}>${escapeHtml(s.name)} (${escapeHtml(s.id)})</option>`).join('')}
            </select>
            <select id="amb-fmt" title="Filter by File Format">
              <option value="all">All Formats</option>
              ${['svg', 'png', 'jpeg', 'webp'].map((f) => `<option value="${f}" ${filters.format === f ? 'selected' : ''}>${f.toUpperCase()}</option>`).join('')}
            </select>
            <select id="amb-lic" title="Filter by Licence SPDX">
              <option value="all">All Licences</option>
              ${distinctLicences.map((l) => `<option value="${escapeHtml(l)}" ${filters.licence === l ? 'selected' : ''}>${escapeHtml(l)}</option>`).join('')}
            </select>
            <select id="amb-comm" title="Filter by Commercial Permission">
              <option value="all">Commercial: Any</option>
              <option value="allowed" ${filters.commercialUse === 'allowed' ? 'selected' : ''}>Commercial: Allowed</option>
              <option value="prohibited" ${filters.commercialUse === 'prohibited' ? 'selected' : ''}>Commercial: Prohibited</option>
              <option value="conditional" ${filters.commercialUse === 'conditional' ? 'selected' : ''}>Commercial: Conditional</option>
              <option value="unknown" ${filters.commercialUse === 'unknown' ? 'selected' : ''}>Commercial: Unknown</option>
            </select>
            <select id="amb-ver" title="Filter by Verification Status">
              <option value="all">Verification: All</option>
              <option value="verified" ${filters.verificationStatus === 'verified' ? 'selected' : ''}>Verified</option>
              <option value="provisional" ${filters.verificationStatus === 'provisional' ? 'selected' : ''}>Provisional</option>
              <option value="unverified" ${filters.verificationStatus === 'unverified' ? 'selected' : ''}>Unverified</option>
            </select>
            <select id="amb-usage" title="Filter by Project Usage">
              <option value="all" ${filters.projectUsage === 'all' ? 'selected' : ''}>Usage: All Library</option>
              <option value="in-use" ${filters.projectUsage === 'in-use' ? 'selected' : ''}>In Project Use (${usedRepIds.size})</option>
              <option value="library-only" ${filters.projectUsage === 'library-only' ? 'selected' : ''}>Library Only (Unused)</option>
            </select>
            <button type="button" id="btn-amb-reset" class="btn btn-secondary btn-sm">Reset</button>
            <span class="coord-badge">${matchingReps.length} shown</span>
          </div>

          <div class="am-thumb-grid">
            ${matchingReps.slice(0, 180).map((rep) => {
              const url = assetRegistry.getRepresentationUrl(rep);
              const licSum = summarizeLicenceStatus(rep);
              const isSelected = rep.id === selectedRepId;
              const isUsed = usedRepIds.has(rep.id);
              const toneCls = licSum.tone === 'ok' ? 'ok' : (licSum.tone === 'warning' ? 'warn' : 'pending');
              return `
                <button type="button" class="am-asset-card ${isSelected ? 'active' : ''}" data-rep-id="${escapeHtml(rep.id)}">
                  <div class="am-asset-stage">
                    ${url ? `<img src="${escapeHtml(url)}" alt="${escapeHtml(rep.label)}" />` : `<span class="hint">Missing</span>`}
                    <span class="am-fmt-tag">${escapeHtml((rep.format || 'svg').toUpperCase())}${isUsed ? ' · IN USE' : ''}</span>
                  </div>
                  <div class="am-asset-title">${escapeHtml(rep.label)}</div>
                  <div class="am-asset-sem">${escapeHtml(rep.semanticId)}</div>
                  <div class="am-asset-footer">
                    <span class="am-style-pill">${escapeHtml(rep.drawingStyle)}</span>
                    <span class="art-status-pill ${toneCls}">${escapeHtml(licSum.badge)}</span>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <aside class="am-inspector-pane">
          ${activeRep && activeSem ? buildInspectorHtml(activeSem, activeRep, siblingReps, usedRepIds) : '<p class="hint">Select any asset representation to inspect all semantic variants, physical dimensions, provenance, and licensing.</p>'}
        </aside>
      </div>
    `;

    // Wire filter controls
    const bindFilter = (sel, key) => {
      const el = viewContainerEl.querySelector(sel);
      if (!el) return;
      el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', () => {
        filters[key] = el.value;
        renderBrowserView();
        if (key === 'search') {
          const nextInput = viewContainerEl.querySelector('#amb-search');
          nextInput?.focus();
          if (nextInput) nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
        }
      });
    };
    bindFilter('#amb-search', 'search');
    bindFilter('#amb-cat', 'category');
    bindFilter('#amb-pack', 'packId');
    bindFilter('#amb-style', 'drawingStyle');
    bindFilter('#amb-sem', 'semanticId');
    bindFilter('#amb-fmt', 'format');
    bindFilter('#amb-lic', 'licence');
    bindFilter('#amb-comm', 'commercialUse');
    bindFilter('#amb-ver', 'verificationStatus');
    bindFilter('#amb-usage', 'projectUsage');

    viewContainerEl.querySelector('#btn-amb-reset')?.addEventListener('click', () => {
      Object.keys(filters).forEach((k) => { filters[k] = k === 'search' ? '' : 'all'; });
      renderBrowserView();
    });

    viewContainerEl.querySelectorAll('.am-asset-card').forEach((cardBtn) => {
      cardBtn.addEventListener('click', () => {
        selectedRepId = cardBtn.dataset.repId;
        renderBrowserView();
      });
    });

    wireInspectorEvents(activeSem, activeRep);
  }

  function buildInspectorHtml(sem, rep, siblingReps, usedRepIds) {
    const projDefaultRepId = assetRegistry.projectDefaults.get(sem.id) || null;
    const licSum = summarizeLicenceStatus(rep);
    const advisories = evaluateReleaseProfileAdvisories(rep, assetRegistry.releaseProfiles);
    const prov = rep.provenance || {};
    const lic = rep.licence || {};
    const dims = sem.defaultDimensions || { w: 1, h: 1 };

    return `
      <div class="am-insp-section">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
          <div>
            <div class="am-insp-kicker">SEMANTIC OBJECT DEFINITION</div>
            <h3 style="color:var(--gold-light);font-size:0.96rem;">${escapeHtml(sem.name)}</h3>
            <div style="font-family:monospace;font-size:0.73rem;color:var(--text-muted);">${escapeHtml(sem.id)}</div>
          </div>
          <span class="coord-badge">${dims.w} × ${dims.h} tiles</span>
        </div>
        <p class="hint" style="margin:6px 0;">
          ${escapeHtml(sem.description || '')} · Anchor: <b>${escapeHtml(sem.anchor?.alignEdge || 'center')}</b> · Attachment: <b>${escapeHtml(sem.attachment || 'free')}</b>.
          Switching representations preserves physical dimensions, rotation, and gameplay properties.
        </p>

        <div class="am-insp-kicker" style="margin-top:8px;">ALL GRAPHICAL REPRESENTATIONS (${siblingReps.length})</div>
        <div class="am-sibling-strip">
          ${siblingReps.map((sib) => {
            const sUrl = assetRegistry.getRepresentationUrl(sib);
            const isCur = sib.id === rep.id;
            const isDef = projDefaultRepId === sib.id || (!projDefaultRepId && sem.defaultRepresentationId === sib.id);
            const pack = assetRegistry.packs.get(sib.packId);
            return `
              <div class="am-sibling-card ${isCur ? 'active' : ''}" data-sib-id="${escapeHtml(sib.id)}">
                <div class="am-sibling-thumb">
                  ${sUrl ? `<img src="${escapeHtml(sUrl)}" alt="${escapeHtml(sib.label)}" />` : ''}
                </div>
                <div class="am-sibling-label">${escapeHtml(sib.label)}</div>
                <div class="am-sibling-sub">${escapeHtml(sib.drawingStyle)} · ${escapeHtml(pack?.name || sib.packId)}${pack && !pack.enabled ? ' (Disabled)' : ''}</div>
                <div class="btn-row" style="margin-top:4px;">
                  ${isDef
                    ? `<span class="art-status-pill ok">★ Default</span>`
                    : `<button type="button" class="btn btn-secondary btn-sm act-set-proj-default" data-rep-id="${escapeHtml(sib.id)}">Set Default</button>`}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="am-insp-section">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
          <div>
            <div class="am-insp-kicker">SELECTED REPRESENTATION PROVENANCE &amp; LICENCE</div>
            <strong style="font-size:0.86rem;color:var(--cream);">${escapeHtml(rep.label)}</strong>
          </div>
          <span class="art-status-pill ${licSum.tone === 'ok' ? 'ok' : (licSum.tone === 'warning' ? 'warn' : 'pending')}">${escapeHtml(licSum.badge)}</span>
        </div>
        <div class="am-hash-box">
          <div><b>Rep ID:</b> ${escapeHtml(rep.id)} (${usedRepIds.has(rep.id) ? 'Active in Project' : 'Library Only'})</div>
          <div><b>Pack:</b> ${escapeHtml(rep.packId)} · <b>Intrinsic:</b> ${rep.intrinsicDimensions?.width || '?'}×${rep.intrinsicDimensions?.height || '?'}px</div>
          <div><b>SHA-256:</b> <code>${escapeHtml((rep.sha256 || '').slice(0, 28))}…</code></div>
        </div>

        ${advisories.length > 0 ? `
          <div class="am-advisory-box">
            <b>Release Profile Advisory (${escapeHtml(assetRegistry.releaseProfiles.join(', '))}):</b>
            <ul>${advisories.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul>
          </div>
        ` : ''}

        <div class="am-form-grid-2" style="margin-top:8px;">
          <label class="field"><span>Original Creator</span><input type="text" id="insp-creator" value="${escapeHtml(prov.creator || '')}" /></label>
          <label class="field">
            <span>Origin Category</span>
            <select id="insp-origin">
              ${ORIGIN_CATEGORIES.map((o) => `<option value="${o.id}" ${prov.originCategory === o.id ? 'selected' : ''}>${escapeHtml(o.label)}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span>Verification Status</span>
            <select id="insp-ver">
              <option value="unverified" ${prov.verificationStatus === 'unverified' ? 'selected' : ''}>Unverified</option>
              <option value="provisional" ${prov.verificationStatus === 'provisional' ? 'selected' : ''}>Provisional</option>
              <option value="verified" ${prov.verificationStatus === 'verified' ? 'selected' : ''}>Verified Permissions Recorded</option>
            </select>
          </label>
          <label class="field"><span>SPDX / Licence ID</span><input type="text" id="insp-spdx" value="${escapeHtml(lic.spdxId || 'UNVERIFIED')}" /></label>
          <label class="field">
            <span>Commercial Use</span>
            <select id="insp-comm">
              ${['unknown', 'allowed', 'conditional', 'prohibited'].map((v) => `<option value="${v}" ${lic.commercialUse === v ? 'selected' : ''}>${v}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span>Component Redistribution</span>
            <select id="insp-comp-redist">
              ${['unknown', 'allowed', 'conditional', 'prohibited'].map((v) => `<option value="${v}" ${lic.componentRedistribution === v ? 'selected' : ''}>${v}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span>Raw File Redistribution</span>
            <select id="insp-raw-redist">
              ${['unknown', 'allowed', 'conditional', 'prohibited'].map((v) => `<option value="${v}" ${lic.rawRedistribution === v ? 'selected' : ''}>${v}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span>Attribution</span>
            <select id="insp-attr-req">
              ${['unknown', 'required', 'not-required'].map((v) => `<option value="${v}" ${lic.attributionRequired === v ? 'selected' : ''}>${v}</option>`).join('')}
            </select>
          </label>
        </div>
        <label class="field" style="margin-top:6px;">
          <span>Attribution Text / Custom Licence Conditions</span>
          <input type="text" id="insp-attr-text" value="${escapeHtml(lic.attributionText || lic.customConditions || '')}" placeholder="Credit line or conditional restriction notes..." />
        </label>
        <div class="btn-row" style="margin-top:8px;">
          <button type="button" id="btn-insp-save-meta" class="btn btn-gold btn-sm">Save Provenance &amp; Licence</button>
          <button type="button" id="btn-insp-add-variant" class="btn btn-secondary btn-sm">+ Add Variant for ${escapeHtml(sem.name)}</button>
        </div>
      </div>
    `;
  }

  function wireInspectorEvents(sem, rep) {
    if (!sem || !rep) return;
    viewContainerEl.querySelectorAll('.am-sibling-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.act-set-proj-default')) return;
        selectedRepId = card.dataset.sibId;
        renderBrowserView();
      });
    });

    viewContainerEl.querySelectorAll('.act-set-proj-default').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const rId = btn.dataset.repId;
        assetRegistry.setProjectDefaultRepresentation(sem.id, rId);
        setBanner(`Set "${rId}" as project-level default representation for ${sem.id}.`, 'ok');
        notifyAllEditors();
        renderBrowserView();
      });
    });

    viewContainerEl.querySelector('#btn-insp-save-meta')?.addEventListener('click', () => {
      const originCategory = viewContainerEl.querySelector('#insp-origin').value;
      let verificationStatus = viewContainerEl.querySelector('#insp-ver').value;
      assetRegistry.updateRepresentationMetadata(rep.id, {
        provenance: {
          ...rep.provenance,
          creator: viewContainerEl.querySelector('#insp-creator').value.trim() || 'Unknown',
          originCategory,
          verificationStatus,
        },
        licence: {
          ...rep.licence,
          spdxId: viewContainerEl.querySelector('#insp-spdx').value.trim() || 'UNVERIFIED',
          commercialUse: viewContainerEl.querySelector('#insp-comm').value,
          componentRedistribution: viewContainerEl.querySelector('#insp-comp-redist').value,
          rawRedistribution: viewContainerEl.querySelector('#insp-raw-redist').value,
          attributionRequired: viewContainerEl.querySelector('#insp-attr-req').value,
          attributionText: viewContainerEl.querySelector('#insp-attr-text').value.trim(),
        },
      });
      setBanner(`Saved provenance and granular licence permissions for "${rep.label}".`, 'ok');
      syncTopToolbar();
      renderBrowserView();
    });

    viewContainerEl.querySelector('#btn-insp-add-variant')?.addEventListener('click', () => {
      activeSubView = 'register';
      renderActiveSubView();
      const modeSel = viewContainerEl.querySelector('#reg-sem-mode');
      const semSel = viewContainerEl.querySelector('#reg-existing-sem');
      if (modeSel) modeSel.value = 'existing';
      if (semSel) semSel.value = sem.id;
    });
  }

  // ==================== SUBVIEW 3: CUSTOM ASSET REGISTRATION (SECTION 10 & 31) ====================
  function renderRegisterView() {
    const customPacks = assetRegistry.getAllPacks().filter((p) => !p.isBuiltin);
    const allSems = assetRegistry.getAllSemanticAssets();
    const dupRep = stagedUpload.sha256 ? assetRegistry.findDuplicateRepresentationByHash(stagedUpload.sha256) : null;

    viewContainerEl.innerHTML = `
      <div class="deck-manager-scroll">
        <div class="am-register-grid">
          <div class="am-reg-preview-col">
            <h3 style="color:var(--gold-light);font-size:0.95rem;margin-bottom:8px;">1. Artwork File &amp; Safe SVG Validation</h3>
            <div class="am-reg-stage">
              ${stagedUpload.previewUrl
                ? `<img src="${escapeHtml(stagedUpload.previewUrl)}" alt="Staged custom artwork preview" />`
                : `<span class="hint">Upload PNG, JPEG, WebP, or SVG</span>`}
            </div>
            <div class="btn-row" style="margin-top:10px;">
              <label class="btn btn-gold btn-sm file-btn">
                Choose Image (PNG / JPG / WebP / SVG)
                <input type="file" id="input-reg-file" accept=".svg,.png,.jpg,.jpeg,.webp,image/*" hidden />
              </label>
              <button type="button" id="btn-reg-sample-svg" class="btn btn-secondary btn-sm">Load Sample Inverter SVG</button>
            </div>
            <div class="am-hash-box" style="margin-top:10px;">
              <div><b>File:</b> ${escapeHtml(stagedUpload.fileName)} (${escapeHtml(stagedUpload.mimeType)})</div>
              <div><b>Intrinsic Size:</b> ${stagedUpload.intrinsic.width} × ${stagedUpload.intrinsic.height} px</div>
              <div><b>SHA-256:</b> <code>${escapeHtml((stagedUpload.sha256 || '').slice(0, 32))}…</code></div>
            </div>
            ${stagedUpload.error ? `<div class="am-banner am-banner-err" style="margin-top:8px;">${escapeHtml(stagedUpload.error)}</div>` : ''}
            ${dupRep ? `
              <div class="am-advisory-box" style="margin-top:8px;">
                <b>Exact SHA-256 Duplicate Detected:</b> Matches existing representation <code>${escapeHtml(dupRep.id)}</code> (${escapeHtml(dupRep.label)}).
                <label class="toggle-label" style="margin-top:6px;">
                  <input type="checkbox" id="reg-allow-dup" /> Allow registering duplicate file anyway
                </label>
              </div>
            ` : ''}
            <label class="field" style="margin-top:10px;">
              <span>Direct SVG Markup Inspector / Sanitiser Preview</span>
              <textarea id="reg-svg-source" rows="5" style="font-family:monospace;font-size:0.72rem;">${stagedUpload.mimeType === 'image/svg+xml' && typeof stagedUpload.rawContent === 'string' ? escapeHtml(stagedUpload.rawContent) : ''}</textarea>
              <button type="button" id="btn-reg-apply-svg" class="btn btn-secondary btn-sm" style="margin-top:4px;align-self:flex-start;">Validate &amp; Preview SVG Markup</button>
            </label>
          </div>

          <div class="am-reg-form-col">
            <h3 style="color:var(--gold-light);font-size:0.95rem;margin-bottom:8px;">2. Semantic Identity, Dimensions &amp; Target Pack</h3>
            <div class="am-form-grid-3">
              <label class="field">
                <span>Semantic Binding Mode</span>
                <select id="reg-sem-mode">
                  <option value="new">Create New Semantic Asset</option>
                  <option value="existing">Add Variant to Existing Semantic Asset</option>
                </select>
              </label>
              <label class="field">
                <span>Target Custom Asset Pack</span>
                <select id="reg-pack-id">
                  ${customPacks.length > 0
                    ? customPacks.map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)} (${escapeHtml(p.id)})</option>`).join('')
                    : `<option value="">(Auto-create "User Custom Assets" pack)</option>`}
                </select>
              </label>
              <label class="field">
                <span>Drawing Style Tag</span>
                <input type="text" id="reg-style" value="studio-deco" placeholder="e.g. studio-deco, architect-schematic" />
              </label>
            </div>

            <div id="reg-existing-sem-box" style="display:none;margin-top:8px;">
              <label class="field">
                <span>Existing Semantic Asset (Preserves physical dimensions &amp; placement rules)</span>
                <select id="reg-existing-sem">
                  ${allSems.map((s) => `<option value="${escapeHtml(s.id)}" ${s.id === 'furniture.sofa' ? 'selected' : ''}>${escapeHtml(s.name)} (${escapeHtml(s.id)})</option>`).join('')}
                </select>
              </label>
            </div>

            <div id="reg-new-sem-box" style="margin-top:8px;">
              <div class="am-form-grid-4">
                <label class="field"><span>Semantic Display Name</span><input type="text" id="reg-sem-name" value="Hybrid Solar PV Inverter" /></label>
                <label class="field">
                  <span>Category</span>
                  <select id="reg-sem-cat">
                    ${Object.entries(CATEGORY_LABELS).map(([k, lbl]) => `<option value="${k}" ${k === 'hvac' ? 'selected' : ''}>${escapeHtml(lbl)}</option>`).join('')}
                  </select>
                </label>
                <label class="field"><span>Default Width (tiles)</span><input type="number" id="reg-sem-w" value="0.85" min="0.25" max="6" step="0.05" /></label>
                <label class="field"><span>Default Depth (tiles)</span><input type="number" id="reg-sem-h" value="0.45" min="0.25" max="6" step="0.05" /></label>
              </div>
              <div class="am-form-grid-3" style="margin-top:6px;">
                <label class="field">
                  <span>Placement Anchor</span>
                  <select id="reg-sem-anchor">
                    <option value="back">Back Edge (Wall-Aligned Furniture/HVAC)</option>
                    <option value="center">Center Origin (Free-standing)</option>
                  </select>
                </label>
                <label class="field">
                  <span>Contextual Attachment</span>
                  <select id="reg-sem-attach">
                    <option value="wall-align">Wall-Aligning</option>
                    <option value="free">Free-Standing</option>
                  </select>
                </label>
                <label class="field"><span>Search Keywords (comma-separated)</span><input type="text" id="reg-sem-kw" value="solar, pv, inverter, battery, retrofit" /></label>
              </div>
            </div>

            <label class="field" style="margin-top:8px;">
              <span>Representation Display Label</span>
              <input type="text" id="reg-rep-label" value="Hybrid Solar PV Inverter (Art Deco Overhead)" />
            </label>

            <h3 style="color:var(--gold-light);font-size:0.95rem;margin:14px 0 8px;">3. Provenance &amp; Granular Licence Metadata</h3>
            <div class="am-form-grid-4">
              <label class="field"><span>Original Creator</span><input type="text" id="reg-creator" value="Studio User" /></label>
              <label class="field">
                <span>Origin Category</span>
                <select id="reg-origin">
                  ${ORIGIN_CATEGORIES.map((o) => `<option value="${o.id}">${escapeHtml(o.label)}</option>`).join('')}
                </select>
              </label>
              <label class="field">
                <span>Verification Status</span>
                <select id="reg-ver">
                  <option value="verified">Verified Permissions</option>
                  <option value="provisional">Provisional</option>
                  <option value="unverified">Unverified / Unknown</option>
                </select>
              </label>
              <label class="field"><span>SPDX / Licence ID</span><input type="text" id="reg-spdx" value="CC-BY-4.0" /></label>
            </div>
            <div class="am-form-grid-4" style="margin-top:6px;">
              <label class="field"><span>Commercial Use</span>
                <select id="reg-comm"><option value="allowed">allowed</option><option value="unknown">unknown</option><option value="conditional">conditional</option><option value="prohibited">prohibited</option></select>
              </label>
              <label class="field"><span>Component Redistribution</span>
                <select id="reg-comp-redist"><option value="allowed">allowed</option><option value="unknown">unknown</option><option value="conditional">conditional</option><option value="prohibited">prohibited</option></select>
              </label>
              <label class="field"><span>Raw File Redistribution</span>
                <select id="reg-raw-redist"><option value="allowed">allowed</option><option value="prohibited">prohibited</option><option value="unknown">unknown</option><option value="conditional">conditional</option></select>
              </label>
              <label class="field"><span>Attribution</span>
                <select id="reg-attr-req"><option value="required">required</option><option value="not-required">not-required</option><option value="unknown">unknown</option></select>
              </label>
            </div>
            <label class="field" style="margin-top:6px;">
              <span>Attribution Text / Source URL / Notes</span>
              <input type="text" id="reg-attr-text" placeholder="e.g. © Studio Designer — permitted in finished game boards/cards" />
            </label>

            <details class="am-gen-details" style="margin-top:10px;">
              <summary>Optional: Artwork Generation Metadata (Future BYOLLM Preparation — Never enter API keys)</summary>
              <div class="am-form-grid-3" style="margin-top:8px;">
                <label class="field"><span>Playbook Reference</span><input type="text" id="reg-gen-playbook" placeholder="playbook.overhead-deco-v1" /></label>
                <label class="field"><span>Provider / Model ID</span><input type="text" id="reg-gen-model" placeholder="e.g. manual-svg / imagen" /></label>
                <label class="field">
                  <span>Approval Status</span>
                  <select id="reg-gen-status">
                    <option value="">Not AI/Generated</option>
                    <option value="generated-draft">Generated Variant (Unapproved Draft)</option>
                    <option value="approved-production">Approved Production Representation</option>
                  </select>
                </label>
              </div>
              <label class="field" style="margin-top:6px;">
                <span>Generation Prompt Record</span>
                <input type="text" id="reg-gen-prompt" placeholder="Optional prompt record for reproducibility (no credentials)" />
              </label>
            </details>

            <div class="btn-row" style="margin-top:14px;">
              <button type="button" id="btn-reg-submit" class="btn btn-gold">Register Artwork in Universal Asset Library</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const modeSel = viewContainerEl.querySelector('#reg-sem-mode');
    const existingBox = viewContainerEl.querySelector('#reg-existing-sem-box');
    const newBox = viewContainerEl.querySelector('#reg-new-sem-box');
    modeSel?.addEventListener('change', () => {
      const isExisting = modeSel.value === 'existing';
      existingBox.style.display = isExisting ? 'block' : 'none';
      newBox.style.display = isExisting ? 'none' : 'block';
    });

    // Origin category guard: choosing AI-generated automatically defaults permissions to unknown/unverified unless verified!
    viewContainerEl.querySelector('#reg-origin')?.addEventListener('change', (e) => {
      if (e.target.value === 'ai-generated') {
        viewContainerEl.querySelector('#reg-ver').value = 'unverified';
        viewContainerEl.querySelector('#reg-comm').value = 'unknown';
        viewContainerEl.querySelector('#reg-raw-redist').value = 'unknown';
        viewContainerEl.querySelector('#reg-spdx').value = 'UNVERIFIED';
      }
    });

    viewContainerEl.querySelector('#btn-reg-sample-svg')?.addEventListener('click', () => {
      stagedUpload = {
        fileName: 'solar-hybrid-inverter.svg',
        mimeType: 'image/svg+xml',
        rawContent: SAMPLE_SOLAR_INVERTER_SVG,
        previewUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(SAMPLE_SOLAR_INVERTER_SVG)}`,
        sha256: computeSha256Hex(SAMPLE_SOLAR_INVERTER_SVG),
        intrinsic: { width: 84, height: 64 },
        error: null,
      };
      renderRegisterView();
    });

    viewContainerEl.querySelector('#btn-reg-apply-svg')?.addEventListener('click', () => {
      const raw = viewContainerEl.querySelector('#reg-svg-source').value;
      try {
        const clean = sanitizeSvgMarkup(raw, 96, 96);
        stagedUpload = {
          fileName: 'custom-inline.svg',
          mimeType: 'image/svg+xml',
          rawContent: clean.sanitizedSvg,
          previewUrl: clean.dataUrl,
          sha256: computeSha256Hex(clean.sanitizedSvg),
          intrinsic: { width: clean.width, height: clean.height },
          error: null,
        };
      } catch (err) {
        stagedUpload.error = err.message;
      }
      renderRegisterView();
    });

    viewContainerEl.querySelector('#input-reg-file')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const isSvg = file.type === 'image/svg+xml' || /\.svg$/i.test(file.name);
      const reader = new FileReader();
      reader.onload = () => {
        try {
          if (isSvg) {
            const clean = sanitizeSvgMarkup(String(reader.result || ''), 128, 128);
            stagedUpload = {
              fileName: file.name,
              mimeType: 'image/svg+xml',
              rawContent: clean.sanitizedSvg,
              previewUrl: clean.dataUrl,
              sha256: computeSha256Hex(clean.sanitizedSvg),
              intrinsic: { width: clean.width, height: clean.height },
              error: null,
            };
          } else {
            const dUrl = String(reader.result || '');
            const parsed = dataUrlToBytes(dUrl);
            stagedUpload = {
              fileName: file.name,
              mimeType: parsed.mime,
              rawContent: parsed.bytes,
              previewUrl: dUrl,
              sha256: computeSha256Hex(parsed.bytes),
              intrinsic: { width: 256, height: 256 },
              error: null,
            };
          }
        } catch (err) {
          stagedUpload.error = err.message;
        }
        renderRegisterView();
      };
      if (isSvg) reader.readAsText(file);
      else reader.readAsDataURL(file);
    });

    viewContainerEl.querySelector('#btn-reg-submit')?.addEventListener('click', () => {
      try {
        const semMode = viewContainerEl.querySelector('#reg-sem-mode').value;
        const genStatus = viewContainerEl.querySelector('#reg-gen-status').value;
        const generationMeta = genStatus
          ? {
              playbookRef: viewContainerEl.querySelector('#reg-gen-playbook').value.trim(),
              modelId: viewContainerEl.querySelector('#reg-gen-model').value.trim(),
              prompt: viewContainerEl.querySelector('#reg-gen-prompt').value.trim(),
              approvalStatus: genStatus,
              createdAt: new Date().toISOString(),
            }
          : null;

        const res = assetRegistry.registerCustomAsset({
          fileName: stagedUpload.fileName,
          mimeType: stagedUpload.mimeType,
          rawContent: stagedUpload.rawContent,
          packId: viewContainerEl.querySelector('#reg-pack-id').value || null,
          semanticMode: semMode,
          semanticId: semMode === 'existing' ? viewContainerEl.querySelector('#reg-existing-sem').value : undefined,
          newSemanticDef: {
            name: viewContainerEl.querySelector('#reg-sem-name').value.trim(),
            category: viewContainerEl.querySelector('#reg-sem-cat').value,
            w: Number(viewContainerEl.querySelector('#reg-sem-w').value) || 1,
            h: Number(viewContainerEl.querySelector('#reg-sem-h').value) || 1,
            anchor: { x: 0.5, y: 0.5, alignEdge: viewContainerEl.querySelector('#reg-sem-anchor').value },
            attachment: viewContainerEl.querySelector('#reg-sem-attach').value,
            keywords: viewContainerEl.querySelector('#reg-sem-kw').value,
            components: ['map', 'card'],
          },
          drawingStyle: viewContainerEl.querySelector('#reg-style').value.trim() || 'custom',
          label: viewContainerEl.querySelector('#reg-rep-label').value.trim() || stagedUpload.fileName,
          provenance: {
            creator: viewContainerEl.querySelector('#reg-creator').value.trim() || 'Unknown',
            originCategory: viewContainerEl.querySelector('#reg-origin').value,
            verificationStatus: viewContainerEl.querySelector('#reg-ver').value,
          },
          licence: {
            spdxId: viewContainerEl.querySelector('#reg-spdx').value.trim() || 'UNVERIFIED',
            commercialUse: viewContainerEl.querySelector('#reg-comm').value,
            componentRedistribution: viewContainerEl.querySelector('#reg-comp-redist').value,
            rawRedistribution: viewContainerEl.querySelector('#reg-raw-redist').value,
            attributionRequired: viewContainerEl.querySelector('#reg-attr-req').value,
            attributionText: viewContainerEl.querySelector('#reg-attr-text').value.trim(),
          },
          generationMeta,
          allowDuplicateHash: Boolean(viewContainerEl.querySelector('#reg-allow-dup')?.checked),
        });

        if (!res.ok) {
          setBanner(res.reason || 'Could not register asset.', 'warn');
          syncTopToolbar();
          return;
        }
        selectedRepId = res.representation.id;
        setBanner(`Registered "${res.representation.label}" (${res.representation.id}) linked to semantic asset "${res.semanticAsset.id}".`, 'ok');
        notifyAllEditors();
        activeSubView = 'browser';
        renderActiveSubView();
      } catch (err) {
        setBanner(err.message, 'err');
        syncTopToolbar();
      }
    });
  }

  // ==================== SUBVIEW 4: LICENSING, RELEASE PROFILES & ABOM INVENTORY ====================
  function renderAbomView() {
    const abom = assetRegistry.generateProjectAbom(getProjectContext());
    const activeProfiles = new Set(assetRegistry.releaseProfiles);

    viewContainerEl.innerHTML = `
      <div class="deck-manager-scroll">
        <div class="am-abom-header-grid">
          <div class="am-release-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <strong style="color:var(--gold-light);">Intended Project Release Profiles (Non-Exclusive)</strong>
              <span class="hint">Select all intended distribution channels</span>
            </div>
            <div class="am-profile-checks">
              ${RELEASE_PROFILES.map((p) => `
                <label class="am-profile-pill ${activeProfiles.has(p.id) ? 'checked' : ''}" title="${escapeHtml(p.desc)}">
                  <input type="checkbox" class="chk-rel-profile" value="${escapeHtml(p.id)}" ${activeProfiles.has(p.id) ? 'checked' : ''} />
                  <span><b>${escapeHtml(p.name)}</b><small>${escapeHtml(p.desc)}</small></span>
                </label>
              `).join('')}
            </div>
          </div>

          <div class="am-kpi-grid">
            <div class="am-kpi-box">
              <span class="am-kpi-val">${abom.libraryInstalledCount}</span>
              <span class="am-kpi-lbl">Library-Installed Representations (${abom.libraryPacksCount} Packs)</span>
            </div>
            <div class="am-kpi-box">
              <span class="am-kpi-val" style="color:var(--gold-light);">${abom.projectReferencedCount}</span>
              <span class="am-kpi-lbl">Project-Referenced Assets (Maps &amp; Decks)</span>
            </div>
            <div class="am-kpi-box">
              <span class="am-kpi-val">${abom.projectPackDependencies.length}</span>
              <span class="am-kpi-lbl">Referenced Asset Packs</span>
            </div>
            <div class="am-kpi-box">
              <span class="am-kpi-val" style="color:${abom.advisoryCount > 0 ? '#fbd38d' : '#68d391'};">${abom.advisoryCount}</span>
              <span class="am-kpi-lbl">Advisory Restriction Notices</span>
            </div>
          </div>
        </div>

        <div class="deck-group-section" style="margin-top:16px;">
          <h3>
            <span>Project Asset Bill of Materials (ABOM) &amp; Licence Traceability</span>
            <div class="btn-row">
              <span class="hint" style="align-self:center;">Advisory notices summarize recorded metadata and do not claim automated legal clearance.</span>
              <button type="button" id="btn-export-abom" class="btn btn-gold btn-sm">Export ABOM (.abom.json)</button>
            </div>
          </h3>
          <div class="am-abom-table-wrap">
            <table class="am-abom-table">
              <thead>
                <tr>
                  <th>Art</th>
                  <th>Representation &amp; Semantic ID</th>
                  <th>Pack &amp; Version</th>
                  <th>SHA-256 &amp; Origin</th>
                  <th>Recorded Permissions (Comm / Comp / Raw)</th>
                  <th>Used In Project</th>
                  <th>Release Profile Advisories</th>
                </tr>
              </thead>
              <tbody>
                ${abom.entries.map((entry) => {
                  const rep = assetRegistry.getRepresentationById(entry.repId);
                  const url = assetRegistry.getRepresentationUrl(rep);
                  const lic = rep?.licence || {};
                  return `
                    <tr class="am-abom-row" data-rep-id="${escapeHtml(entry.repId)}">
                      <td><div class="am-abom-thumb">${url ? `<img src="${escapeHtml(url)}" alt="" />` : ''}</div></td>
                      <td>
                        <b>${escapeHtml(entry.label)}</b>
                        <div class="hint" style="font-family:monospace;">${escapeHtml(entry.semanticId)}</div>
                      </td>
                      <td>
                        <div>${escapeHtml(entry.packName)}</div>
                        <div class="hint">v${escapeHtml(entry.version || '1.0.0')}</div>
                      </td>
                      <td>
                        <code style="font-size:0.7rem;">${escapeHtml((entry.sha256 || '').slice(0, 14))}…</code>
                        <div class="hint">${escapeHtml(entry.originCategory)} · ${escapeHtml(entry.verificationStatus)}</div>
                      </td>
                      <td>
                        <div><span class="art-status-pill ${entry.verificationStatus === 'verified' ? 'ok' : 'pending'}">${escapeHtml(entry.licenceBadge)}</span></div>
                        <div class="hint" style="margin-top:3px;">
                          Comm: <b>${escapeHtml(lic.commercialUse || 'unknown')}</b> ·
                          Comp: <b>${escapeHtml(lic.componentRedistribution || 'unknown')}</b> ·
                          Raw: <b>${escapeHtml(lic.rawRedistribution || 'unknown')}</b>
                        </div>
                      </td>
                      <td><div class="hint">${escapeHtml(entry.usedIn.slice(0, 3).join(', '))}${entry.usedIn.length > 3 ? ` (+${entry.usedIn.length - 3} more)` : ''}</div></td>
                      <td>
                        ${entry.advisories.length > 0
                          ? `<ul class="am-abom-adv-list">${entry.advisories.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul>`
                          : `<span style="color:#68d391;font-size:0.75rem;">✓ No recorded conflict</span>`}
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    viewContainerEl.querySelectorAll('.chk-rel-profile').forEach((chk) => {
      chk.addEventListener('change', () => {
        const next = Array.from(viewContainerEl.querySelectorAll('.chk-rel-profile'))
          .filter((c) => c.checked)
          .map((c) => c.value);
        assetRegistry.setReleaseProfiles(next);
        renderAbomView();
      });
    });

    viewContainerEl.querySelector('#btn-export-abom')?.addEventListener('click', () => {
      downloadJson(abom, 'retrofit-studio-project.abom.json');
      setBanner(`Exported project ABOM (${abom.projectReferencedCount} referenced assets, ${abom.advisoryCount} advisories).`, 'ok');
      syncTopToolbar();
    });

    viewContainerEl.querySelectorAll('.am-abom-row').forEach((row) => {
      row.addEventListener('click', () => {
        selectedRepId = row.dataset.repId;
        activeSubView = 'browser';
        renderActiveSubView();
      });
    });
  }

  function renderActiveSubView() {
    syncTopToolbar();
    renderModals();
    if (activeSubView === 'packs') renderPacksView();
    else if (activeSubView === 'browser') renderBrowserView();
    else if (activeSubView === 'register') renderRegisterView();
    else if (activeSubView === 'abom') renderAbomView();
  }

  // Wire top-level sub-navigation & pack actions
  rootEl.querySelectorAll('.am-subtab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeSubView = btn.dataset.amview;
      renderActiveSubView();
    });
  });

  rootEl.querySelector('#btn-am-new-pack')?.addEventListener('click', () => {
    showNewPackDrawer = !showNewPackDrawer;
    renderModals();
  });

  function installExemplarPack() {
    const res = assetRegistry.importPortableAssetPack(EXEMPLAR_PORTABLE_ASSET_PACK, { conflictPolicy: 'update' });
    setBanner(
      `Installed exemplar portable pack "${res.pack.name}" (${res.importedRepresentations} representations, including Wicker Sofa variant, Cast-Iron Radiator & Rainwater Butt).`,
      'ok'
    );
    notifyAllEditors();
    renderActiveSubView();
    return res;
  }

  rootEl.querySelector('#btn-am-install-exemplar')?.addEventListener('click', installExemplarPack);

  rootEl.querySelector('#input-am-import-pack')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const res = assetRegistry.importPortableAssetPack(parsed, { conflictPolicy: 'update' });
        setBanner(`Imported portable asset pack "${res.pack.name}" (${res.importedRepresentations} representations).`, 'ok');
        notifyAllEditors();
        renderActiveSubView();
      } catch (err) {
        setBanner(`Pack import rejected: ${err.message}`, 'err');
        syncTopToolbar();
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  });

  // Handle URL query deep-links for direct inspection & screenshots
  const params = new URLSearchParams(window.location.search);
  if (params.get('aminstall') === 'exemplar') {
    assetRegistry.importPortableAssetPack(EXEMPLAR_PORTABLE_ASSET_PACK, { conflictPolicy: 'update' });
    notifyAllEditors();
  }
  if (params.get('amprofiles')) {
    assetRegistry.setReleaseProfiles(params.get('amprofiles').split(',').filter(Boolean));
  }
  if (params.get('amview') && ['packs', 'browser', 'register', 'abom'].includes(params.get('amview'))) {
    activeSubView = params.get('amview');
  }
  if (params.get('amsem')) {
    filters.semanticId = params.get('amsem');
    const reps = assetRegistry.getRepresentationsForSemantic(filters.semanticId, { includeDisabledPacks: true });
    if (reps[0]) selectedRepId = reps[0].id;
  }

  renderActiveSubView();

  return {
    showSubView: (view) => {
      activeSubView = view;
      renderActiveSubView();
    },
    selectSemanticInBrowser: (semId) => {
      activeSubView = 'browser';
      filters.semanticId = semId || 'all';
      const reps = semId ? assetRegistry.getRepresentationsForSemantic(semId, { includeDisabledPacks: true }) : [];
      if (reps[0]) selectedRepId = reps[0].id;
      renderActiveSubView();
    },
    installExemplarPack,
    refreshUI: renderActiveSubView,
  };
}
