import {
  SCENE_ASSETS,
  SURFACE_MATERIALS,
  WALL_MATERIALS,
  CARD_ART_ASSETS,
} from './assets.js';
import { V1_ASSET_REGISTRY } from './v1ManifestData.js';
import { SYMBOL_REGISTRY_DATA } from './symbolRegistryData.js';
import {
  platformStorage,
  computeSha256Hex,
  dataUrlToBytes,
  bytesToDataUrl,
  assertNoCredentialsInObject,
  sanitizeSvgMarkup,
} from './platformStorage.js';

export const ASSET_REGISTRY_SCHEMA_VERSION = 1;
export const ASSET_PACK_FORMAT_VERSION = 'retrofit-assetpack/v1';
const REGISTRY_STORAGE_KEY = 'retrofitStudio.assetRegistry.v1';

export const RELEASE_PROFILES = [
  { id: 'private-prototype', name: 'Private Prototype', desc: 'Internal design testing without external distribution.' },
  { id: 'educational', name: 'Educational / Classroom', desc: 'Academic, workshop, or teaching distribution.' },
  { id: 'non-commercial', name: 'Non-Commercial Release', desc: 'Free public release without commercial sale.' },
  { id: 'open-source', name: 'Open-Source Repository', desc: 'Public source repository distributing raw asset files.' },
  { id: 'commercial-publication', name: 'Commercial Publication', desc: 'Paid print or digital tabletop game publication.' },
];

export const ORIGIN_CATEGORIES = [
  { id: 'user-original', label: 'Original User / Studio Artwork' },
  { id: 'third-party', label: 'Third-Party Licensed Artwork' },
  { id: 'public-domain', label: 'Public-Domain Artwork' },
  { id: 'ai-generated', label: 'AI-Generated Artwork (Not Automatic Clearance)' },
  { id: 'derived', label: 'Modified / Derived Artwork' },
  { id: 'unknown', label: 'Unknown Origin (Unverified)' },
];

export function createUnverifiedProvenance(overrides = {}) {
  return {
    creator: 'Unknown',
    sourceUrl: '',
    acquisitionDate: '',
    originalPack: '',
    originalFilename: '',
    sourceVersion: '',
    originCategory: 'unknown',
    modificationHistory: [],
    derivedFromRepId: null,
    copyrightHolder: 'Unknown',
    verificationStatus: 'unverified', // 'verified' | 'provisional' | 'unverified'
    ...overrides,
  };
}

export function createUnverifiedLicence(overrides = {}) {
  return {
    spdxId: 'UNVERIFIED',
    licenceName: 'Unverified / Unknown Terms',
    licenceUrl: '',
    licenceDocument: '',
    attributionText: '',
    // Granular permissions: 'allowed' | 'prohibited' | 'conditional' | 'unknown'
    commercialUse: 'unknown',
    nonCommercialUse: 'unknown',
    modification: 'unknown',
    rawRedistribution: 'unknown',
    componentRedistribution: 'unknown',
    attributionRequired: 'unknown', // 'required' | 'not-required' | 'unknown'
    shareAlike: 'unknown',          // 'required' | 'not-required' | 'unknown'
    customConditions: '',
    ...overrides,
  };
}

/**
 * Computes human-readable licence badge & advisory summary without claiming automated legal clearance.
 */
export function summarizeLicenceStatus(rep) {
  const prov = rep?.provenance || {};
  const lic = rep?.licence || {};

  if (prov.originCategory === 'ai-generated' && prov.verificationStatus !== 'verified') {
    return {
      code: 'conditional',
      badge: 'AI Origin · Review Terms',
      tone: 'warning',
      detail: 'AI-generated origin recorded; does not imply automatic copyright or commercial clearance.',
    };
  }
  if (prov.verificationStatus === 'unverified' || lic.spdxId === 'UNVERIFIED' || lic.commercialUse === 'unknown') {
    return {
      code: 'unverified',
      badge: 'Unverified Provenance',
      tone: 'pending',
      detail: 'Unknown provenance or unverified licence permissions.',
    };
  }
  if (lic.commercialUse === 'prohibited') {
    return {
      code: 'non-commercial',
      badge: `${lic.spdxId || 'Custom'} · Non-Commercial`,
      tone: 'warning',
      detail: 'Recorded licence prohibits commercial publication.',
    };
  }
  if (lic.rawRedistribution === 'prohibited') {
    return {
      code: 'redistribution-restricted',
      badge: `${lic.spdxId || 'Custom'} · No Raw Redist.`,
      tone: 'warning',
      detail: 'Permitted in finished components, but redistribution of raw asset files is prohibited.',
    };
  }
  if (lic.commercialUse === 'conditional' || lic.shareAlike === 'required') {
    return {
      code: 'conditional',
      badge: `${lic.spdxId || 'Custom'} · Conditional`,
      tone: 'warning',
      detail: lic.customConditions || 'Subject to ShareAlike or conditional licence obligations.',
    };
  }
  if (lic.attributionRequired === 'required') {
    return {
      code: 'attribution',
      badge: `${lic.spdxId || 'Verified'} · Attribution Req.`,
      tone: 'ok',
      detail: lic.attributionText || 'Verified permissions recorded; credit required.',
    };
  }
  return {
    code: 'verified',
    badge: `${lic.spdxId || 'Verified'} · Verified`,
    tone: 'ok',
    detail: 'Verified permissions recorded.',
  };
}

/**
 * Evaluates recorded licence metadata against active multi-select Project Release Profiles (Section 15).
 * Produces straightforward advisory notices rather than automated legal claims.
 */
export function evaluateReleaseProfileAdvisories(rep, selectedProfiles = ['private-prototype']) {
  const profiles = new Set(selectedProfiles || []);
  const advisories = [];
  const prov = rep?.provenance || {};
  const lic = rep?.licence || {};

  if (profiles.size === 0 || (profiles.size === 1 && profiles.has('private-prototype'))) {
    return advisories;
  }

  if (prov.verificationStatus === 'unverified') {
    advisories.push('Provenance is unverified; confirm rights before public distribution.');
  }
  if (prov.originCategory === 'ai-generated') {
    advisories.push('AI-generated origin recorded; verify provider terms and jurisdiction policies before publication.');
  }
  if (profiles.has('commercial-publication')) {
    if (lic.commercialUse === 'prohibited') {
      advisories.push('Commercial publication conflict: recorded licence prohibits commercial use.');
    } else if (lic.commercialUse === 'unknown') {
      advisories.push('Commercial use permission is unknown.');
    } else if (lic.commercialUse === 'conditional') {
      advisories.push(`Conditional commercial use: ${lic.customConditions || 'check licence document'}.`);
    }
    if (lic.componentRedistribution === 'prohibited') {
      advisories.push('Redistribution inside finished game components is prohibited.');
    }
  }
  if (profiles.has('open-source')) {
    if (lic.rawRedistribution === 'prohibited') {
      advisories.push('Open-source raw repository conflict: redistribution of raw source asset file is prohibited.');
    } else if (lic.rawRedistribution === 'unknown') {
      advisories.push('Raw asset file redistribution permission is unknown for public repositories.');
    }
  }
  if ((profiles.has('non-commercial') || profiles.has('educational') || profiles.has('commercial-publication') || profiles.has('open-source')) &&
      lic.attributionRequired === 'required') {
    advisories.push(`Attribution required: ${lic.attributionText || prov.creator || 'Credit original creator'}.`);
  }
  if (lic.shareAlike === 'required') {
    advisories.push('ShareAlike obligation recorded.');
  }
  return advisories;
}

// ==================== SAFE ARCHIVE PATH & FILE VALIDATION (SECTIONS 10 & 11) ====================

export function validateSafeArchivePath(relPath) {
  if (typeof relPath !== 'string' || !relPath.trim()) {
    throw new Error('Unsafe archive path rejected: empty path.');
  }
  const p = relPath.trim();
  if (p.startsWith('/') || p.startsWith('\\') || /^[a-zA-Z]:/.test(p)) {
    throw new Error(`Unsafe archive path rejected (absolute path not permitted): "${p}"`);
  }
  if (p.includes('\\') || /[\x00-\x1f]/.test(p)) {
    throw new Error(`Unsafe archive path rejected (illegal characters): "${p}"`);
  }
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(p)) {
    throw new Error(`Unsafe archive path rejected (protocol URI not permitted): "${p}"`);
  }
  const segments = p.split('/');
  for (const seg of segments) {
    if (!seg || seg === '.' || seg === '..') {
      throw new Error(`Unsafe archive path rejected (directory traversal "${seg}"): "${p}"`);
    }
  }
  return p;
}

// ==================== FIRST-PARTY SCHEMATIC & HERITAGE SVG GENERATORS ====================

function buildArchitectSchematicSvg(assetId) {
  const stroke = '#0f3558';
  const fill = '#f4f9fd';
  const thin = '#3b6e9c';
  switch (assetId) {
    case 'sofa':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="185" height="90" viewBox="0 0 185 90"><rect x="4" y="4" width="177" height="82" fill="${fill}" stroke="${stroke}" stroke-width="3"/><rect x="4" y="4" width="177" height="18" fill="#d9eaf7" stroke="${stroke}" stroke-width="2.5"/><rect x="4" y="22" width="18" height="64" fill="#d9eaf7" stroke="${stroke}" stroke-width="2"/><rect x="163" y="22" width="18" height="64" fill="#d9eaf7" stroke="${stroke}" stroke-width="2"/><line x1="71" y1="22" x2="71" y2="86" stroke="${thin}" stroke-width="1.6" stroke-dasharray="4 3"/><line x1="118" y1="22" x2="118" y2="86" stroke="${thin}" stroke-width="1.6" stroke-dasharray="4 3"/></svg>`;
    case 'armchair':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="90" height="90" viewBox="0 0 90 90"><rect x="6" y="6" width="78" height="78" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="3"/><rect x="6" y="6" width="78" height="18" fill="#d9eaf7" stroke="${stroke}" stroke-width="2"/><rect x="6" y="24" width="15" height="60" fill="#d9eaf7" stroke="${stroke}" stroke-width="2"/><rect x="69" y="24" width="15" height="60" fill="#d9eaf7" stroke="${stroke}" stroke-width="2"/></svg>`;
    case 'dining_set':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="150" height="115" viewBox="0 0 150 115"><rect x="34" y="6" width="28" height="16" fill="${fill}" stroke="${stroke}" stroke-width="2"/><rect x="88" y="6" width="28" height="16" fill="${fill}" stroke="${stroke}" stroke-width="2"/><rect x="34" y="93" width="28" height="16" fill="${fill}" stroke="${stroke}" stroke-width="2"/><rect x="88" y="93" width="28" height="16" fill="${fill}" stroke="${stroke}" stroke-width="2"/><rect x="18" y="22" width="114" height="71" fill="${fill}" stroke="${stroke}" stroke-width="3"/><line x1="18" y1="22" x2="132" y2="93" stroke="${thin}" stroke-width="1" stroke-dasharray="3 3"/></svg>`;
    case 'coffee_table':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="105" height="65" viewBox="0 0 105 65"><rect x="5" y="5" width="95" height="55" fill="${fill}" stroke="${stroke}" stroke-width="2.8"/><rect x="12" y="12" width="81" height="41" fill="none" stroke="${thin}" stroke-width="1.2"/></svg>`;
    case 'rug':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="230" height="160" viewBox="0 0 230 160"><rect x="4" y="4" width="222" height="152" fill="rgba(217,234,247,0.32)" stroke="${thin}" stroke-width="2" stroke-dasharray="7 4"/><rect x="16" y="16" width="198" height="128" fill="none" stroke="${thin}" stroke-width="1"/></svg>`;
    case 'fireplace':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="115" height="62" viewBox="0 0 115 62"><rect x="4" y="4" width="107" height="54" fill="${fill}" stroke="${stroke}" stroke-width="3"/><polygon points="24,4 91,4 78,34 37,34" fill="#d9eaf7" stroke="${stroke}" stroke-width="2"/><line x1="24" y1="4" x2="78" y2="34" stroke="${thin}" stroke-width="1.2"/><line x1="91" y1="4" x2="37" y2="34" stroke="${thin}" stroke-width="1.2"/></svg>`;
    case 'bed':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="125" height="95" viewBox="0 0 125 95"><rect x="5" y="5" width="115" height="85" fill="${fill}" stroke="${stroke}" stroke-width="3"/><rect x="12" y="11" width="46" height="22" rx="3" fill="#d9eaf7" stroke="${stroke}" stroke-width="1.8"/><rect x="67" y="11" width="46" height="22" rx="3" fill="#d9eaf7" stroke="${stroke}" stroke-width="1.8"/><line x1="5" y1="39" x2="120" y2="39" stroke="${stroke}" stroke-width="2.2"/></svg>`;
    case 'kitchen_counter':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="60" viewBox="0 0 140 60"><rect x="4" y="4" width="132" height="52" fill="${fill}" stroke="${stroke}" stroke-width="2.8"/><rect x="18" y="12" width="44" height="36" rx="4" fill="#d9eaf7" stroke="${stroke}" stroke-width="2"/><circle cx="40" cy="30" r="4" fill="${stroke}"/><path d="M72 16h50M72 25h50M72 34h50M72 43h50" stroke="${thin}" stroke-width="1.4"/></svg>`;
    case 'boiler':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60"><rect x="5" y="5" width="50" height="50" fill="${fill}" stroke="${stroke}" stroke-width="2.8"/><circle cx="30" cy="30" r="14" fill="#d9eaf7" stroke="${stroke}" stroke-width="2"/><text x="30" y="34" text-anchor="middle" font-family="monospace" font-weight="700" font-size="12" fill="${stroke}">BLR</text></svg>`;
    case 'stove':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="70" height="60" viewBox="0 0 70 60"><rect x="4" y="4" width="62" height="52" fill="${fill}" stroke="${stroke}" stroke-width="2.8"/><circle cx="22" cy="20" r="8" fill="none" stroke="${stroke}" stroke-width="2"/><circle cx="48" cy="20" r="8" fill="none" stroke="${stroke}" stroke-width="2"/><circle cx="22" cy="41" r="8" fill="none" stroke="${stroke}" stroke-width="2"/><circle cx="48" cy="41" r="8" fill="none" stroke="${stroke}" stroke-width="2"/></svg>`;
    case 'stairs':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="125" height="75" viewBox="0 0 125 75"><rect x="4" y="4" width="117" height="67" fill="${fill}" stroke="${stroke}" stroke-width="2.8"/><path d="M19 4v67M34 4v67M49 4v67M64 4v67M79 4v67M94 4v67M109 4v67" stroke="${thin}" stroke-width="1.5"/><line x1="14" y1="37.5" x2="108" y2="37.5" stroke="${stroke}" stroke-width="2.2"/><polyline points="96,27 110,37.5 96,48" fill="none" stroke="${stroke}" stroke-width="2.4"/></svg>`;
    case 'tree':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="105" height="105" viewBox="0 0 105 105"><circle cx="52.5" cy="52.5" r="45" fill="rgba(217,234,247,0.45)" stroke="${stroke}" stroke-width="2.4" stroke-dasharray="6 3"/><circle cx="52.5" cy="52.5" r="5" fill="${stroke}"/><line x1="52.5" y1="16" x2="52.5" y2="89" stroke="${thin}" stroke-width="1.1"/><line x1="16" y1="52.5" x2="89" y2="52.5" stroke="${thin}" stroke-width="1.1"/></svg>`;
    case 'hedge':
    default:
      return `<svg xmlns="http://www.w3.org/2000/svg" width="125" height="52" viewBox="0 0 125 52"><rect x="4" y="6" width="117" height="40" rx="14" fill="rgba(217,234,247,0.5)" stroke="${stroke}" stroke-width="2.4" stroke-dasharray="5 3"/><path d="M22 26h81" stroke="${thin}" stroke-width="1.2"/></svg>`;
  }
}

function buildHeritageEngravedSvg(assetId) {
  const ink = '#3c2818';
  const warm = '#e8d7bd';
  const deep = '#b89469';
  const green = '#6c7c59';
  switch (assetId) {
    case 'sofa':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="185" height="90" viewBox="0 0 185 90"><rect x="5" y="6" width="175" height="78" rx="10" fill="${warm}" stroke="${ink}" stroke-width="3"/><rect x="5" y="6" width="175" height="22" rx="8" fill="${deep}" stroke="${ink}" stroke-width="2.5"/><rect x="24" y="28" width="45" height="50" rx="5" fill="#f2e6d3" stroke="${ink}" stroke-width="1.8"/><rect x="70" y="28" width="45" height="50" rx="5" fill="#f2e6d3" stroke="${ink}" stroke-width="1.8"/><rect x="116" y="28" width="45" height="50" rx="5" fill="#f2e6d3" stroke="${ink}" stroke-width="1.8"/></svg>`;
    case 'armchair':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="90" height="90" viewBox="0 0 90 90"><rect x="7" y="7" width="76" height="76" rx="12" fill="${deep}" stroke="${ink}" stroke-width="3"/><rect x="21" y="24" width="48" height="50" rx="6" fill="#f2e6d3" stroke="${ink}" stroke-width="2"/></svg>`;
    case 'dining_set':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="150" height="115" viewBox="0 0 150 115"><circle cx="48" cy="17" r="11" fill="${deep}" stroke="${ink}" stroke-width="2"/><circle cx="102" cy="17" r="11" fill="${deep}" stroke="${ink}" stroke-width="2"/><circle cx="48" cy="98" r="11" fill="${deep}" stroke="${ink}" stroke-width="2"/><circle cx="102" cy="98" r="11" fill="${deep}" stroke="${ink}" stroke-width="2"/><rect x="20" y="22" width="110" height="71" rx="8" fill="${warm}" stroke="${ink}" stroke-width="3"/><rect x="28" y="30" width="94" height="55" rx="4" fill="none" stroke="${ink}" stroke-width="1.2"/></svg>`;
    case 'coffee_table':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="105" height="65" viewBox="0 0 105 65"><rect x="6" y="6" width="93" height="53" rx="8" fill="${warm}" stroke="${ink}" stroke-width="2.8"/><ellipse cx="52.5" cy="32.5" rx="34" ry="16" fill="none" stroke="${ink}" stroke-width="1.3"/></svg>`;
    case 'rug':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="230" height="160" viewBox="0 0 230 160"><rect x="5" y="5" width="220" height="150" fill="#cbb18c" stroke="${ink}" stroke-width="2.4"/><rect x="16" y="16" width="198" height="128" fill="#dfd0b6" stroke="${ink}" stroke-width="1.6"/><polygon points="115,34 176,80 115,126 54,80" fill="#bfa07a" stroke="${ink}" stroke-width="1.6"/></svg>`;
    case 'fireplace':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="115" height="62" viewBox="0 0 115 62"><rect x="4" y="4" width="107" height="54" fill="#d9cbb8" stroke="${ink}" stroke-width="3"/><rect x="24" y="6" width="67" height="30" fill="#5b3e2b" stroke="${ink}" stroke-width="2"/><circle cx="57.5" cy="21" r="8" fill="#c47d3b"/></svg>`;
    case 'bed':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="125" height="95" viewBox="0 0 125 95"><rect x="5" y="5" width="115" height="85" rx="5" fill="#f3eadb" stroke="${ink}" stroke-width="3"/><rect x="5" y="5" width="115" height="10" fill="${deep}" stroke="${ink}" stroke-width="2"/><rect x="14" y="18" width="44" height="18" rx="4" fill="#fffaf0" stroke="${ink}" stroke-width="1.6"/><rect x="67" y="18" width="44" height="18" rx="4" fill="#fffaf0" stroke="${ink}" stroke-width="1.6"/><rect x="8" y="42" width="109" height="45" fill="${warm}" stroke="${ink}" stroke-width="1.8"/></svg>`;
    case 'kitchen_counter':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="60" viewBox="0 0 140 60"><rect x="4" y="4" width="132" height="52" fill="${warm}" stroke="${ink}" stroke-width="2.8"/><rect x="18" y="12" width="46" height="36" rx="3" fill="#f7f2e8" stroke="${ink}" stroke-width="2"/><circle cx="41" cy="30" r="3.5" fill="${ink}"/></svg>`;
    case 'boiler':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60"><rect x="5" y="5" width="50" height="50" rx="5" fill="#dfd5c5" stroke="${ink}" stroke-width="2.8"/><circle cx="30" cy="30" r="12" fill="${warm}" stroke="${ink}" stroke-width="2"/></svg>`;
    case 'stove':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="70" height="60" viewBox="0 0 70 60"><rect x="4" y="4" width="62" height="52" fill="#8b7d6b" stroke="${ink}" stroke-width="2.8"/><circle cx="22" cy="20" r="7.5" fill="#4a3b2c" stroke="${ink}" stroke-width="1.6"/><circle cx="48" cy="20" r="7.5" fill="#4a3b2c" stroke="${ink}" stroke-width="1.6"/><circle cx="22" cy="41" r="7.5" fill="#4a3b2c" stroke="${ink}" stroke-width="1.6"/><circle cx="48" cy="41" r="7.5" fill="#4a3b2c" stroke="${ink}" stroke-width="1.6"/></svg>`;
    case 'stairs':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="125" height="75" viewBox="0 0 125 75"><rect x="4" y="4" width="117" height="67" fill="${warm}" stroke="${ink}" stroke-width="2.8"/><path d="M18 4v67M32 4v67M46 4v67M60 4v67M74 4v67M88 4v67M102 4v67" stroke="${ink}" stroke-width="1.5"/></svg>`;
    case 'tree':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="105" height="105" viewBox="0 0 105 105"><circle cx="52.5" cy="52.5" r="43" fill="#9aa884" stroke="${ink}" stroke-width="2.6"/><circle cx="42" cy="43" r="18" fill="none" stroke="${ink}" stroke-width="1.2"/><circle cx="64" cy="58" r="16" fill="none" stroke="${ink}" stroke-width="1.2"/></svg>`;
    case 'hedge':
    default:
      return `<svg xmlns="http://www.w3.org/2000/svg" width="125" height="52" viewBox="0 0 125 52"><rect x="4" y="6" width="117" height="40" rx="16" fill="${green}" stroke="${ink}" stroke-width="2.5"/></svg>`;
  }
}

export function buildMissingFallbackDataUrl(label = 'MISSING') {
  const safe = String(label).slice(0, 14).replace(/[<>&"]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect x="3" y="3" width="90" height="90" fill="#2d1622" stroke="#fc8181" stroke-width="4" stroke-dasharray="8 4"/><line x1="12" y1="12" x2="84" y2="84" stroke="#fc8181" stroke-width="2"/><text x="48" y="52" text-anchor="middle" font-family="monospace" font-weight="700" font-size="11" fill="#feb2b2">${safe}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// ==================== EXEMPLAR PORTABLE ASSET PACK (SECTION 11) ====================

const WICKER_SOFA_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="185" height="90" viewBox="0 0 185 90"><rect x="5" y="6" width="175" height="78" rx="12" fill="#c9a66b" stroke="#4a3219" stroke-width="3"/><rect x="5" y="6" width="175" height="20" rx="8" fill="#a47e43" stroke="#4a3219" stroke-width="2.5"/><rect x="20" y="27" width="47" height="49" rx="6" fill="#e6f0e4" stroke="#3a5a40" stroke-width="2"/><rect x="69" y="27" width="47" height="49" rx="6" fill="#e6f0e4" stroke="#3a5a40" stroke-width="2"/><rect x="118" y="27" width="47" height="49" rx="6" fill="#e6f0e4" stroke="#3a5a40" stroke-width="2"/></svg>`;
const CAST_IRON_RADIATOR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="115" height="34" viewBox="0 0 115 34"><rect x="6" y="5" width="103" height="24" rx="4" fill="#d8dee9" stroke="#2e3440" stroke-width="2.5"/><path d="M18 5v24M28 5v24M38 5v24M48 5v24M58 5v24M68 5v24M78 5v24M88 5v24M98 5v24" stroke="#4c566a" stroke-width="3"/><circle cx="6" cy="17" r="3.5" fill="#bf616a"/><circle cx="109" cy="17" r="3.5" fill="#d08770"/></svg>`;
const RAINWATER_BUTT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" fill="#5e432c" stroke="#281a0e" stroke-width="3"/><circle cx="32" cy="32" r="21" fill="#3a6b88" stroke="#281a0e" stroke-width="2"/><circle cx="38" cy="25" r="5" fill="rgba(255,255,255,0.35)"/></svg>`;

export const EXEMPLAR_PORTABLE_ASSET_PACK = {
  format: ASSET_PACK_FORMAT_VERSION,
  schemaVersion: 1,
  pack: {
    id: 'custom.victorian-conservatory-pack',
    name: 'Victorian Conservatory & Retrofits Pack',
    description: 'Exemplar portable asset pack adding a Wicker Conservatory Settee variant for furniture.sofa plus a Cast-Iron Column Radiator and Rainwater Harvesting Butt.',
    author: 'Retrofit Studio Reference Team',
    version: '1.0.0',
    categories: ['furniture', 'hvac', 'exterior'],
    dependencies: ['builtin.retrofit-studio-deco'],
    compatibility: { minAppVersion: '3.3.0', components: ['map'] },
    licenceSummary: 'Studio Game Component Licence v1 (Commercial game components allowed; raw file redistribution prohibited; attribution required)',
    licenceDocument: 'LICENCES/STUDIO-COMPONENT-LICENCE.txt',
    generationPlaybook: {
      playbookRef: 'playbook.overhead-period-vector-v1',
      promptTemplate: 'Overhead architectural plan illustration, crisp vector ink outline, no drop shadow outside bounds.',
    },
  },
  files: {
    'LICENCES/STUDIO-COMPONENT-LICENCE.txt': {
      mime: 'text/plain',
      content: 'Permitted in commercial and non-commercial finished game boards/cards with attribution. Raw standalone SVG/PNG asset files may not be redistributed in open asset repositories.',
    },
    'artwork/furniture/wicker-sofa.svg': {
      mime: 'image/svg+xml',
      content: WICKER_SOFA_SVG,
      sha256: computeSha256Hex(WICKER_SOFA_SVG),
    },
    'artwork/hvac/cast-iron-radiator.svg': {
      mime: 'image/svg+xml',
      content: CAST_IRON_RADIATOR_SVG,
      sha256: computeSha256Hex(CAST_IRON_RADIATOR_SVG),
    },
    'artwork/exterior/rainwater-butt.svg': {
      mime: 'image/svg+xml',
      content: RAINWATER_BUTT_SVG,
      sha256: computeSha256Hex(RAINWATER_BUTT_SVG),
    },
  },
  semanticAssets: [
    {
      id: 'hvac.cast_iron_radiator',
      legacyAliases: ['cast_iron_radiator'],
      name: 'Cast-Iron Column Radiator',
      description: 'Hydronic cast-iron radiator unit aligned to interior walls.',
      category: 'hvac',
      subcategory: 'emitters',
      keywords: ['radiator', 'heating', 'hydronic', 'cast-iron', 'emitter'],
      defaultDimensions: { w: 1.15, h: 0.36 },
      anchor: { x: 0.5, y: 0.5, alignEdge: 'back' },
      placementConstraints: { minW: 0.5, minH: 0.25, maxW: 2.8, maxH: 0.8, allowResize: true },
      rotationBehaviour: { mode: 'continuous', step: 45, fineStep: 15 },
      attachment: 'wall-align',
      compatibility: { components: ['map'] },
    },
    {
      id: 'exterior.rainwater_butt',
      legacyAliases: ['rainwater_butt'],
      name: 'Timber Rainwater Butt',
      description: 'Exterior rainwater harvesting barrel for downpipe drainage attenuation.',
      category: 'exterior',
      subcategory: 'drainage',
      keywords: ['rainwater', 'barrel', 'drainage', 'garden', 'water'],
      defaultDimensions: { w: 0.62, h: 0.62 },
      anchor: { x: 0.5, y: 0.5, alignEdge: 'center' },
      placementConstraints: { minW: 0.35, minH: 0.35, maxW: 1.4, maxH: 1.4, allowResize: true },
      rotationBehaviour: { mode: 'continuous', step: 45, fineStep: 15 },
      attachment: 'free',
      compatibility: { components: ['map'] },
    },
  ],
  representations: [
    {
      id: 'rep.conservatory.sofa-wicker',
      semanticId: 'furniture.sofa',
      drawingStyle: 'conservatory-wicker',
      label: 'Wicker Conservatory Settee',
      archivePath: 'artwork/furniture/wicker-sofa.svg',
      format: 'svg',
      intrinsicDimensions: { width: 185, height: 90 },
      version: '1.0.0',
      provenance: {
        creator: 'Retrofit Studio Reference Team',
        originCategory: 'user-original',
        originalFilename: 'wicker-sofa.svg',
        acquisitionDate: '2026-12-07',
        copyrightHolder: 'Retrofit Studio Project',
        verificationStatus: 'verified',
      },
      licence: {
        spdxId: 'LicenseRef-StudioComponent-1.0',
        licenceName: 'Studio Component Licence 1.0',
        attributionText: 'Conservatory Artwork © Retrofit Studio Reference Team',
        commercialUse: 'allowed',
        nonCommercialUse: 'allowed',
        modification: 'allowed',
        rawRedistribution: 'prohibited',
        componentRedistribution: 'allowed',
        attributionRequired: 'required',
        shareAlike: 'not-required',
        customConditions: 'Raw SVG files may not be redistributed standalone.',
      },
    },
    {
      id: 'rep.conservatory.cast-iron-radiator',
      semanticId: 'hvac.cast_iron_radiator',
      drawingStyle: 'studio-deco',
      label: 'Cast-Iron Column Radiator (Overhead)',
      archivePath: 'artwork/hvac/cast-iron-radiator.svg',
      format: 'svg',
      intrinsicDimensions: { width: 115, height: 34 },
      version: '1.0.0',
      provenance: {
        creator: 'Retrofit Studio Reference Team',
        originCategory: 'user-original',
        originalFilename: 'cast-iron-radiator.svg',
        acquisitionDate: '2026-12-07',
        copyrightHolder: 'Retrofit Studio Project',
        verificationStatus: 'verified',
      },
      licence: {
        spdxId: 'LicenseRef-StudioComponent-1.0',
        licenceName: 'Studio Component Licence 1.0',
        attributionText: 'Conservatory Artwork © Retrofit Studio Reference Team',
        commercialUse: 'allowed',
        nonCommercialUse: 'allowed',
        modification: 'allowed',
        rawRedistribution: 'prohibited',
        componentRedistribution: 'allowed',
        attributionRequired: 'required',
        shareAlike: 'not-required',
      },
    },
    {
      id: 'rep.conservatory.rainwater-butt',
      semanticId: 'exterior.rainwater_butt',
      drawingStyle: 'studio-deco',
      label: 'Timber Rainwater Butt (Overhead)',
      archivePath: 'artwork/exterior/rainwater-butt.svg',
      format: 'svg',
      intrinsicDimensions: { width: 64, height: 64 },
      version: '1.0.0',
      provenance: {
        creator: 'Retrofit Studio Reference Team',
        originCategory: 'user-original',
        originalFilename: 'rainwater-butt.svg',
        acquisitionDate: '2026-12-07',
        copyrightHolder: 'Retrofit Studio Project',
        verificationStatus: 'verified',
      },
      licence: {
        spdxId: 'CC0-1.0',
        licenceName: 'Creative Commons Zero v1.0 Universal',
        commercialUse: 'allowed',
        nonCommercialUse: 'allowed',
        modification: 'allowed',
        rawRedistribution: 'allowed',
        componentRedistribution: 'allowed',
        attributionRequired: 'not-required',
        shareAlike: 'not-required',
      },
    },
  ],
};

// ==================== UNIVERSAL ASSET REGISTRY CLASS ====================

const liveImagePool = new Map(); // url -> HTMLImageElement

function ensureDomPreloadPool() {
  if (typeof document === 'undefined') return null;
  let el = document.getElementById('v1-preload-pool');
  if (!el && document.body) {
    el = document.createElement('div');
    el.id = 'v1-preload-pool';
    el.style.cssText = 'position:fixed;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;left:-9999px;top:-9999px;';
    document.body.appendChild(el);
  }
  return el;
}

export function getCachedRegistryImage(url, onLoad) {
  if (!url || typeof Image === 'undefined') return null;
  if (liveImagePool.has(url)) {
    const img = liveImagePool.get(url);
    return img.complete && (img.naturalWidth > 0 || img.width > 0) ? img : null;
  }
  const img = new Image();
  img.decoding = 'sync';
  img.onload = () => {
    if (onLoad) onLoad();
  };
  img.src = url;
  const pool = ensureDomPreloadPool();
  if (pool && document.readyState !== 'complete') {
    pool.appendChild(img);
  }
  liveImagePool.set(url, img);
  return img.complete && (img.naturalWidth > 0 || img.width > 0) ? img : null;
}

const SCENE_LEGACY_TO_SEMANTIC = {
  sofa: 'furniture.sofa',
  armchair: 'furniture.armchair',
  dining_set: 'furniture.dining_set',
  coffee_table: 'furniture.coffee_table',
  rug: 'furniture.rug',
  fireplace: 'furniture.fireplace',
  bed: 'furniture.bed',
  kitchen_counter: 'kitchen_bath.kitchen_counter',
  boiler: 'hvac.boiler',
  stove: 'appliances.stove',
  stairs: 'architecture.stairs',
  tree: 'exterior.tree',
  hedge: 'exterior.hedge',
};

export class UniversalAssetRegistry {
  constructor() {
    this.packs = new Map();
    this.semanticAssets = new Map();
    this.aliasToSemanticId = new Map();
    this.representations = new Map();
    this.projectDefaults = new Map(); // semanticId -> repId
    this.repMetadataOverrides = new Map(); // repId -> { label, drawingStyle, provenance, licence, generationMeta }
    this.releaseProfiles = ['private-prototype'];
    this.diagnostics = [];
    this.listeners = new Set();

    this._seedBuiltins();
    this._loadPersistedUserState();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _notify() {
    this.listeners.forEach((fn) => {
      try { fn(); } catch { /* ignore */ }
    });
  }

  resetForIsolatedTest() {
    this.packs.clear();
    this.semanticAssets.clear();
    this.aliasToSemanticId.clear();
    this.representations.clear();
    this.projectDefaults.clear();
    this.repMetadataOverrides.clear();
    this.releaseProfiles = ['private-prototype'];
    this.diagnostics = [];
    this._seedBuiltins();
    this._loadPersistedUserState();
  }

  _registerPackInternal(pack) {
    this.packs.set(pack.id, {
      enabled: true,
      isBuiltin: false,
      dependencies: [],
      categories: [],
      ...pack,
    });
  }

  _registerSemanticInternal(def) {
    const existing = this.semanticAssets.get(def.id);
    const merged = {
      legacyAliases: [],
      keywords: [],
      subcategory: 'general',
      description: '',
      compatibility: { components: ['map'] },
      ...(existing || {}),
      ...def,
    };
    this.semanticAssets.set(merged.id, merged);
    this.aliasToSemanticId.set(merged.id, merged.id);
    (merged.legacyAliases || []).forEach((al) => {
      this.aliasToSemanticId.set(al, merged.id);
    });
    return merged;
  }

  _registerRepresentationInternal(rep) {
    const normalized = {
      version: '1.0.0',
      orientation: 0,
      anchorAdjustment: { dx: 0, dy: 0 },
      contentBounds: null,
      generationMeta: null,
      ...rep,
      provenance: createUnverifiedProvenance(rep.provenance || {}),
      licence: createUnverifiedLicence(rep.licence || {}),
    };
    this.representations.set(normalized.id, normalized);
    const sem = this.semanticAssets.get(normalized.semanticId);
    if (sem && !sem.defaultRepresentationId) {
      sem.defaultRepresentationId = normalized.id;
    }
    const url = this.getRepresentationUrl(normalized);
    if (url) getCachedRegistryImage(url);
    return normalized;
  }

  _seedBuiltins() {
    // 1. Built-in Packs
    this._registerPackInternal({
      id: 'builtin.retrofit-studio-deco',
      name: 'Studio Art Deco — Map Core Pack',
      description: 'Original bundled Retrofit Studio floorplan furniture, appliances, architecture, surfaces, and garden SVGs.',
      author: 'Retrofit Studio',
      version: '1.0.0',
      isBuiltin: true,
      enabled: true,
      source: 'built-in',
      categories: ['furniture', 'architecture', 'hvac', 'appliances', 'kitchen_bath', 'exterior', 'surfaces'],
      licenceSummary: 'Unverified provenance (legacy bundled SVGs)',
      previewSrc: 'assets/furniture/sofa.svg',
    });

    this._registerPackInternal({
      id: 'builtin.retrofit-architect-schematic',
      name: "Architect's Collection — Technical CAD Symbols",
      description: 'Provisional built-in technical blueprint & architectural plan representations for all core scene elements.',
      author: 'Retrofit Studio Built-in CAD',
      version: '1.0.0',
      isBuiltin: true,
      enabled: true,
      source: 'built-in',
      categories: ['furniture', 'architecture', 'hvac', 'appliances', 'kitchen_bath', 'exterior'],
      licenceSummary: 'CC0-1.0 · Verified first-party schematic vectors',
      previewSrc: bytesToDataUrl(new TextEncoder().encode(buildArchitectSchematicSvg('sofa')), 'image/svg+xml'),
    });

    this._registerPackInternal({
      id: 'builtin.retrofit-heritage-engraved',
      name: 'Heritage Collection — Period Engraved Preview',
      description: 'Provisional built-in warm sepia engraved period representations for comparing traditional floorplan treatments.',
      author: 'Retrofit Studio Heritage Team',
      version: '0.9.0',
      isBuiltin: true,
      enabled: true,
      source: 'built-in',
      categories: ['furniture', 'architecture', 'hvac', 'appliances', 'kitchen_bath', 'exterior'],
      licenceSummary: 'CC-BY-4.0 · Verified first-party preview (Attribution required)',
      previewSrc: bytesToDataUrl(new TextEncoder().encode(buildHeritageEngravedSvg('sofa')), 'image/svg+xml'),
    });

    this._registerPackInternal({
      id: 'builtin.retrofit-card-artwork-v1',
      name: 'Retrofit Card Artwork Distribution v1',
      description: 'Canonical Phase 1/2 Art Deco card frames, title plaques, medallions, ornaments, and sample illustrations.',
      author: 'Retrofit Artwork Pipeline',
      version: '1.0.0',
      isBuiltin: true,
      enabled: true,
      source: 'built-in',
      categories: ['card-frame', 'card-ornament', 'card-illustration'],
      licenceSummary: 'Unverified provenance (project card distribution v1)',
      previewSrc: 'assets/retrofit-artwork/v1/shared/raster/challenge/medallion-cold.png',
    });

    this._registerPackInternal({
      id: 'builtin.retrofit-gameplay-symbols-v1',
      name: 'Retrofit Gameplay Symbol Library v1 (Provisional)',
      description: '51 semantic gameplay symbols (36 solution tags, 6 roles, 4 hazards, 4 sliders, 1 AP) in Colour Tile and Dark Ink variants.',
      author: 'Retrofit Symbol Design Workflow',
      version: '1.0.0',
      isBuiltin: true,
      enabled: true,
      source: 'built-in',
      categories: ['gameplay-symbol'],
      licenceSummary: 'Provisional internal design draft (Unverified external clearance)',
      previewSrc: 'assets/retrofit-gameplay-symbols/v1/symbols/solution/draught-seal.svg',
    });

    // 2. Scene Furniture, HVAC, Appliances, Architecture & Exterior Semantic Assets + 3 Representations Each!
    SCENE_ASSETS.forEach((a) => {
      const semanticId = SCENE_LEGACY_TO_SEMANTIC[a.id] || `${a.catalogueCategory}.${a.id}`;
      this._registerSemanticInternal({
        id: semanticId,
        legacyAliases: [a.id],
        name: a.name,
        description: `${a.name} (${a.w}×${a.h} tile footprint)`,
        category: a.catalogueCategory,
        subcategory: a.category,
        keywords: [a.id, a.name.toLowerCase(), a.catalogueCategory, a.attachment],
        defaultDimensions: { w: a.w, h: a.h },
        anchor: { ...(a.anchor || { x: 0.5, y: 0.5, alignEdge: 'center' }) },
        placementConstraints: { ...(a.placementConstraints || { minW: 0.3, minH: 0.3, allowResize: true }) },
        rotationBehaviour: { ...(a.allowedRotations || { mode: 'continuous', step: a.rotStep || 45, fineStep: 15 }) },
        attachment: a.attachment || 'free',
        defaultLayerRole: a.defaultLayerRole || 'standard',
        compatibility: { components: ['map'] },
        defaultRepresentationId: `rep.deco.${a.id}`,
      });

      // Rep 1: Studio Art Deco (existing bundled SVG — explicitly unverified licence!)
      this._registerRepresentationInternal({
        id: `rep.deco.${a.id}`,
        semanticId,
        packId: 'builtin.retrofit-studio-deco',
        drawingStyle: 'studio-deco',
        label: `${a.name} (Studio Art Deco)`,
        fileRef: a.src,
        format: 'svg',
        intrinsicDimensions: { width: Math.round(a.w * 100), height: Math.round(a.h * 100) },
        sha256: computeSha256Hex(`builtin-ref:${a.src}`),
        provenance: createUnverifiedProvenance({
          originalPack: 'builtin.retrofit-studio-deco',
          originalFilename: a.src.split('/').pop(),
          originCategory: 'unknown',
          verificationStatus: 'unverified',
        }),
        licence: createUnverifiedLicence(),
      });

      // Rep 2: Architect's Collection Schematic CAD SVG (first-party verified CC0!)
      const cadSvg = buildArchitectSchematicSvg(a.id);
      const cadBlobKey = `builtin-cad-${a.id}`;
      const cadRec = platformStorage.storeBinaryArtworkSync(cadBlobKey, cadSvg, 'image/svg+xml');
      this._registerRepresentationInternal({
        id: `rep.architect.${a.id}`,
        semanticId,
        packId: 'builtin.retrofit-architect-schematic',
        drawingStyle: 'architect-schematic',
        label: `${a.name} (Architect Schematic)`,
        fileRef: `idb://${cadBlobKey}`,
        format: 'svg',
        intrinsicDimensions: { width: Math.round(a.w * 100), height: Math.round(a.h * 100) },
        sha256: cadRec.sha256,
        provenance: createUnverifiedProvenance({
          creator: 'Retrofit Studio Built-in CAD',
          acquisitionDate: '2026-12-07',
          originalPack: 'builtin.retrofit-architect-schematic',
          originalFilename: `${a.id}-schematic.svg`,
          originCategory: 'user-original',
          copyrightHolder: 'Public Domain / CC0 Dedication',
          verificationStatus: 'verified',
        }),
        licence: createUnverifiedLicence({
          spdxId: 'CC0-1.0',
          licenceName: 'Creative Commons Zero v1.0 Universal',
          commercialUse: 'allowed',
          nonCommercialUse: 'allowed',
          modification: 'allowed',
          rawRedistribution: 'allowed',
          componentRedistribution: 'allowed',
          attributionRequired: 'not-required',
          shareAlike: 'not-required',
        }),
      });

      // Rep 3: Heritage Engraved Period SVG (first-party verified CC-BY-4.0!)
      const herSvg = buildHeritageEngravedSvg(a.id);
      const herBlobKey = `builtin-heritage-${a.id}`;
      const herRec = platformStorage.storeBinaryArtworkSync(herBlobKey, herSvg, 'image/svg+xml');
      this._registerRepresentationInternal({
        id: `rep.heritage.${a.id}`,
        semanticId,
        packId: 'builtin.retrofit-heritage-engraved',
        drawingStyle: 'heritage-engraved',
        label: `${a.name} (Heritage Engraved)`,
        fileRef: `idb://${herBlobKey}`,
        format: 'svg',
        intrinsicDimensions: { width: Math.round(a.w * 100), height: Math.round(a.h * 100) },
        sha256: herRec.sha256,
        provenance: createUnverifiedProvenance({
          creator: 'Retrofit Studio Heritage Team',
          acquisitionDate: '2026-12-07',
          originalPack: 'builtin.retrofit-heritage-engraved',
          originalFilename: `${a.id}-heritage.svg`,
          originCategory: 'user-original',
          copyrightHolder: 'Retrofit Studio Project',
          verificationStatus: 'verified',
        }),
        licence: createUnverifiedLicence({
          spdxId: 'CC-BY-4.0',
          licenceName: 'Creative Commons Attribution 4.0 International',
          licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
          attributionText: 'Heritage Floorplan Vectors © Retrofit Studio Project (CC-BY-4.0)',
          commercialUse: 'allowed',
          nonCommercialUse: 'allowed',
          modification: 'allowed',
          rawRedistribution: 'allowed',
          componentRedistribution: 'allowed',
          attributionRequired: 'required',
          shareAlike: 'not-required',
        }),
      });
    });

    // 3. Surface Materials & Wall Materials Semantic Definitions
    SURFACE_MATERIALS.forEach((mat) => {
      const semId = `surface.${mat.id}`;
      this._registerSemanticInternal({
        id: semId,
        legacyAliases: [mat.id],
        name: mat.name,
        description: `Architectural floor/ground surface material (${mat.pattern})`,
        category: 'surfaces',
        subcategory: 'flooring',
        keywords: ['surface', 'floor', 'terrain', mat.id, mat.name.toLowerCase()],
        defaultDimensions: { w: 1, h: 1 },
        compatibility: { components: ['map'] },
        surfaceStyle: { color: mat.color, pattern: mat.pattern },
        defaultRepresentationId: `rep.surface.deco.${mat.id}`,
      });
      const swatchSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" fill="${mat.color}"/><rect x="3" y="3" width="58" height="58" fill="none" stroke="rgba(0,0,0,0.18)" stroke-width="2"/></svg>`;
      const swKey = `builtin-surf-${mat.id}`;
      const swRec = platformStorage.storeBinaryArtworkSync(swKey, swatchSvg, 'image/svg+xml');
      this._registerRepresentationInternal({
        id: `rep.surface.deco.${mat.id}`,
        semanticId: semId,
        packId: 'builtin.retrofit-studio-deco',
        drawingStyle: 'studio-deco',
        label: `${mat.name} (Procedural Pattern)`,
        fileRef: `idb://${swKey}`,
        format: 'svg',
        surfaceColor: mat.color,
        surfacePattern: mat.pattern,
        intrinsicDimensions: { width: 64, height: 64 },
        sha256: swRec.sha256,
        provenance: createUnverifiedProvenance({
          creator: 'Retrofit Studio Procedural Surface',
          originCategory: 'user-original',
          verificationStatus: 'verified',
        }),
        licence: createUnverifiedLicence({
          spdxId: 'CC0-1.0',
          licenceName: 'CC0 1.0',
          commercialUse: 'allowed',
          nonCommercialUse: 'allowed',
          modification: 'allowed',
          rawRedistribution: 'allowed',
          componentRedistribution: 'allowed',
          attributionRequired: 'not-required',
          shareAlike: 'not-required',
        }),
      });
    });

    WALL_MATERIALS.forEach((wm) => {
      const semId = `architecture.${wm.id}`;
      this._registerSemanticInternal({
        id: semId,
        legacyAliases: [wm.id],
        name: wm.name,
        description: `Architectural wall construction material (thickness ${wm.thickness}t)`,
        category: 'architecture',
        subcategory: 'wall-material',
        keywords: ['wall', 'masonry', 'partition', wm.id, wm.name.toLowerCase()],
        defaultDimensions: { w: 1, h: wm.thickness },
        wallProperties: { ...wm },
        compatibility: { components: ['map'] },
      });
    });

    // 4. All 51 Gameplay Symbols (Colour Tile + Dark Ink variants -> 102 representations)
    const symBase = 'assets/retrofit-gameplay-symbols/v1/';
    (SYMBOL_REGISTRY_DATA.symbols || []).forEach((s) => {
      const appId = s.applicationSymbolId || s.id;
      const semId = `symbol.${appId}`;
      this._registerSemanticInternal({
        id: semId,
        legacyAliases: [appId, s.id],
        name: `${s.name} Symbol`,
        description: `${s.motif || s.name} (${s.sourceToken || appId})`,
        category: 'gameplay-symbol',
        subcategory: s.category,
        keywords: ['symbol', s.name.toLowerCase(), appId, s.category, s.sourceToken || ''],
        defaultDimensions: { w: 1, h: 1 },
        compatibility: { components: ['card', 'map', 'token'] },
        defaultRepresentationId: `rep.sym.tile.${appId}`,
      });

      this._registerRepresentationInternal({
        id: `rep.sym.tile.${appId}`,
        semanticId: semId,
        packId: 'builtin.retrofit-gameplay-symbols-v1',
        drawingStyle: 'provisional-symbol-tile',
        label: `${s.name} (Colour Tile)`,
        fileRef: `${symBase}${s.asset}`,
        format: 'svg',
        intrinsicDimensions: { width: s.width || 96, height: s.height || 96 },
        sha256: s.gitBlobSha || computeSha256Hex(`${symBase}${s.asset}`),
        provenance: createUnverifiedProvenance({
          originalPack: 'builtin.retrofit-gameplay-symbols-v1',
          originalFilename: s.asset.split('/').pop(),
          originCategory: 'unknown',
          verificationStatus: 'provisional',
        }),
        licence: createUnverifiedLicence(),
      });

      this._registerRepresentationInternal({
        id: `rep.sym.ink.${appId}`,
        semanticId: semId,
        packId: 'builtin.retrofit-gameplay-symbols-v1',
        drawingStyle: 'provisional-symbol-ink',
        label: `${s.name} (Dark Ink)`,
        fileRef: `${symBase}${s.inkAsset}`,
        format: 'svg',
        intrinsicDimensions: { width: s.width || 96, height: s.height || 96 },
        sha256: computeSha256Hex(`${symBase}${s.inkAsset}`),
        provenance: createUnverifiedProvenance({
          originalPack: 'builtin.retrofit-gameplay-symbols-v1',
          originalFilename: s.inkAsset.split('/').pop(),
          originCategory: 'unknown',
          verificationStatus: 'provisional',
        }),
        licence: createUnverifiedLicence(),
      });
    });

    // 5. Card Studio Shared Artwork v1 & Sample Card Illustrations
    (V1_ASSET_REGISTRY.assets || []).forEach((ca) => {
      const cat = ca.category === 'medallion' || ca.category === 'ornament' ? 'card-ornament' : 'card-frame';
      const semId = `card.${ca.id}`;
      const fullPath = `assets/retrofit-artwork/v1/${ca.path}`;
      this._registerSemanticInternal({
        id: semId,
        legacyAliases: [ca.id],
        name: ca.label || ca.id,
        description: `Card decorative ${ca.category || 'component'} (${ca.id})`,
        category: cat,
        subcategory: ca.category || 'decorative',
        keywords: ['card', ca.id, (ca.label || '').toLowerCase(), ...(ca.compatibleSlots || [])],
        defaultDimensions: { w: 1, h: 1 },
        compatibility: { components: ['card'], slots: ca.compatibleSlots || [] },
        defaultRepresentationId: `rep.cardv1.${ca.id}`,
      });
      this._registerRepresentationInternal({
        id: `rep.cardv1.${ca.id}`,
        semanticId: semId,
        packId: 'builtin.retrofit-card-artwork-v1',
        drawingStyle: 'studio-deco',
        label: `${ca.label || ca.id} (v1)`,
        fileRef: fullPath,
        format: ca.format || (fullPath.endsWith('.png') ? 'png' : 'svg'),
        intrinsicDimensions: { width: ca.width || 512, height: ca.height || 512 },
        sha256: computeSha256Hex(fullPath),
        provenance: createUnverifiedProvenance({
          originalPack: 'builtin.retrofit-card-artwork-v1',
          originalFilename: fullPath.split('/').pop(),
          verificationStatus: 'unverified',
        }),
        licence: createUnverifiedLicence(),
      });
    });

    CARD_ART_ASSETS.forEach((ill) => {
      const semId = `card.illustration.${ill.id}`;
      this._registerSemanticInternal({
        id: semId,
        legacyAliases: [ill.id],
        name: ill.name,
        description: `Card illustration asset (${ill.name})`,
        category: 'card-illustration',
        subcategory: 'illustration',
        keywords: ['card', 'illustration', ill.id, ill.name.toLowerCase()],
        defaultDimensions: { w: 1.33, h: 1 },
        compatibility: { components: ['card'] },
        defaultRepresentationId: `rep.cardart.${ill.id}`,
      });
      this._registerRepresentationInternal({
        id: `rep.cardart.${ill.id}`,
        semanticId: semId,
        packId: 'builtin.retrofit-card-artwork-v1',
        drawingStyle: 'studio-deco',
        label: ill.name,
        fileRef: ill.src,
        format: 'svg',
        intrinsicDimensions: { width: 800, height: 600 },
        sha256: computeSha256Hex(ill.src),
        provenance: createUnverifiedProvenance({
          originalPack: 'builtin.retrofit-card-artwork-v1',
          originalFilename: ill.src.split('/').pop(),
          verificationStatus: 'unverified',
        }),
        licence: createUnverifiedLicence(),
      });
    });
  }

  _loadPersistedUserState() {
    const saved = platformStorage.readJson(REGISTRY_STORAGE_KEY, null);
    if (!saved || typeof saved !== 'object') return;

    if (Array.isArray(saved.releaseProfiles) && saved.releaseProfiles.length > 0) {
      this.releaseProfiles = saved.releaseProfiles;
    }
    if (saved.packStates && typeof saved.packStates === 'object') {
      Object.entries(saved.packStates).forEach(([pid, enabled]) => {
        if (this.packs.has(pid)) this.packs.get(pid).enabled = Boolean(enabled);
      });
    }
    (saved.customPacks || []).forEach((p) => {
      if (p?.id && !this.packs.has(p.id)) this._registerPackInternal(p);
    });
    (saved.customSemantics || []).forEach((s) => {
      if (s?.id) this._registerSemanticInternal(s);
    });
    (saved.customRepresentations || []).forEach((r) => {
      if (r?.id) {
        if (r.inlineDataUrl && r.fileRef?.startsWith('idb://')) {
          const blobKey = r.fileRef.slice('idb://'.length);
          if (!platformStorage.getBinaryRecordSync(blobKey)) {
            const { mime, bytes } = dataUrlToBytes(r.inlineDataUrl);
            platformStorage.storeBinaryArtworkSync(blobKey, bytes, mime);
          }
        }
        this._registerRepresentationInternal(r);
      }
    });
    if (saved.projectDefaults && typeof saved.projectDefaults === 'object') {
      Object.entries(saved.projectDefaults).forEach(([semId, repId]) => {
        this.projectDefaults.set(semId, repId);
      });
    }
    if (saved.repMetadataOverrides && typeof saved.repMetadataOverrides === 'object') {
      Object.entries(saved.repMetadataOverrides).forEach(([repId, patch]) => {
        this.repMetadataOverrides.set(repId, patch);
        const rep = this.representations.get(repId);
        if (rep && patch) {
          if (patch.label) rep.label = patch.label;
          if (patch.drawingStyle) rep.drawingStyle = patch.drawingStyle;
          if (patch.provenance) rep.provenance = { ...rep.provenance, ...patch.provenance };
          if (patch.licence) rep.licence = { ...rep.licence, ...patch.licence };
          if (patch.generationMeta !== undefined) rep.generationMeta = patch.generationMeta;
        }
      });
    }
  }

  persistUserState() {
    const packStates = {};
    const customPacks = [];
    this.packs.forEach((p) => {
      packStates[p.id] = Boolean(p.enabled);
      if (!p.isBuiltin) customPacks.push(p);
    });

    const builtinSemSet = new Set([
      ...Object.values(SCENE_LEGACY_TO_SEMANTIC),
      ...SURFACE_MATERIALS.map((m) => `surface.${m.id}`),
      ...WALL_MATERIALS.map((w) => `architecture.${w.id}`),
      ...(SYMBOL_REGISTRY_DATA.symbols || []).map((s) => `symbol.${s.applicationSymbolId || s.id}`),
      ...(V1_ASSET_REGISTRY.assets || []).map((a) => `card.${a.id}`),
      ...CARD_ART_ASSETS.map((a) => `card.illustration.${a.id}`),
    ]);

    const customSemantics = [];
    this.semanticAssets.forEach((s) => {
      if (!builtinSemSet.has(s.id)) customSemantics.push(s);
    });

    const customRepresentations = [];
    this.representations.forEach((r) => {
      const pack = this.packs.get(r.packId);
      if (!pack?.isBuiltin) {
        // Note: binary bytes live in IndexedDB (`idb://...`); only metadata is persisted in JSON store!
        const copy = { ...r };
        delete copy.inlineDataUrl;
        customRepresentations.push(copy);
      }
    });

    platformStorage.writeJson(REGISTRY_STORAGE_KEY, {
      schemaVersion: ASSET_REGISTRY_SCHEMA_VERSION,
      savedAt: new Date().toISOString(),
      releaseProfiles: this.releaseProfiles,
      packStates,
      projectDefaults: Object.fromEntries(this.projectDefaults.entries()),
      repMetadataOverrides: Object.fromEntries(this.repMetadataOverrides.entries()),
      customPacks,
      customSemantics,
      customRepresentations,
    });
    this._notify();
  }

  // ==================== LOOKUPS & DETERMINISTIC 5-TIER RESOLVER (SECTION 7) ====================

  resolveSemanticId(idOrAlias) {
    if (!idOrAlias) return null;
    if (this.semanticAssets.has(idOrAlias)) return idOrAlias;
    return this.aliasToSemanticId.get(idOrAlias) || null;
  }

  getSemanticAsset(idOrAlias) {
    const semId = this.resolveSemanticId(idOrAlias);
    return semId ? this.semanticAssets.get(semId) || null : null;
  }

  getAllSemanticAssets({ category = null } = {}) {
    const all = Array.from(this.semanticAssets.values());
    return category ? all.filter((s) => s.category === category) : all;
  }

  getMapPlaceableSemanticAssets(catalogueCategory = null) {
    return Array.from(this.semanticAssets.values()).filter((s) => {
      if (!s.compatibility?.components?.includes('map')) return false;
      if (['surfaces', 'gameplay-symbol'].includes(s.category)) return false;
      if (s.subcategory === 'wall-material') return false;
      if (catalogueCategory && s.category !== catalogueCategory) return false;
      return true;
    });
  }

  getRepresentationsForSemantic(idOrAlias, { includeDisabledPacks = false } = {}) {
    const semId = this.resolveSemanticId(idOrAlias);
    if (!semId) return [];
    return Array.from(this.representations.values()).filter((r) => {
      if (r.semanticId !== semId) return false;
      if (!includeDisabledPacks) {
        const pack = this.packs.get(r.packId);
        if (pack && !pack.enabled) return false;
      }
      return true;
    });
  }

  getRepresentationById(repId) {
    return this.representations.get(repId) || null;
  }

  getAllRepresentations({ includeDisabledPacks = true } = {}) {
    return Array.from(this.representations.values()).filter((r) => {
      if (!includeDisabledPacks) {
        const pack = this.packs.get(r.packId);
        if (pack && !pack.enabled) return false;
      }
      return true;
    });
  }

  updateRepresentationMetadata(repId, patch = {}) {
    const rep = this.representations.get(repId);
    if (!rep) throw new Error(`Representation "${repId}" not found.`);
    assertNoCredentialsInObject(patch);
    if (patch.label) rep.label = String(patch.label);
    if (patch.drawingStyle) rep.drawingStyle = String(patch.drawingStyle);
    if (patch.provenance && typeof patch.provenance === 'object') {
      rep.provenance = createUnverifiedProvenance({ ...rep.provenance, ...patch.provenance });
    }
    if (patch.licence && typeof patch.licence === 'object') {
      rep.licence = createUnverifiedLicence({ ...rep.licence, ...patch.licence });
    }
    if (patch.generationMeta !== undefined) {
      rep.generationMeta = patch.generationMeta;
    }
    const pack = this.packs.get(rep.packId);
    if (pack?.isBuiltin) {
      this.repMetadataOverrides.set(repId, {
        label: rep.label,
        drawingStyle: rep.drawingStyle,
        provenance: rep.provenance,
        licence: rep.licence,
        generationMeta: rep.generationMeta,
      });
    }
    this.persistUserState();
    return rep;
  }

  getRepresentationUrl(rep) {
    if (!rep) return null;
    return platformStorage.resolveFileRefUrlSync(rep.fileRef);
  }

  isRepresentationUsable(rep) {
    if (!rep) return false;
    const pack = this.packs.get(rep.packId);
    if (pack && !pack.enabled) return false;
    const url = this.getRepresentationUrl(rep);
    return Boolean(url);
  }

  /**
   * Canonical 5-Tier Deterministic Asset Representation Resolver:
   * 1. Explicit individual element override (`context.elementRepresentationId`)
   * 2. Map or Deck-specific override (`context.documentOverrides[semanticId]`)
   * 3. Active Theme mapping (`context.theme.representations[semanticId]` or `context.theme.preferredDrawingStyle`)
   * 4. Project-level default representation (`this.projectDefaults.get(semanticId)`)
   * 5. Built-in fallback representation (`semantic.defaultRepresentationId` or visible missing placeholder)
   */
  resolveAssetRepresentation(semanticOrLegacyId, context = {}) {
    const semId = this.resolveSemanticId(semanticOrLegacyId);
    const sem = semId ? this.semanticAssets.get(semId) : null;

    // Direct representation ID passed?
    if (!sem && this.representations.has(semanticOrLegacyId)) {
      const direct = this.representations.get(semanticOrLegacyId);
      if (this.isRepresentationUsable(direct)) {
        const url = this.getRepresentationUrl(direct);
        return {
          semanticAsset: this.semanticAssets.get(direct.semanticId) || null,
          semanticId: direct.semanticId,
          representation: direct,
          url,
          image: getCachedRegistryImage(url, context.onLoad),
          sourceTier: 'direct-representation',
          isMissingFallback: false,
        };
      }
    }

    const tryRep = (repId, tier) => {
      if (!repId) return null;
      const rep = this.representations.get(repId);
      if (rep && (!semId || rep.semanticId === semId) && this.isRepresentationUsable(rep)) {
        const url = this.getRepresentationUrl(rep);
        return {
          semanticAsset: sem,
          semanticId: semId || rep.semanticId,
          representation: rep,
          url,
          image: getCachedRegistryImage(url, context.onLoad),
          sourceTier: tier,
          isMissingFallback: false,
        };
      }
      return null;
    };

    // Tier 1: Explicit individual element override
    const t1 = tryRep(context.elementRepresentationId, 'element-override');
    if (t1) return t1;

    // Tier 2: Map or Deck-specific override
    const docOvMap = context.documentOverrides || {};
    const docRepId = (semId && docOvMap[semId]) || docOvMap[semanticOrLegacyId];
    const t2 = tryRep(docRepId, 'document-override');
    if (t2) return t2;

    // Tier 3: Active Visual Theme mapping (explicit rep ID or preferred drawing style)
    const theme = context.theme || null;
    if (theme) {
      const themeRepId = (semId && theme.representations?.[semId]) || theme.representations?.[semanticOrLegacyId];
      const t3Explicit = tryRep(themeRepId, 'active-theme');
      if (t3Explicit) return t3Explicit;

      if (theme.preferredDrawingStyle && semId) {
        const candidates = this.getRepresentationsForSemantic(semId, { includeDisabledPacks: false });
        const styled = candidates.find((r) => r.drawingStyle === theme.preferredDrawingStyle);
        if (styled) {
          const t3Style = tryRep(styled.id, 'active-theme');
          if (t3Style) return t3Style;
        }
      }
    }

    // Tier 4: Project-level default representation
    if (semId && this.projectDefaults.has(semId)) {
      const t4 = tryRep(this.projectDefaults.get(semId), 'project-default');
      if (t4) return t4;
    }

    // Tier 5: Built-in fallback representation
    if (sem?.defaultRepresentationId) {
      const t5 = tryRep(sem.defaultRepresentationId, 'builtin-fallback');
      if (t5) return t5;
    }
    if (semId) {
      const anyEnabled = this.getRepresentationsForSemantic(semId, { includeDisabledPacks: false })[0];
      if (anyEnabled) {
        const t5Any = tryRep(anyEnabled.id, 'builtin-fallback');
        if (t5Any) return t5Any;
      }
    }

    // Deterministic Missing-Asset Fallback + Diagnostic Record
    const diagMsg = `Missing or disabled asset representation for "${semanticOrLegacyId}"`;
    if (!this.diagnostics.some((d) => d.target === semanticOrLegacyId)) {
      this.diagnostics.push({
        kind: 'missing_representation',
        target: String(semanticOrLegacyId),
        timestamp: new Date().toISOString(),
        message: diagMsg,
      });
    }
    const fallbackUrl = buildMissingFallbackDataUrl(semanticOrLegacyId);
    return {
      semanticAsset: sem,
      semanticId: semId || String(semanticOrLegacyId),
      representation: null,
      url: fallbackUrl,
      image: getCachedRegistryImage(fallbackUrl, context.onLoad),
      sourceTier: 'missing-fallback',
      isMissingFallback: true,
      diagnostic: diagMsg,
    };
  }

  setProjectDefaultRepresentation(semanticOrLegacyId, repId) {
    const semId = this.resolveSemanticId(semanticOrLegacyId);
    if (!semId) return false;
    if (!repId) {
      this.projectDefaults.delete(semId);
    } else {
      const rep = this.representations.get(repId);
      if (!rep || rep.semanticId !== semId) return false;
      this.projectDefaults.set(semId, repId);
    }
    this.persistUserState();
    return true;
  }

  setReleaseProfiles(profileIds) {
    const validIds = new Set(RELEASE_PROFILES.map((p) => p.id));
    this.releaseProfiles = (profileIds || []).filter((id) => validIds.has(id));
    if (this.releaseProfiles.length === 0) this.releaseProfiles = ['private-prototype'];
    this.persistUserState();
  }

  // ==================== PACK MANAGEMENT & DEPENDENCY PROTECTION (SECTION 8 & 16) ====================

  getAllPacks() {
    return Array.from(this.packs.values()).map((p) => {
      const reps = Array.from(this.representations.values()).filter((r) => r.packId === p.id);
      return { ...p, representationCount: reps.length };
    });
  }

  createCustomPack({
    id,
    name,
    description = '',
    author = 'Studio User',
    version = '1.0.0',
    categories = ['furniture'],
    licenceSummary = 'Custom user pack',
    dependencies = [],
  }) {
    const slug = (name || 'custom-pack').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const packId = id || `user.${slug}-${Date.now().toString(36).slice(-4)}`;
    if (this.packs.has(packId)) {
      throw new Error(`Asset pack identifier "${packId}" already exists.`);
    }
    const pack = {
      id: packId,
      name: name || 'Custom Asset Pack',
      description,
      author,
      version,
      isBuiltin: false,
      enabled: true,
      source: 'user-created',
      categories,
      dependencies,
      licenceSummary,
      createdAt: new Date().toISOString(),
    };
    this._registerPackInternal(pack);
    this.persistUserState();
    return pack;
  }

  duplicatePack(sourcePackId, newName) {
    const src = this.packs.get(sourcePackId);
    if (!src) throw new Error('Source pack not found.');
    const copyName = newName || `${src.name} (Copy)`;
    const created = this.createCustomPack({
      name: copyName,
      description: src.description,
      author: src.author,
      version: src.version,
      categories: [...(src.categories || [])],
      dependencies: [...(src.dependencies || [])],
      licenceSummary: src.licenceSummary,
    });
    Array.from(this.representations.values())
      .filter((r) => r.packId === sourcePackId)
      .forEach((r, idx) => {
        this._registerRepresentationInternal({
          ...JSON.parse(JSON.stringify(r)),
          id: `${created.id}.rep-${idx + 1}`,
          packId: created.id,
          provenance: {
            ...r.provenance,
            derivedFromRepId: r.id,
          },
        });
      });
    this.persistUserState();
    return created;
  }

  /**
   * Scans saved maps, decks, cards, and themes to detect active project references
   * to any representation or semantic asset in `packId` (Section 8 & 16 protection).
   */
  findPackProjectReferences(packId, { maps = [], decks = [], cards = [], themes = [] } = {}) {
    const packReps = new Set(
      Array.from(this.representations.values())
        .filter((r) => r.packId === packId)
        .map((r) => r.id)
    );
    const exclusiveSemantics = new Set();
    this.semanticAssets.forEach((sem) => {
      const allReps = Array.from(this.representations.values()).filter((r) => r.semanticId === sem.id);
      if (allReps.length > 0 && allReps.every((r) => r.packId === packId)) {
        exclusiveSemantics.add(sem.id);
        (sem.legacyAliases || []).forEach((a) => exclusiveSemantics.add(a));
      }
    });

    const usages = [];
    maps.forEach((m) => {
      (m.sceneObjects || []).forEach((o) => {
        if ((o.representationId && packReps.has(o.representationId)) || exclusiveSemantics.has(o.assetId) || exclusiveSemantics.has(this.resolveSemanticId(o.assetId))) {
          usages.push({ kind: 'map', docId: m.id, docName: m.name, detail: `Object ${o.assetId}` });
        }
      });
      Object.values(m.assetOverrides || {}).forEach((repId) => {
        if (packReps.has(repId)) usages.push({ kind: 'map', docId: m.id, docName: m.name, detail: `Map override ${repId}` });
      });
    });

    decks.forEach((d) => {
      Object.values(d.designPreset?.slotReplacements || {}).forEach((repId) => {
        if (packReps.has(repId)) usages.push({ kind: 'deck', docId: d.id, docName: d.name, detail: `Deck slot ${repId}` });
      });
    });

    cards.forEach((c) => {
      if (c.artAssetId && (packReps.has(c.artAssetId) || exclusiveSemantics.has(c.artAssetId))) {
        usages.push({ kind: 'card', docId: c.id, docName: c.title, detail: `Card art ${c.artAssetId}` });
      }
    });

    themes.forEach((t) => {
      Object.values(t.representations || {}).forEach((repId) => {
        if (packReps.has(repId)) usages.push({ kind: 'theme', docId: t.id, docName: t.name, detail: `Theme mapping ${repId}` });
      });
    });

    // Check dependent packs
    this.packs.forEach((other) => {
      if (other.id !== packId && (other.dependencies || []).includes(packId)) {
        usages.push({ kind: 'pack-dependency', docId: other.id, docName: other.name, detail: `Required by pack ${other.id}` });
      }
    });

    return usages;
  }

  setPackEnabled(packId, enabled) {
    const pack = this.packs.get(packId);
    if (!pack) return false;
    pack.enabled = Boolean(enabled);
    this.persistUserState();
    return true;
  }

  removeCustomPack(packId, projectContext = {}, { force = false, replacementRepMap = null } = {}) {
    const pack = this.packs.get(packId);
    if (!pack) return { ok: false, reason: 'Pack not found.' };
    if (pack.isBuiltin) return { ok: false, reason: 'Built-in core packs cannot be deleted (they may be disabled).' };

    const refs = this.findPackProjectReferences(packId, projectContext);
    if (refs.length > 0 && !force && !replacementRepMap) {
      return {
        ok: false,
        protected: true,
        references: refs,
        reason: `Pack "${pack.name}" is referenced by ${refs.length} project item(s). Replace references or retain pack.`,
      };
    }

    if (replacementRepMap && Array.isArray(projectContext.maps)) {
      projectContext.maps.forEach((m) => {
        (m.sceneObjects || []).forEach((o) => {
          if (o.representationId && replacementRepMap[o.representationId]) {
            o.representationId = replacementRepMap[o.representationId];
          }
        });
      });
    }

    Array.from(this.representations.values())
      .filter((r) => r.packId === packId)
      .forEach((r) => {
        if (r.fileRef?.startsWith('idb://')) {
          platformStorage.deleteBinaryArtwork(r.fileRef.slice('idb://'.length));
        }
        this.representations.delete(r.id);
      });

    this.packs.delete(packId);
    this.persistUserState();
    return { ok: true };
  }

  // ==================== CUSTOM ASSET REGISTRATION (SECTION 10) ====================

  findDuplicateRepresentationByHash(sha256) {
    if (!sha256) return null;
    for (const rep of this.representations.values()) {
      if (rep.sha256 === sha256) return rep;
    }
    return null;
  }

  /**
   * Registers a user-imported image (PNG, JPEG, WebP, or safely sanitised SVG),
   * storing binary artwork in IndexedDB and linking to an existing or newly created semantic asset.
   */
  registerCustomAsset({
    fileName = 'custom-artwork.svg',
    mimeType = 'image/svg+xml',
    rawContent, // SVG string, Uint8Array, or dataURL
    packId = null,
    semanticMode = 'existing', // 'existing' | 'new'
    semanticId,
    newSemanticDef = {},
    representationId = null,
    drawingStyle = 'custom',
    label = '',
    provenance = {},
    licence = {},
    generationMeta = null,
    allowDuplicateHash = false,
  }) {
    const allowedMimes = new Set(['image/svg+xml', 'image/png', 'image/jpeg', 'image/webp']);
    let mime = (mimeType || '').toLowerCase();
    if (!mime) {
      if (/\.svg$/i.test(fileName)) mime = 'image/svg+xml';
      else if (/\.png$/i.test(fileName)) mime = 'image/png';
      else if (/\.jpe?g$/i.test(fileName)) mime = 'image/jpeg';
      else if (/\.webp$/i.test(fileName)) mime = 'image/webp';
    }
    if (!allowedMimes.has(mime)) {
      throw new Error(`Unsupported artwork file format "${mime || fileName}". Supported: PNG, JPEG, WebP, SVG.`);
    }

    let bytes;
    let intrinsic = { width: 256, height: 256 };

    if (mime === 'image/svg+xml') {
      let svgStr = '';
      if (typeof rawContent === 'string' && rawContent.startsWith('data:')) {
        const parsed = dataUrlToBytes(rawContent);
        svgStr = new TextDecoder().decode(parsed.bytes);
      } else if (typeof rawContent === 'string') {
        svgStr = rawContent;
      } else if (rawContent instanceof Uint8Array) {
        svgStr = new TextDecoder().decode(rawContent);
      }
      const clean = sanitizeSvgMarkup(svgStr, 128, 128);
      bytes = new TextEncoder().encode(clean.sanitizedSvg);
      intrinsic = { width: clean.width, height: clean.height };
    } else {
      if (typeof rawContent === 'string' && rawContent.startsWith('data:')) {
        bytes = dataUrlToBytes(rawContent).bytes;
      } else if (rawContent instanceof Uint8Array) {
        bytes = rawContent;
      } else if (rawContent instanceof ArrayBuffer) {
        bytes = new Uint8Array(rawContent);
      } else {
        throw new Error('Invalid binary image content.');
      }
      if (bytes.byteLength === 0) throw new Error('Empty image file rejected.');
      if (bytes.byteLength > 15 * 1024 * 1024) {
        throw new Error('Image exceeds 15 MB per-asset safety limit.');
      }
    }

    const sha256 = computeSha256Hex(bytes);
    const existingDup = this.findDuplicateRepresentationByHash(sha256);
    if (existingDup && !allowDuplicateHash) {
      return {
        ok: false,
        duplicate: true,
        duplicateOf: existingDup,
        sha256,
        reason: `Exact duplicate file already registered as "${existingDup.label || existingDup.id}" (SHA-256 ${sha256.slice(0, 12)}…).`,
      };
    }

    // Ensure target custom pack exists
    let targetPackId = packId;
    if (!targetPackId || !this.packs.has(targetPackId) || this.packs.get(targetPackId).isBuiltin) {
      const existingUserPack = Array.from(this.packs.values()).find((p) => !p.isBuiltin);
      if (existingUserPack) {
        targetPackId = existingUserPack.id;
      } else {
        targetPackId = this.createCustomPack({
          id: 'user.studio-custom-assets',
          name: 'User Custom Assets',
          description: 'Custom artwork registered directly inside Retrofit Studio.',
        }).id;
      }
    }

    let resolvedSemId = this.resolveSemanticId(semanticId);
    if (semanticMode === 'new' || !resolvedSemId) {
      const slug = (newSemanticDef.name || label || fileName.replace(/\.[a-z0-9]+$/i, ''))
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '');
      const cat = newSemanticDef.category || 'furniture';
      resolvedSemId = semanticId && !this.semanticAssets.has(semanticId)
        ? semanticId
        : `${cat}.${slug || 'custom'}_${Date.now().toString(36).slice(-3)}`;

      this._registerSemanticInternal({
        id: resolvedSemId,
        legacyAliases: newSemanticDef.legacyAliases || [],
        name: newSemanticDef.name || label || fileName,
        description: newSemanticDef.description || 'User-registered semantic asset',
        category: cat,
        subcategory: newSemanticDef.subcategory || 'custom',
        keywords: Array.isArray(newSemanticDef.keywords)
          ? newSemanticDef.keywords
          : String(newSemanticDef.keywords || '').split(',').map((s) => s.trim()).filter(Boolean),
        defaultDimensions: {
          w: Number(newSemanticDef.w) || 1.0,
          h: Number(newSemanticDef.h) || 1.0,
        },
        anchor: newSemanticDef.anchor || { x: 0.5, y: 0.5, alignEdge: 'center' },
        placementConstraints: { minW: 0.25, minH: 0.25, maxW: 6.0, maxH: 6.0, allowResize: true },
        rotationBehaviour: { mode: 'continuous', step: 45, fineStep: 15 },
        attachment: newSemanticDef.attachment || 'free',
        compatibility: { components: newSemanticDef.components || ['map', 'card'] },
      });
    }

    const repId = representationId || `rep.user.${Date.now().toString(36)}-${sha256.slice(0, 6)}`;
    if (this.representations.has(repId)) {
      throw new Error(`Representation identifier collision: "${repId}" already exists.`);
    }

    const blobKey = `asset-${repId}`;
    platformStorage.storeBinaryArtworkSync(blobKey, bytes, mime);

    const format = mime === 'image/svg+xml' ? 'svg' : mime.replace('image/', '');
    const rep = this._registerRepresentationInternal({
      id: repId,
      semanticId: resolvedSemId,
      packId: targetPackId,
      drawingStyle: drawingStyle || 'custom',
      label: label || fileName,
      fileRef: `idb://${blobKey}`,
      format,
      intrinsicDimensions: intrinsic,
      sha256,
      provenance: {
        originalFilename: fileName,
        acquisitionDate: new Date().toISOString().slice(0, 10),
        originalPack: targetPackId,
        ...provenance,
      },
      licence,
      generationMeta: generationMeta ? { approvalStatus: 'generated-draft', ...generationMeta } : null,
    });

    const pack = this.packs.get(targetPackId);
    if (pack && !pack.previewSrc) {
      pack.previewSrc = this.getRepresentationUrl(rep);
    }

    this.persistUserState();
    return { ok: true, representation: rep, semanticAsset: this.semanticAssets.get(resolvedSemId), sha256 };
  }

  // ==================== PORTABLE ASSET PACK IMPORT & EXPORT (SECTION 11) ====================

  importPortableAssetPack(bundle, { conflictPolicy = 'error' } = {}) {
    if (!bundle || typeof bundle !== 'object') {
      throw new Error('Invalid asset pack bundle: expected JSON object.');
    }
    assertNoCredentialsInObject(bundle);
    if (bundle.format !== ASSET_PACK_FORMAT_VERSION) {
      throw new Error(`Unsupported asset pack format "${bundle.format}". Expected "${ASSET_PACK_FORMAT_VERSION}".`);
    }
    const packMeta = bundle.pack;
    if (!packMeta?.id || !packMeta?.name || !/^[a-z0-9._-]+$/i.test(packMeta.id)) {
      throw new Error('Invalid asset pack manifest: missing or malformed pack.id / pack.name.');
    }

    // Validate all archive file paths first (prevent unsafe extraction or traversal!)
    const files = bundle.files || {};
    for (const relPath of Object.keys(files)) {
      validateSafeArchivePath(relPath);
    }

    // Validate dependencies
    for (const depId of packMeta.dependencies || []) {
      if (!this.packs.has(depId)) {
        throw new Error(`Missing required asset pack dependency: "${depId}".`);
      }
    }

    // Handle pack identifier collisions deterministically
    if (this.packs.has(packMeta.id)) {
      const existing = this.packs.get(packMeta.id);
      if (existing.isBuiltin) {
        throw new Error(`Cannot overwrite built-in asset pack "${packMeta.id}".`);
      }
      if (conflictPolicy === 'error') {
        throw new Error(`Pack identifier collision: "${packMeta.id}" is already installed.`);
      }
      if (conflictPolicy === 'skip') {
        return { ok: true, skipped: true, pack: existing, importedRepresentations: 0, duplicateWarnings: [] };
      }
      // conflictPolicy === 'update' -> allow deterministic version/representation update
    }

    // Validate all representations and SVG payloads BEFORE committing any state
    const preparedReps = [];
    const duplicateWarnings = [];

    for (const repDef of bundle.representations || []) {
      if (!repDef?.id || !repDef?.semanticId || !repDef?.archivePath) {
        throw new Error('Malformed representation entry in pack manifest.');
      }
      const safePath = validateSafeArchivePath(repDef.archivePath);
      const fileEntry = files[safePath];
      if (!fileEntry) {
        throw new Error(`Pack manifest references missing archive file "${safePath}".`);
      }

      if (this.representations.has(repDef.id) && conflictPolicy === 'error') {
        throw new Error(`Representation ID collision: "${repDef.id}" already exists.`);
      }

      const mime = (fileEntry.mime || 'image/svg+xml').toLowerCase();
      let bytes;
      let intrinsic = repDef.intrinsicDimensions || { width: 128, height: 128 };

      if (mime === 'image/svg+xml') {
        const svgContent = fileEntry.encoding === 'base64'
          ? new TextDecoder().decode(dataUrlToBytes(`data:image/svg+xml;base64,${fileEntry.content}`).bytes)
          : String(fileEntry.content || '');
        const clean = sanitizeSvgMarkup(svgContent, intrinsic.width, intrinsic.height);
        bytes = new TextEncoder().encode(clean.sanitizedSvg);
        intrinsic = { width: clean.width, height: clean.height };
      } else if (['image/png', 'image/jpeg', 'image/webp'].includes(mime)) {
        const dUrl = fileEntry.content.startsWith('data:')
          ? fileEntry.content
          : `data:${mime};base64,${fileEntry.content}`;
        bytes = dataUrlToBytes(dUrl).bytes;
      } else {
        throw new Error(`Unsupported representation MIME type "${mime}" in "${safePath}".`);
      }

      const computedHash = computeSha256Hex(bytes);
      const dup = this.findDuplicateRepresentationByHash(computedHash);
      if (dup && dup.id !== repDef.id) {
        duplicateWarnings.push({
          importedRepId: repDef.id,
          duplicateOfRepId: dup.id,
          sha256: computedHash,
        });
      }

      preparedReps.push({ repDef, bytes, mime, sha256: computedHash, intrinsic });
    }

    // Commit Pack, Semantic Definitions & Representations atomically
    this._registerPackInternal({
      id: packMeta.id,
      name: packMeta.name,
      description: packMeta.description || '',
      author: packMeta.author || 'External Author',
      version: packMeta.version || '1.0.0',
      isBuiltin: false,
      enabled: true,
      source: 'imported-pack',
      categories: packMeta.categories || [],
      dependencies: packMeta.dependencies || [],
      compatibility: packMeta.compatibility || { components: ['map', 'card'] },
      licenceSummary: packMeta.licenceSummary || 'See pack representations',
      generationPlaybook: packMeta.generationPlaybook || null,
    });

    (bundle.semanticAssets || []).forEach((semDef) => {
      const existingSem = this.resolveSemanticId(semDef.id);
      if (!existingSem) {
        this._registerSemanticInternal(semDef);
      }
    });

    let previewUrl = null;
    preparedReps.forEach(({ repDef, bytes, mime, sha256, intrinsic }) => {
      const targetSemId = this.resolveSemanticId(repDef.semanticId) || repDef.semanticId;
      if (!this.semanticAssets.has(targetSemId)) {
        this._registerSemanticInternal({
          id: targetSemId,
          name: repDef.label || targetSemId,
          category: packMeta.categories?.[0] || 'furniture',
          defaultDimensions: { w: 1, h: 1 },
          compatibility: { components: ['map', 'card'] },
        });
      }
      const blobKey = `pack-${packMeta.id}-${repDef.id}`;
      const stored = platformStorage.storeBinaryArtworkSync(blobKey, bytes, mime);
      if (!previewUrl) previewUrl = stored.url;

      this._registerRepresentationInternal({
        id: repDef.id,
        semanticId: targetSemId,
        packId: packMeta.id,
        drawingStyle: repDef.drawingStyle || 'custom',
        label: repDef.label || repDef.id,
        fileRef: `idb://${blobKey}`,
        format: repDef.format || (mime === 'image/svg+xml' ? 'svg' : mime.replace('image/', '')),
        intrinsicDimensions: intrinsic,
        version: repDef.version || packMeta.version || '1.0.0',
        sha256,
        provenance: {
          originalPack: packMeta.id,
          ...repDef.provenance,
        },
        licence: repDef.licence || {},
        generationMeta: repDef.generationMeta || null,
      });
    });

    const pack = this.packs.get(packMeta.id);
    if (pack && previewUrl) pack.previewSrc = previewUrl;

    this.persistUserState();
    return {
      ok: true,
      pack,
      importedRepresentations: preparedReps.length,
      duplicateWarnings,
    };
  }

  exportPortableAssetPack(packId) {
    const pack = this.packs.get(packId);
    if (!pack) throw new Error(`Pack "${packId}" not found.`);

    const reps = Array.from(this.representations.values()).filter((r) => r.packId === packId);
    const files = {};
    const semIds = new Set();
    const exportedReps = [];

    reps.forEach((r) => {
      semIds.add(r.semanticId);
      const ext = r.format === 'svg' ? 'svg' : (r.format || 'png');
      const safeRelPath = `artwork/${r.id.replace(/[^a-zA-Z0-9._-]/g, '_')}.${ext}`;
      if (r.fileRef?.startsWith('idb://')) {
        const rec = platformStorage.getBinaryRecordSync(r.fileRef.slice('idb://'.length));
        if (rec) {
          if (rec.mime === 'image/svg+xml') {
            files[safeRelPath] = {
              mime: rec.mime,
              content: new TextDecoder().decode(rec.bytes),
              sha256: rec.sha256,
            };
          } else {
            const dUrl = bytesToDataUrl(rec.bytes, rec.mime);
            files[safeRelPath] = {
              mime: rec.mime,
              encoding: 'base64',
              content: dUrl.split(',')[1] || '',
              sha256: rec.sha256,
            };
          }
        }
      } else if (r.fileRef) {
        files[safeRelPath] = {
          mime: r.format === 'png' ? 'image/png' : 'image/svg+xml',
          externalRefNote: r.fileRef,
          content: `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" fill="#102a3a"/><text x="48" y="52" text-anchor="middle" fill="#f0d77a" font-size="10">${r.id}</text></svg>`,
          sha256: r.sha256,
        };
      }

      exportedReps.push({
        id: r.id,
        semanticId: r.semanticId,
        drawingStyle: r.drawingStyle,
        label: r.label,
        archivePath: safeRelPath,
        format: r.format,
        intrinsicDimensions: r.intrinsicDimensions,
        version: r.version,
        provenance: r.provenance,
        licence: r.licence,
        generationMeta: r.generationMeta,
      });
    });

    const semanticAssets = Array.from(semIds)
      .map((sid) => this.semanticAssets.get(sid))
      .filter(Boolean);

    const bundle = {
      format: ASSET_PACK_FORMAT_VERSION,
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      pack: {
        id: pack.id,
        name: pack.name,
        description: pack.description,
        author: pack.author,
        version: pack.version,
        categories: pack.categories,
        dependencies: pack.dependencies,
        licenceSummary: pack.licenceSummary,
      },
      files,
      semanticAssets,
      representations: exportedReps,
    };

    assertNoCredentialsInObject(bundle);
    return bundle;
  }

  // ==================== ASSET BILL OF MATERIALS (ABOM) FOUNDATION (SECTION 16) ====================

  generateProjectAbom({ maps = [], decks = [], cards = [], activeMapTheme = null, activeCardTheme = null } = {}) {
    const usedRepMap = new Map(); // repId -> { representation, usedIn: Set<string>, Advisories }
    const packDeps = new Set();

    const recordUsage = (semOrRepId, context, whereLabel) => {
      const res = this.resolveAssetRepresentation(semOrRepId, context);
      const rep = res.representation;
      if (!rep) return;
      if (!usedRepMap.has(rep.id)) {
        usedRepMap.set(rep.id, {
          representation: rep,
          semanticId: res.semanticId,
          pack: this.packs.get(rep.packId) || null,
          usedIn: new Set(),
          licenceSummary: summarizeLicenceStatus(rep),
          advisories: evaluateReleaseProfileAdvisories(rep, this.releaseProfiles),
        });
      }
      usedRepMap.get(rep.id).usedIn.add(whereLabel);
      packDeps.add(rep.packId);
      (this.packs.get(rep.packId)?.dependencies || []).forEach((d) => packDeps.add(d));
    };

    maps.forEach((m) => {
      const mapCtx = { documentOverrides: m.assetOverrides || {}, theme: activeMapTheme };
      (m.sceneObjects || []).forEach((o) => {
        recordUsage(o.assetId, { ...mapCtx, elementRepresentationId: o.representationId }, `Map: ${m.name}`);
      });
      (m.surfaceRegions || []).forEach((sr) => {
        recordUsage(sr.materialId, { ...mapCtx, elementRepresentationId: sr.representationId }, `Map Surface: ${m.name}`);
      });
    });

    decks.forEach((d) => {
      Object.entries(d.designPreset?.slotReplacements || {}).forEach(([, assetId]) => {
        if (assetId && assetId !== 'original-layers') {
          recordUsage(assetId, { theme: activeCardTheme }, `Deck: ${d.name}`);
        }
      });
    });

    cards.forEach((c) => {
      if (c.artAssetId) {
        recordUsage(c.artAssetId, { theme: activeCardTheme }, `Card: ${c.id}`);
      }
    });

    const projectUsedEntries = Array.from(usedRepMap.values()).map((entry) => ({
      repId: entry.representation.id,
      label: entry.representation.label,
      semanticId: entry.semanticId,
      packId: entry.representation.packId,
      packName: entry.pack?.name || entry.representation.packId,
      version: entry.representation.version,
      sha256: entry.representation.sha256,
      derivedFromRepId: entry.representation.provenance?.derivedFromRepId || null,
      originCategory: entry.representation.provenance?.originCategory || 'unknown',
      verificationStatus: entry.representation.provenance?.verificationStatus || 'unverified',
      spdxId: entry.representation.licence?.spdxId || 'UNVERIFIED',
      licenceBadge: entry.licenceSummary.badge,
      usedIn: Array.from(entry.usedIn),
      advisories: entry.advisories,
    }));

    return {
      generatedAt: new Date().toISOString(),
      releaseProfiles: [...this.releaseProfiles],
      libraryInstalledCount: this.representations.size,
      libraryPacksCount: this.packs.size,
      projectReferencedCount: projectUsedEntries.length,
      projectPackDependencies: Array.from(packDeps),
      advisoryCount: projectUsedEntries.reduce((sum, e) => sum + e.advisories.length, 0),
      entries: projectUsedEntries,
    };
  }
}

export const assetRegistry = new UniversalAssetRegistry();
