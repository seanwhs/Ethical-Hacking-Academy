/* License: MIT — Ethical Hacking Academy portal.
 * Search over the content manifest: tokenized, rank-light, deterministic. */

export interface SearchDoc {
  id: string;          // e.g. main-book/ch-01
  collection: string;  // main-book | workbook | tutorials | guides
  title: string;
  text: string;        // plain-text content
}

export interface SearchHit {
  id: string;
  collection: string;
  title: string;
  score: number;
  snippets: string[]; // up to 3 matched fragments
}

export function tokenize(q: string): string[] {
  return q.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
}

export function searchDocs(docs: readonly SearchDoc[], query: string, limit = 12): SearchHit[] {
  const terms = tokenize(query);
  if (terms.length === 0) return [];
  const hits: SearchHit[] = [];
  for (const doc of docs) {
    const lower = doc.text.toLowerCase();
    let score = 0;
    const snippets: string[] = [];
    for (const t of terms) {
      const count = lower.split(t).length - 1;
      if (count === 0) { score = -1; break; } // all terms must match
      score += count + (doc.title.toLowerCase().includes(t) ? 5 : 0);
      const idx = lower.indexOf(t);
      if (idx >= 0 && snippets.length < 3) {
        const start = Math.max(0, idx - 40);
        snippets.push((start > 0 ? "…" : "") + doc.text.slice(start, idx + t.length + 60).trim() + "…");
      }
    }
    if (score > 0) hits.push({ id: doc.id, collection: doc.collection, title: doc.title, score, snippets });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}
