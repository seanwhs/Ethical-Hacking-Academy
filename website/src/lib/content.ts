/* License: MIT — Ethical Hacking Academy portal.
 * Content manifest loader with in-memory cache. Base URL respects VITE_BASE
 * (import.meta.env.BASE_URL) so sub-path hosting on GitHub Pages works. */

export interface ManifestDoc {
  id: string;
  path: string;    // relative to /content/
  title: string;
  kind: "book" | "lab" | "tutorial" | "guide" | "front";
  order: number;
}

export interface ManifestCollection {
  id: string;
  title: string;
  docs: ManifestDoc[];
}

export interface Manifest {
  version: 1;
  collections: ManifestCollection[];
  downloads: Array<{ name: string; path: string; size?: string; note?: string }>;
}

import { mdToPlainText, mdTitle, type Block, parseMarkdown } from "./md";
import type { SearchDoc } from "./search";

const BASE = `${import.meta.env.BASE_URL.replace(/\/$/, "")}/content`;

export interface LoadedDoc {
  doc: ManifestDoc;
  collection: ManifestCollection;
  raw: string;
  blocks: Block[];
  text: string;
}

const manifestCache: { data?: Manifest } = {};
const docCache = new Map<string, LoadedDoc>();

export async function loadManifest(): Promise<Manifest> {
  if (manifestCache.data) return manifestCache.data;
  const res = await fetch(`${BASE}/manifest.json`);
  if (!res.ok) throw new Error(`manifest fetch failed: ${res.status}`);
  manifestCache.data = (await res.json()) as Manifest;
  return manifestCache.data;
}

export async function loadDoc(docId: string): Promise<LoadedDoc> {
  const cached = docCache.get(docId);
  if (cached) return cached;
  const manifest = await loadManifest();
  for (const collection of manifest.collections) {
    const doc = collection.docs.find((d) => d.id === docId);
    if (doc) {
      const res = await fetch(`${BASE}/${doc.path}`);
      if (!res.ok) throw new Error(`doc fetch failed: ${doc.path}`);
      const raw = await res.text();
      const loaded: LoadedDoc = {
        doc, collection, raw,
        blocks: parseMarkdown(raw, `${BASE}`.replace(/\/content$/, "/content")),
        text: mdToPlainText(raw),
      };
      docCache.set(docId, loaded);
      return loaded;
    }
  }
  throw new RangeError(`unknown doc: ${docId}`);
}

/** Build the search index from the manifest (fetches every doc once). */
export async function buildSearchIndex(): Promise<SearchDoc[]> {
  const manifest = await loadManifest();
  const docs: SearchDoc[] = [];
  for (const collection of manifest.collections) {
    for (const doc of collection.docs) {
      try {
        const res = await fetch(`${BASE}/${doc.path}`);
        const raw = await res.text();
        docs.push({
          id: doc.id,
          collection: collection.id,
          title: doc.title || mdTitle(raw),
          text: `${doc.title}\n${mdToPlainText(raw)}`,
        });
      } catch { /* skip unreadable docs */ }
    }
  }
  return docs;
}

export function docHref(doc: ManifestDoc): string {
  return `/read/${doc.id}`;
}
