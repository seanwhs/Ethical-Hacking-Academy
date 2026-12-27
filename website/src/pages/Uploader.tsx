import { useCallback, useEffect, useRef, useState } from "react";
import { createUploaderDb, exportManifest, parseManifest, validateFile, ACCEPTED_MIME, type ManifestEntry, type StoredItem, type UploaderDb } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { FileWarning, Trash2, Upload } from "lucide-react";

// License: MIT — Ethical Hacking Academy portal.
export default function Uploader() {
  const [db, setDb] = useState<UploaderDb | null>(null);
  const [items, setItems] = useState<StoredItem[]>([]);
  const [errors, setErrors] = useState<Array<{ name: string; reason: string }>>([]);
  const [dragOver, setDragOver] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    createUploaderDb().then(async (db) => {
      setDb(db);
      setItems(await db.list());
    }).catch((e) => setErrors([{ name: "indexedDB", reason: String(e) }]));
  }, []);

  const refresh = useCallback(async () => {
    if (!db) return;
    setItems(await db.list());
  }, [db]);

  const acceptFiles = useCallback(async (files: FileList | File[]) => {
    if (!db) return;
    const errs: Array<{ name: string; reason: string }> = [];
    for (const f of Array.from(files)) {
      const err = validateFile(f.name, f.type || "", f.size);
      if (err) { errs.push(err); continue; }
      try {
        await db.add({ name: f.name, mime: f.type || "application/octet-stream", size: f.size, blob: f });
      } catch (e) {
        errs.push({ name: f.name, reason: e instanceof RangeError ? e.message : String(e) });
      }
    }
    setErrors(errs);
    await refresh();
  }, [db, refresh]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer?.files?.length) void acceptFiles(e.dataTransfer.files);
  }, [acceptFiles]);

  const importManifest = useCallback(async (file: File) => {
    const text = await file.text();
    try {
      const entries: ManifestEntry[] = parseManifest(text);
      setErrors(entries.length ? [] : []);
      setErrors([{ name: "manifest", reason: `manifest lists ${entries.length} items — blobs are not transferred by manifest import (metadata only)` }]);
    } catch (e) {
      setErrors([{ name: "manifest", reason: e instanceof RangeError ? e.message : String(e) }]);
    }
  }, []);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-primary">Content Uploader</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Drag in your own books, docs, comics, videos, slides, guides, and stories. Files are validated (MIME + size,
          200 MB max) and stored in your browser's IndexedDB — never uploaded anywhere. Export a JSON manifest of the
          library, or import one.
        </p>
      </header>

      <div
        role="button"
        tabIndex={0}
        aria-label="Drop files here or press Enter to browse"
        className={`rounded-xl border-2 border-dashed p-10 text-center transition-colors ${dragOver ? "border-primary bg-secondary" : "border-border bg-card"}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => fileInput.current?.click()}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") fileInput.current?.click(); }}
        data-testid="dropzone"
      >
        <Upload className="mx-auto mb-3 h-8 w-8 text-primary" aria-hidden />
        <p className="text-sm font-medium">Drag & drop files here, or click to browse</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Accepted: PDF, Word, PowerPoint, Excel, Markdown, plain text, HTML, JSON, PNG/JPEG/WebP, MP4/WebM — up to 200 MB
        </p>
        <Input
          ref={fileInput}
          type="file"
          multiple
          className="hidden"
          accept={ACCEPTED_MIME.join(",") + ",.md,.markdown"}
          onChange={(e) => { if (e.target.files) void acceptFiles(e.target.files); e.target.value = ""; }}
        />
      </div>

      {errors.length > 0 && (
        <div role="alert" className="rounded-lg border-l-4 border-l-accent bg-[#fdeee6] p-3 text-sm" data-testid="upload-errors">
          {errors.map((e, i) => (
            <p key={i} className="flex items-center gap-2">
              <FileWarning className="h-4 w-4 text-accent" aria-hidden /> <strong>{e.name}:</strong> {e.reason}
            </p>
          ))}
        </div>
      )}

      <section aria-label="Uploaded library" data-testid="item-list">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-primary">Your library ({items.length})</h2>
          <div className="flex gap-2 no-print">
            <Button size="sm" variant="outline" onClick={() => {
              const blob = new Blob([exportManifest(items)], { type: "application/json" });
              const a = document.createElement("a");
              a.href = URL.createObjectURL(blob);
              a.download = "eha-content-manifest.json";
              a.click();
              URL.revokeObjectURL(a.href);
            }}>
              Export manifest (JSON)
            </Button>
            <label className="inline-flex cursor-pointer items-center rounded-md border border-input bg-card px-3 text-xs font-medium hover:bg-secondary">
              Import manifest
              <input
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) void importManifest(f); e.target.value = ""; }}
              />
            </label>
          </div>
        </div>
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing uploaded yet — your library lives only in this browser.</p>
        ) : (
          <ul className="grid gap-2">
            {items.map((it) => (
              <li key={it.id} className="flex items-center justify-between gap-3 rounded-lg border bg-card p-3" data-testid="item-row">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{it.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {it.kind} · {it.mime} · {(it.size / 1024).toFixed(0)} KB · {new Date(it.addedAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{it.kind}</Badge>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Remove ${it.name}`}
                    onClick={async () => { await db?.remove(it.id); await refresh(); }}
                  >
                    <Trash2 className="h-4 w-4 text-accent" aria-hidden />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
