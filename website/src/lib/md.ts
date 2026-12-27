/* License: MIT — Ethical Hacking Academy portal.
 * Minimal Markdown parser for the book dialect. Supports: headings 1-4,
 * paragraphs, bold/italic/inline-code, fenced code, GFM tables, bullet and
 * numbered lists, images with captions, ::: callout directives
 * (keyconcept / pitfall / rigor / misconception). Returns a typed block list
 * so React can render without dangerouslySetInnerHTML outside code/highlight. */

import { highlight, langFromFence, type Lang } from "./highlight";

export type CalloutKind = "keyconcept" | "pitfall" | "rigor" | "misconception";

export interface HeadingBlock { kind: "heading"; level: 1 | 2 | 3 | 4; text: string }
export interface ParaBlock { kind: "para"; runs: InlineRun[] }
export interface CodeBlock { kind: "code"; lang: Lang; html: string; raw: string }
export interface ListBlock { kind: "list"; ordered: boolean; items: InlineRun[][] }
export interface TableBlock { kind: "table"; header: string[]; rows: string[][] }
export interface ImageBlock { kind: "image"; src: string; alt: string }
export interface CalloutBlock { kind: "callout"; callout: CalloutKind; title: string; runs: InlineRun[] }
export type Block =
  | HeadingBlock | ParaBlock | CodeBlock | ListBlock | TableBlock | ImageBlock | CalloutBlock;

export type InlineRun = { t: "text"; v: string } | { t: "bold"; v: string } | { t: "italic"; v: string } | { t: "code"; v: string };

export function parseInline(line: string): InlineRun[] {
  const runs: InlineRun[] = [];
  const re = /(\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line)) !== null) {
    if (m.index > last) runs.push({ t: "text", v: line.slice(last, m.index) });
    if (m[2] !== undefined) runs.push({ t: "bold", v: m[2] });
    else if (m[3] !== undefined) runs.push({ t: "italic", v: m[3] });
    else if (m[4] !== undefined) runs.push({ t: "code", v: m[4] });
    last = m.index + m[0].length;
  }
  if (last < line.length) runs.push({ t: "text", v: line.slice(last) });
  return runs;
}

function resolveImageUrl(rel: string, baseUrl: string): string {
  // images live at <contentRoot>/figures/*; docs live at <contentRoot>/<collection>/<doc>.md
  const base = baseUrl.replace(/\/$/, "");
  const relPath = rel.replace(/^\.\//, "");
  return rel.startsWith("http") ? rel : `${base}/${relPath}`;
}

export function parseMarkdown(src: string, imageBase = "/content"): Block[] {
  const lines = src.split(/\r?\n/);
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i] ?? "";
    if (/^\s*$/.test(line) || /^---\s*$/.test(line)) { i++; continue; }

    const img = line.match(/^!\[([^\]]*)\]\(([^)]+)\)\s*$/);
    if (img && img[1] !== undefined && img[2] !== undefined) {
      blocks.push({ kind: "image", src: resolveImageUrl(img[2], imageBase), alt: img[1] });
      i++; continue;
    }

    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h && h[1] !== undefined && h[2] !== undefined) {
      blocks.push({ kind: "heading", level: h[1].length as 1 | 2 | 3 | 4, text: h[2].trim() });
      i++; continue;
    }

    const dir = line.match(/^:::(\w+)(?:\s+(.*))?$/);
    if (dir && dir[1] !== undefined) {
      const kind = dir[1] as CalloutKind;
      const title = (dir[2] ?? "").trim();
      const buf: string[] = [];
      i++;
      while (i < lines.length && !/^:::\s*$/.test(lines[i] ?? "")) { buf.push(lines[i] ?? ""); i++; }
      i++;
      const runs = parseInline(buf.join(" ").replace(/\s+/g, " ").trim());
      blocks.push({ kind: "callout", callout: kind, title, runs });
      continue;
    }

    if (/^```/.test(line)) {
      i++;
      const codeLines: string[] = [];
      while (i < lines.length && !/^```/.test(lines[i] ?? "")) { codeLines.push(lines[i] ?? ""); i++; }
      i++;
      const info = line.replace(/^```/, "").trim();
      const lang = langFromFence(info);
      blocks.push({ kind: "code", lang, html: highlight(codeLines.join("\n"), lang), raw: codeLines.join("\n") });
      continue;
    }

    if (/^\|/.test(line)) {
      const tbl: string[][] = [];
      while (i < lines.length && /^\|/.test(lines[i] ?? "")) {
        const cells = (lines[i] ?? "").replace(/^\|/, "").replace(/\|\s*$/, "").split("|").map((c) => c.trim());
        tbl.push(cells);
        i++;
      }
      const header = tbl[0] ?? [];
      const rows = tbl.slice(2).filter((r) => r.length > 0);
      blocks.push({ kind: "table", header, rows });
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: InlineRun[][] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i] ?? "")) {
        items.push(parseInline((lines[i] ?? "").replace(/^\d+\.\s+/, "").trim()));
        i++;
      }
      blocks.push({ kind: "list", ordered: true, items });
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items: InlineRun[][] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i] ?? "")) {
        items.push(parseInline((lines[i] ?? "").replace(/^[-*]\s+/, "").trim()));
        i++;
      }
      blocks.push({ kind: "list", ordered: false, items });
      continue;
    }

    // paragraph: join until blank or new block
    const buf: string[] = [line.trim()];
    i++;
    while (
      i < lines.length && (lines[i] ?? "") !== "" &&
      !/^(#{1,4}\s|:::|```|\||!\[|[-*]\s|\d+\.\s)/.test(lines[i] ?? "")
    ) {
      buf.push((lines[i] ?? "").trim());
      i++;
    }
    blocks.push({ kind: "para", runs: parseInline(buf.join(" ")) });
  }
  return blocks;
}

/** Plain-text extraction for search indexing. */
export function mdToPlainText(src: string): string {
  return src
    .replace(/^:::(\w+)(?:\s+(.*))?$/gm, (_m, _k, t) => t ?? "")
    .replace(/^:::\s*$/gm, "")
    .replace(/^#{1,4}\s+/gm, "")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/[*`>|]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Extract the first heading as the document title. */
export function mdTitle(src: string): string {
  const m = src.match(/^#\s+(.+)$/m);
  return m && m[1] !== undefined ? m[1].replace(/^\d+\.\s*/, "").trim() : "Untitled";
}
