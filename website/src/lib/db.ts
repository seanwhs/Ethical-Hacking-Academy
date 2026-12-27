/* License: MIT — Ethical Hacking Academy portal.
 * IndexedDB wrapper for the Dynamic Content Uploader: books, docs, comics,
 * videos, slides, guides, stories. MIME + size validation, safe removal,
 * JSON manifest export/import. The db handle is injectable for tests. */

export const ACCEPTED_MIME = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/markdown",
  "text/plain",
  "text/html",
  "application/json",
  "image/png",
  "image/jpeg",
  "image/webp",
  "video/mp4",
  "video/webm",
] as const;

export const MAX_BYTES = 200 * 1024 * 1024; // 200 MB per file

export interface StoredItem {
  id: string;
  name: string;
  mime: string;
  size: number;
  kind: string; // book | doc | comic | video | slide | guide | story | data
  addedAt: string;
  blob: Blob;
}

export interface ValidationError { name: string; reason: string }

export function kindFromMime(mime: string, name: string): string {
  if (mime === "application/pdf") return name.toLowerCase().includes("work") ? "guide" : "book";
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("image/")) return name.toLowerCase().includes("comic") ? "comic" : "doc";
  if (mime.includes("presentation")) return "slide";
  if (mime.includes("word") || mime === "text/markdown" || mime === "text/plain" || mime === "text/html") return "doc";
  if (mime.includes("spreadsheet") || mime === "application/json") return "data";
  return "doc";
}

export function validateFile(name: string, mime: string, size: number): ValidationError | null {
  if (!name || name.trim().length === 0) return { name, reason: "file name is empty" };
  const okMime = (ACCEPTED_MIME as readonly string[]).includes(mime) ||
    /text\/markdown/.test(mime) ||
    /\.(md|markdown)$/i.test(name);
  if (!okMime) return { name, reason: `unsupported type: ${mime || "unknown"}` };
  if (size > MAX_BYTES) return { name, reason: `file exceeds 200 MB limit (${Math.round(size / 1048576)} MB)` };
  if (size === 0) return { name, reason: "file is empty" };
  return null;
}

export interface UploaderDb {
  add(item: Omit<StoredItem, "id" | "addedAt" | "kind"> & { kind?: string }): Promise<StoredItem>;
  list(): Promise<StoredItem[]>;
  get(id: string): Promise<StoredItem | undefined>;
  remove(id: string): Promise<void>;
  clear(): Promise<void>;
}

export function openDb(indexedDBFactory: IDBFactory = indexedDB): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDBFactory.open("eha-uploader", 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("items")) {
        const store = db.createObjectStore("items", { keyPath: "id" });
        store.createIndex("addedAt", "addedAt");
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("indexedDB open failed"));
  });
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("transaction failed"));
    tx.onabort = () => reject(tx.error ?? new Error("transaction aborted"));
  });
}

export async function createUploaderDb(indexedDBFactory: IDBFactory = indexedDB): Promise<UploaderDb> {
  const db = await openDb(indexedDBFactory);
  const run = async <T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T> | void): Promise<T> => {
    const tx = db.transaction("items", mode);
    const store = tx.objectStore("items");
    const request = fn(store) as IDBRequest<T> | undefined;
    await txDone(tx);
    return (request !== undefined ? request.result : (undefined as unknown)) as T;
  };
  return {
    async add(item) {
      const validation = validateFile(item.name, item.mime, item.size);
      if (validation) throw new RangeError(validation.reason);
      const full: StoredItem = {
        ...item,
        kind: item.kind ?? kindFromMime(item.mime, item.name),
        id: `up_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
        addedAt: new Date().toISOString(),
      };
      await run("readwrite", (store) => store.put(full));
      return full;
    },
    async list() {
      return run<StoredItem[]>("readonly", (store) => store.getAll() as IDBRequest<StoredItem[]>);
    },
    async get(id) {
      return run<StoredItem | undefined>("readonly", (store) => store.get(id) as IDBRequest<StoredItem | undefined>);
    },
    async remove(id) {
      await run("readwrite", (store) => { store.delete(id); });
    },
    async clear() {
      await run("readwrite", (store) => { store.clear(); });
    },
  };
}

/** Manifest (metadata only, no blobs) export/import for the uploader. */
export interface ManifestEntry {
  id: string; name: string; mime: string; size: number; kind: string; addedAt: string;
}

export function exportManifest(items: readonly StoredItem[]): string {
  const entries: ManifestEntry[] = items.map(({ blob: _blob, ...meta }) => meta);
  return JSON.stringify({ version: 1, items: entries }, null, 2);
}

export function parseManifest(json: string): ManifestEntry[] {
  const raw = JSON.parse(json) as { version?: number; items?: unknown };
  if (raw?.version !== 1 || !Array.isArray(raw.items)) throw new RangeError("manifest: expected {version:1, items:[...]}");
  return raw.items.filter((it): it is ManifestEntry => {
    const e = it as Partial<ManifestEntry>;
    return typeof e.id === "string" && typeof e.name === "string" && typeof e.mime === "string";
  });
}
