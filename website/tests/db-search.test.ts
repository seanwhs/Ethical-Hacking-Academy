// License: MIT — Ethical Hacking Academy portal tests.
import { describe, expect, it, beforeEach } from "vitest";
import { createUploaderDb, exportManifest, parseManifest, validateFile, kindFromMime } from "@/lib/db";
import { searchDocs } from "@/lib/search";

describe("uploader validation", () => {
  it("accepts supported mime types within size limits", () => {
    expect(validateFile("book.pdf", "application/pdf", 1024)).toBeNull();
    expect(validateFile("notes.md", "text/markdown", 500)).toBeNull();
    expect(validateFile("no-ext", "", 500)).toMatchObject({ reason: expect.stringContaining("unsupported") });
    expect(validateFile("huge.pdf", "application/pdf", 201 * 1024 * 1024)).toMatchObject({ reason: expect.stringContaining("200 MB") });
    expect(validateFile("empty.md", "text/markdown", 0)).toMatchObject({ reason: expect.stringContaining("empty") });
    expect(validateFile("", "text/plain", 10)).toMatchObject({ reason: expect.stringContaining("name") });
  });
  it(".md files are accepted by extension even with generic mime", () => {
    expect(validateFile("guide.markdown", "application/octet-stream", 10)).toBeNull();
  });
  it("kindFromMime classifies", () => {
    expect(kindFromMime("video/mp4", "x.mp4")).toBe("video");
    expect(kindFromMime("application/vnd.openxmlformats-officedocument.presentationml.presentation", "deck.pptx")).toBe("slide");
    expect(kindFromMime("image/png", "comic01.png")).toBe("comic");
  });
});

describe("uploader IndexedDB round-trip (fake-indexeddb)", () => {
  let storage: Storage;
  beforeEach(() => { /* fake-indexeddb auto-wired in setup */ storage = globalThis.localStorage; storage.clear(); });

  it("add → list → get → remove", async () => {
    const db = await createUploaderDb();
    const added = await db.add({ name: "book.pdf", mime: "application/pdf", size: 2048, blob: new Blob(["x"]) });
    expect(added.kind).toBe("book");
    expect(added.id).toMatch(/^up_/);
    let list = await db.list();
    expect(list).toHaveLength(1);
    const got = await db.get(added.id);
    expect(got?.name).toBe("book.pdf");
    await db.remove(added.id);
    list = await db.list();
    expect(list).toHaveLength(0);
  });

  it("rejects invalid files at the db boundary", async () => {
    const db = await createUploaderDb();
    await expect(db.add({ name: "x.exe", mime: "application/x-msdownload", size: 5, blob: new Blob(["x"]) })).rejects.toThrow(RangeError);
  });

  it("manifest export/import (metadata only)", async () => {
    const db = await createUploaderDb();
    await db.add({ name: "guide.pdf", mime: "application/pdf", size: 512, blob: new Blob(["y"]) });
    const items = await db.list();
    const json = exportManifest(items);
    expect(json).toContain('"version": 1');
    const entries = parseManifest(json);
    expect(entries).toHaveLength(1);
    expect(entries[0]!.name).toBe("guide.pdf");
    expect(() => parseManifest("{}")).toThrow(RangeError);
    expect(() => parseManifest("nope")).toThrow();
  });
});

describe("search", () => {
  const docs = [
    { id: "a", collection: "main-book", title: "Footprinting", text: "Passive footprinting uses certificate transparency logs and DNS records." },
    { id: "b", collection: "main-book", title: "Scanning", text: "Port scanning sends SYN probes to classify open, closed, and filtered states." },
    { id: "c", collection: "workbook", title: "Lab 3", text: "Build a target profile from public sources only. Certificate transparency helps." },
  ];
  it("requires every term to match", () => {
    const hits = searchDocs(docs, "footprinting certificate");
    expect(hits.map((h) => h.id)).toEqual(["a"]);
    expect(searchDocs(docs, "scanningxyz")).toHaveLength(0);
    expect(searchDocs(docs, "   ")).toHaveLength(0);
  });
  it("ranks title matches higher and extracts snippets", () => {
    const hits = searchDocs(docs, "certificate");
    expect(hits[0]!.id).toBe("a");
    expect(hits[0]!.snippets[0]).toMatch(/certificate/i);
    expect(hits).toHaveLength(2); // 'c' also mentions certificate
  });
  it("tokenizer drops short tokens", () => {
    expect(searchDocs(docs, "a b xy")).toHaveLength(0); // only 'xy' survives, no match
  });
});
