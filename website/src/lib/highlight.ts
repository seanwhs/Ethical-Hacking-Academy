/* License: MIT — Ethical Hacking Academy portal.
 * Tiny syntax highlighter for the reader's code blocks. Hand-rolled on purpose:
 * zero dependencies, deterministic output, and unit-tested token boundaries.
 * Supports ts/js, bash, json, python, and text (plain). Produces HTML spans —
 * the input is HTML-escaped FIRST so this is safe by construction. */

export type Lang = "ts" | "js" | "bash" | "json" | "python" | "text";

export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const KEYWORDS_TS = new Set([
  "abstract", "any", "as", "async", "await", "boolean", "break", "case", "catch", "class", "const",
  "continue", "declare", "default", "do", "else", "enum", "export", "extends", "false", "finally",
  "for", "from", "function", "if", "implements", "import", "in", "instanceof", "interface", "let",
  "new", "null", "number", "of", "private", "protected", "public", "readonly", "return", "satisfies",
  "static", "string", "super", "switch", "this", "throw", "true", "try", "type", "typeof", "undefined",
  "unknown", "void", "while", "yield",
]);
const KEYWORDS_BASH = new Set([
  "if", "then", "else", "elif", "fi", "for", "in", "do", "done", "while", "case", "esac", "function",
  "export", "return", "local", "echo", "cd", "sudo", "npm", "npx", "node", "git", "grep", "curl", "cp", "mv", "rm", "mkdir",
]);
const KEYWORDS_PY = new Set([
  "and", "as", "assert", "async", "await", "break", "class", "continue", "def", "del", "elif", "else",
  "except", "False", "finally", "for", "from", "global", "if", "import", "in", "is", "lambda", "None",
  "not", "or", "pass", "raise", "return", "True", "try", "while", "with", "yield", "print",
]);

function span(cls: string, escaped: string): string {
  return `<span class="${cls}">${escaped}</span>`;
}

/** Tokenize a single line of already-escaped code. */
function highlightLine(line: string, lang: Lang): string {
  if (lang === "text") return line;
  // comment handling: whole-line and trailing comments (marker outside strings)
  const marker = lang === "python" || lang === "bash" ? "#" : lang === "ts" || lang === "js" || lang === "json" ? "//" : null;
  if (marker) {
    const idx = line.indexOf(marker);
    if (idx === 0) return span("tok-com", line);
    if (idx > 0) return highlightLine(line.slice(0, idx), lang) + span("tok-com", line.slice(idx));
  }

  const parts: string[] = [];
  // strings (double, single, backtick) — escaped quotes became &quot;? No: we escape only &<> so quotes stay literal.
  const re = /(&quot;|")(?:[^"\\]|\\.)*("|$)|'(?:[^'\\]|\\.)*('|$)|`(?:[^`\\]|\\.)*(`|$)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  const segments: Array<{ text: string; cls: string | null }> = [];
  while ((m = re.exec(line)) !== null) {
    if (m.index > last) segments.push({ text: line.slice(last, m.index), cls: null });
    segments.push({ text: m[0], cls: "tok-str" });
    last = m.index + m[0].length;
  }
  if (last < line.length) segments.push({ text: line.slice(last), cls: null });

  for (const seg of segments) {
    if (seg.cls) { parts.push(span(seg.cls, seg.text)); continue; }
    // keywords and numbers in non-string segments
    const wordRe = /[A-Za-z_$][A-Za-z0-9_$]*|\d+(\.\d+)?/g;
    let l2 = 0;
    let w: RegExpExecArray | null;
    const kws = lang === "python" ? KEYWORDS_PY : lang === "bash" ? KEYWORDS_BASH : KEYWORDS_TS;
    while ((w = wordRe.exec(seg.text)) !== null) {
      if (w.index > l2) parts.push(seg.text.slice(l2, w.index));
      const tok = w[0];
      if (kws.has(tok)) parts.push(span("tok-kw", tok));
      else if (/^\d+(\.\d+)?$/.test(tok)) parts.push(span("tok-num", tok));
      else if (seg.text[w.index + tok.length] === "(") parts.push(span("tok-fn", tok));
      else parts.push(tok);
      l2 = w.index + tok.length;
    }
    if (l2 < seg.text.length) parts.push(seg.text.slice(l2));
  }
  return parts.join("");
}

export function highlight(code: string, lang: Lang): string {
  const escaped = escapeHtml(code);
  return escaped.split("\n").map((line) => highlightLine(line, lang)).join("\n");
}

export function langFromFence(info: string): Lang {
  const l = info.trim().toLowerCase();
  if (l === "ts" || l === "typescript" || l === "tsx") return "ts";
  if (l === "js" || l === "javascript") return "js";
  if (l === "bash" || l === "sh" || l === "shell" || l === "console") return "bash";
  if (l === "json") return "json";
  if (l === "python" || l === "py") return "python";
  if (l === "yara") return "text"; // keeps # comments readable without noise
  return "text";
}
