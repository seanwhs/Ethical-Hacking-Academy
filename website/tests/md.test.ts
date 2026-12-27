// License: MIT — Ethical Hacking Academy portal tests.
import { describe, expect, it } from "vitest";
import { parseMarkdown, mdToPlainText, mdTitle } from "@/lib/md";
import { highlight, langFromFence, escapeHtml } from "@/lib/highlight";

describe("parseMarkdown", () => {
  it("parses headings, paragraphs, and inline runs", () => {
    const blocks = parseMarkdown("# Title\n\nHello **world** and *stars* with `code`.");
    expect(blocks[0]).toMatchObject({ kind: "heading", level: 1, text: "Title" });
    const para = blocks[1]!;
    expect(para.kind).toBe("para");
    if (para.kind === "para") {
      expect(para.runs).toEqual([
        { t: "text", v: "Hello " },
        { t: "bold", v: "world" },
        { t: "text", v: " and " },
        { t: "italic", v: "stars" },
        { t: "text", v: " with " },
        { t: "code", v: "code" },
        { t: "text", v: "." },
      ]);
    }
  });

  it("parses callout directives with titles", () => {
    const blocks = parseMarkdown(":::rigor Applied (Simulation)\nDo the thing.\n:::");
    expect(blocks).toHaveLength(1);
    const b = blocks[0]!;
    expect(b.kind).toBe("callout");
    if (b.kind === "callout") {
      expect(b.callout).toBe("rigor");
      expect(b.title).toBe("Applied (Simulation)");
    }
  });

  it("parses GFM tables with header and separator skip", () => {
    const md = "| A | B |\n| --- | --- |\n| 1 | 2 |\n| 3 | 4 |";
    const blocks = parseMarkdown(md);
    expect(blocks).toHaveLength(1);
    if (blocks[0]?.kind === "table") {
      expect(blocks[0].header).toEqual(["A", "B"]);
      expect(blocks[0].rows).toEqual([["1", "2"], ["3", "4"]]);
    } else throw new Error("expected table");
  });

  it("parses fenced code with language", () => {
    const blocks = parseMarkdown("```bash\nnmap -sn 10.0.5.0/24\n```");
    if (blocks[0]?.kind !== "code") throw new Error("expected code");
    expect(blocks[0].lang).toBe("bash");
    expect(blocks[0].raw).toBe("nmap -sn 10.0.5.0/24");
    expect(blocks[0].html).toContain("tok-num"); // numbers highlighted; keyword coverage asserted in highlight tests
  });

  it("resolves image URLs against the content base", () => {
    const blocks = parseMarkdown("![Caption](figures/x.png)", "/content");
    if (blocks[0]?.kind !== "image") throw new Error("expected image");
    expect(blocks[0].src).toBe("/content/figures/x.png");
    expect(blocks[0].alt).toBe("Caption");
  });

  it("parses ordered and unordered lists", () => {
    const blocks = parseMarkdown("1. one\n2. two\n\n- a\n- b");
    expect(blocks).toHaveLength(2);
    if (blocks[0]?.kind === "list") expect(blocks[0].ordered).toBe(true);
    if (blocks[1]?.kind === "list") expect(blocks[1].ordered).toBe(false);
  });
});

describe("highlight", () => {
  it("escapes HTML before tokenizing (safe by construction)", () => {
    const html = highlight('<script>alert("x")</script>', "text");
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });
  it("wraps keywords, strings, and numbers", () => {
    const out = highlight('const port = 443; // scan', "ts");
    expect(out).toContain('<span class="tok-kw">const</span>');
    expect(out).toContain('<span class="tok-num">443</span>');
    expect(out).toContain('<span class="tok-com">');
  });
  it("maps fence languages", () => {
    expect(langFromFence("typescript")).toBe("ts");
    expect(langFromFence("sh")).toBe("bash");
    expect(langFromFence("yara")).toBe("text");
    expect(langFromFence("nonsense")).toBe("text");
  });
  it("escapeHtml covers & < >", () => {
    expect(escapeHtml("a & b < c > d")).toBe("a &amp; b &lt; c &gt; d");
  });
});

describe("plain text extraction", () => {
  it("strips directives, code, and images for search indexing", () => {
    const md = "# Ch\n\n:::keyconcept\n**Key** hidden text here.\n:::\n\n```bash\nsecret_command\n```\n\n![alt](x.png)\n\nBody **bold**.";
    const text = mdToPlainText(md);
    expect(text).toContain("Key hidden text here");
    expect(text).toContain("Body bold");
    expect(text).not.toContain("secret_command");
    expect(text).not.toContain("**");
  });
  it("extracts the H1 title", () => {
    expect(mdTitle("# Chapter 1: The Mindset\n\nBody")).toBe("Chapter 1: The Mindset");
    expect(mdTitle("no heading")).toBe("Untitled");
  });
});
