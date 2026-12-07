// Platform-Independent Storage & Binary Artwork Service (Phase 3.3 Stage I)
// Decouples large binary/SVG artwork storage (IndexedDB in browser; pluggable filesystem
// adapter for future Tauri desktop builds) from lightweight JSON metadata persistence,
// provides synchronous FIPS 180-4 SHA-256 hashing for ABOM deduplication, and supports
// an isolated in-memory workspace mode for non-destructive automated diagnostics.

const IDB_NAME = 'retrofitStudio.platform.v1';
const IDB_VERSION = 1;
const BLOB_STORE = 'artworkBlobs';
const CREDENTIAL_KEY_PATTERN = /(api[_-]?key|secret|access[_-]?token|auth[_-]?token|password|private[_-]?key|credential)/i;

// ==================== DETERMINISTIC SYNCHRONOUS SHA-256 ====================

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(x, n) {
  return (x >>> n) | (x << (32 - n));
}

export function computeSha256Hex(input) {
  let bytes;
  if (typeof input === 'string') {
    bytes = new TextEncoder().encode(input);
  } else if (input instanceof Uint8Array) {
    bytes = input;
  } else if (input instanceof ArrayBuffer) {
    bytes = new Uint8Array(input);
  } else {
    bytes = new TextEncoder().encode(String(input ?? ''));
  }

  const bitLenHi = Math.floor((bytes.length * 8) / 0x100000000);
  const bitLenLo = (bytes.length * 8) >>> 0;
  const paddedLen = (((bytes.length + 9 + 63) >> 6) << 6);
  const buf = new Uint8Array(paddedLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const dv = new DataView(buf.buffer);
  dv.setUint32(paddedLen - 8, bitLenHi, false);
  dv.setUint32(paddedLen - 4, bitLenLo, false);

  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = new Uint32Array(64);

  for (let off = 0; off < paddedLen; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((v) => v.toString(16).padStart(8, '0'))
    .join('');
}

export function dataUrlToBytes(dataUrl) {
  const m = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(dataUrl || '');
  if (!m) return { mime: 'application/octet-stream', bytes: new Uint8Array(0) };
  const mime = m[1] || 'application/octet-stream';
  const isBase64 = Boolean(m[2]);
  const body = m[3] || '';
  if (isBase64) {
    const binStr = atob(body);
    const out = new Uint8Array(binStr.length);
    for (let i = 0; i < binStr.length; i++) out[i] = binStr.charCodeAt(i);
    return { mime, bytes: out };
  }
  return { mime, bytes: new TextEncoder().encode(decodeURIComponent(body)) };
}

export function bytesToDataUrl(bytes, mime = 'application/octet-stream') {
  if (mime === 'image/svg+xml') {
    const svgStr = new TextDecoder().decode(bytes);
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgStr)}`;
  }
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return `data:${mime};base64,${btoa(bin)}`;
}

/**
 * Recursively strips or rejects any accidental credential fields before persisting
 * or exporting manifests (Section 31 security rule).
 */
export function assertNoCredentialsInObject(obj, path = 'root') {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    obj.forEach((item, idx) => assertNoCredentialsInObject(item, `${path}[${idx}]`));
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    if (CREDENTIAL_KEY_PATTERN.test(k) && v) {
      throw new Error(`Security violation: credential field "${path}.${k}" must never be stored or exported.`);
    }
    if (v && typeof v === 'object') {
      assertNoCredentialsInObject(v, `${path}.${k}`);
    }
  }
}

// ==================== STORAGE ADAPTERS (BROWSER + INDEXEDDB + ISOLATED TEST MODE) ====================

let isolatedMode = false;
const isolatedMetaMap = new Map();
const isolatedBinaryMap = new Map();

// Live synchronous cache for rendering URLs (`idb://key` -> `blob:...` or `data:...`)
const memoryBinaryCache = new Map(); // blobKey -> { bytes: Uint8Array, mime: string, url: string, sha256: string }

let idbPromise = null;

function openBrowserIndexedDb() {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (idbPromise) return idbPromise;
  idbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(BLOB_STORE)) {
          db.createObjectStore(BLOB_STORE, { keyPath: 'key' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return idbPromise;
}

class BrowserPlatformStorageService {
  constructor() {
    this.customAdapter = null;
    this.hydrated = false;
  }

  registerNativeAdapter(adapter) {
    this.customAdapter = adapter;
  }

  setIsolatedMode(enabled) {
    isolatedMode = Boolean(enabled);
    if (!isolatedMode) {
      isolatedMetaMap.clear();
      isolatedBinaryMap.forEach((entry) => {
        if (entry.url && entry.url.startsWith('blob:')) {
          try { URL.revokeObjectURL(entry.url); } catch { /* ignore */ }
        }
      });
      isolatedBinaryMap.clear();
    }
  }

  isIsolatedMode() {
    return isolatedMode;
  }

  readJson(key, fallback = null) {
    if (isolatedMode) {
      return isolatedMetaMap.has(key) ? JSON.parse(isolatedMetaMap.get(key)) : fallback;
    }
    if (this.customAdapter?.readJson) {
      return this.customAdapter.readJson(key, fallback);
    }
    if (typeof localStorage === 'undefined') return fallback;
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  writeJson(key, value) {
    assertNoCredentialsInObject(value);
    const serialized = JSON.stringify(value);
    if (isolatedMode) {
      isolatedMetaMap.set(key, serialized);
      return true;
    }
    if (this.customAdapter?.writeJson) {
      return this.customAdapter.writeJson(key, value);
    }
    if (typeof localStorage === 'undefined') return false;
    try {
      localStorage.setItem(key, serialized);
      return true;
    } catch {
      return false;
    }
  }

  removeJson(key) {
    if (isolatedMode) {
      isolatedMetaMap.delete(key);
      return true;
    }
    if (this.customAdapter?.removeJson) {
      return this.customAdapter.removeJson(key);
    }
    if (typeof localStorage === 'undefined') return false;
    try {
      localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Stores binary artwork in IndexedDB (never as huge base64 blobs in localStorage!)
   * while caching an immediate ObjectURL / DataURL in memory for synchronous 2D canvas draws.
   */
  async storeBinaryArtwork(blobKey, bytesOrString, mime = 'image/svg+xml') {
    const bytes =
      typeof bytesOrString === 'string'
        ? new TextEncoder().encode(bytesOrString)
        : (bytesOrString instanceof Uint8Array ? bytesOrString : new Uint8Array(bytesOrString));
    const sha256 = computeSha256Hex(bytes);
    let url;
    if (typeof URL !== 'undefined' && typeof Blob !== 'undefined' && mime !== 'image/svg+xml') {
      url = URL.createObjectURL(new Blob([bytes], { type: mime }));
    } else {
      // DataURL for SVG guarantees synchronous decode dimensions across all browsers including Firefox
      url = bytesToDataUrl(bytes, mime);
    }

    const record = { key: blobKey, bytes, mime, url, sha256, byteLength: bytes.byteLength };
    if (isolatedMode) {
      isolatedBinaryMap.set(blobKey, record);
      return record;
    }

    memoryBinaryCache.set(blobKey, record);

    if (this.customAdapter?.storeBinary) {
      await this.customAdapter.storeBinary(blobKey, bytes, mime, sha256);
      return record;
    }

    const db = await openBrowserIndexedDb();
    if (db) {
      await new Promise((resolve) => {
        try {
          const tx = db.transaction(BLOB_STORE, 'readwrite');
          tx.objectStore(BLOB_STORE).put({ key: blobKey, bytes, mime, sha256, savedAt: Date.now() });
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch {
          resolve(false);
        }
      });
    }
    return record;
  }

  /**
   * Synchronous in-memory cache registration + background IndexedDB persistence.
   */
  storeBinaryArtworkSync(blobKey, bytesOrString, mime = 'image/svg+xml') {
    const bytes =
      typeof bytesOrString === 'string'
        ? new TextEncoder().encode(bytesOrString)
        : (bytesOrString instanceof Uint8Array ? bytesOrString : new Uint8Array(bytesOrString));
    const sha256 = computeSha256Hex(bytes);
    const url = bytesToDataUrl(bytes, mime);
    const record = { key: blobKey, bytes, mime, url, sha256, byteLength: bytes.byteLength };

    if (isolatedMode) {
      isolatedBinaryMap.set(blobKey, record);
      return record;
    }

    memoryBinaryCache.set(blobKey, record);
    // Persist asynchronously to IndexedDB without blocking caller
    openBrowserIndexedDb().then((db) => {
      if (!db) return;
      try {
        const tx = db.transaction(BLOB_STORE, 'readwrite');
        tx.objectStore(BLOB_STORE).put({ key: blobKey, bytes, mime, sha256, savedAt: Date.now() });
      } catch {
        // Ignore IDB quota/unavailable warning
      }
    });
    return record;
  }

  getBinaryRecordSync(blobKey) {
    if (isolatedMode && isolatedBinaryMap.has(blobKey)) {
      return isolatedBinaryMap.get(blobKey);
    }
    return memoryBinaryCache.get(blobKey) || null;
  }

  resolveFileRefUrlSync(fileRef) {
    if (!fileRef) return null;
    if (fileRef.startsWith('idb://')) {
      const key = fileRef.slice('idb://'.length);
      const rec = this.getBinaryRecordSync(key);
      return rec ? rec.url : null;
    }
    return fileRef;
  }

  exportBinaryAsDataUrl(blobKey) {
    const rec = this.getBinaryRecordSync(blobKey);
    if (!rec) return null;
    return bytesToDataUrl(rec.bytes, rec.mime);
  }

  async deleteBinaryArtwork(blobKey) {
    if (isolatedMode) {
      isolatedBinaryMap.delete(blobKey);
      return;
    }
    const existing = memoryBinaryCache.get(blobKey);
    if (existing?.url?.startsWith('blob:')) {
      try { URL.revokeObjectURL(existing.url); } catch { /* ignore */ }
    }
    memoryBinaryCache.delete(blobKey);
    const db = await openBrowserIndexedDb();
    if (db) {
      await new Promise((resolve) => {
        try {
          const tx = db.transaction(BLOB_STORE, 'readwrite');
          tx.objectStore(BLOB_STORE).delete(blobKey);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch {
          resolve(false);
        }
      });
    }
  }

  async hydrateFromIndexedDb(onHydrated) {
    if (this.hydrated) return;
    const db = await openBrowserIndexedDb();
    if (!db) {
      this.hydrated = true;
      return;
    }
    await new Promise((resolve) => {
      try {
        const tx = db.transaction(BLOB_STORE, 'readonly');
        const req = tx.objectStore(BLOB_STORE).getAll();
        req.onsuccess = () => {
          const rows = Array.isArray(req.result) ? req.result : [];
          rows.forEach((row) => {
            if (!row?.key || memoryBinaryCache.has(row.key)) return;
            const bytes = row.bytes instanceof Uint8Array ? row.bytes : new Uint8Array(row.bytes || []);
            const mime = row.mime || 'application/octet-stream';
            const url = bytesToDataUrl(bytes, mime);
            memoryBinaryCache.set(row.key, {
              key: row.key,
              bytes,
              mime,
              url,
              sha256: row.sha256 || computeSha256Hex(bytes),
              byteLength: bytes.byteLength,
            });
          });
          this.hydrated = true;
          if (rows.length > 0 && onHydrated) onHydrated(rows.length);
          resolve();
        };
        req.onerror = () => {
          this.hydrated = true;
          resolve();
        };
      } catch {
        this.hydrated = true;
        resolve();
      }
    });
  }
}

export const platformStorage = new BrowserPlatformStorageService();


/**
 * Validates and sanitises an SVG string.
 * Rejects executable scripts, event handlers, foreignObject, and unsafe external URLs.
 */
export function sanitizeSvgMarkup(svgText, fallbackWidth = 1440, fallbackHeight = 1080) {
  if (typeof svgText !== 'string' || !svgText.includes('<svg')) {
    throw new Error('Invalid SVG: missing <svg> root element.');
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgText, 'image/svg+xml');
  if (doc.querySelector('parsererror')) {
    throw new Error('Invalid SVG: XML parser error.');
  }
  const root = doc.documentElement;
  if (!root || root.tagName.toLowerCase() !== 'svg') {
    throw new Error('Invalid SVG: root element is not <svg>.');
  }

  const forbiddenTags = new Set(['script', 'foreignobject', 'iframe', 'object', 'embed']);
  const allElements = [root, ...Array.from(root.querySelectorAll('*'))];
  for (const el of allElements) {
    const tagLower = (el.localName || el.tagName || '').toLowerCase();
    if (forbiddenTags.has(tagLower)) {
      throw new Error(`Unsafe SVG rejected: <${el.localName || el.tagName}> elements are not permitted.`);
    }
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim();
      if (name.startsWith('on')) {
        throw new Error(`Unsafe SVG rejected: event attribute "${attr.name}" is not permitted.`);
      }
      if (name === 'href' || name === 'xlink:href' || name === 'src') {
        if (/^javascript:/i.test(val) || /^https?:/i.test(val) || /^\/\//.test(val)) {
          throw new Error(`Unsafe SVG rejected: external or executable reference "${val}".`);
        }
      }
      if (name === 'style' && (/javascript:/i.test(val) || /url\(\s*['"]?https?:/i.test(val))) {
        throw new Error('Unsafe SVG rejected: external URL or script in style attribute.');
      }
    }
  }

  if (!root.getAttribute('xmlns')) {
    root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  }
  const vb = root.getAttribute('viewBox');
  if (!root.getAttribute('width') || !root.getAttribute('height')) {
    if (vb) {
      const parts = vb.trim().split(/[\s,]+/).map(Number);
      if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
        if (!root.getAttribute('width')) root.setAttribute('width', String(parts[2]));
        if (!root.getAttribute('height')) root.setAttribute('height', String(parts[3]));
      }
    }
    if (!root.getAttribute('width')) root.setAttribute('width', String(fallbackWidth));
    if (!root.getAttribute('height')) root.setAttribute('height', String(fallbackHeight));
  }

  const serializer = new XMLSerializer();
  return {
    sanitizedSvg: serializer.serializeToString(root),
    width: parseFloat(root.getAttribute('width')) || fallbackWidth,
    height: parseFloat(root.getAttribute('height')) || fallbackHeight,
  };
}
