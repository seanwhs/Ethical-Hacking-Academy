import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { loadManifest, type Manifest } from "@/lib/content";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// License: MIT — Ethical Hacking Academy portal.
const COLLECTION_LABELS: Record<string, string> = {
  "main-book": "Main Book",
  workbook: "Companion Workbook",
  tutorials: "Tutorial Series",
  guides: "Trainer & Student Guides",
};

export default function Library() {
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  const [collection, setCollection] = useState<string>("all");

  useEffect(() => {
    loadManifest().then(setManifest).catch((e) => setError(String(e)));
  }, []);

  const filtered = useMemo(() => {
    if (!manifest) return [];
    return manifest.collections
      .filter((c) => collection === "all" || c.id === collection)
      .map((c) => ({
        ...c,
        docs: c.docs.filter((d) => d.title.toLowerCase().includes(filter.toLowerCase())),
      }))
      .filter((c) => c.docs.length > 0);
  }, [manifest, filter, collection]);

  if (error) return <p role="alert">Failed to load the library: {error}</p>;
  if (!manifest) return <p aria-busy="true">Loading library…</p>;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-primary">Library</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The full curriculum: main book, companion workbook, tutorials, and guides. Use the rigor toggle (header) to
          match each chapter's Applied / Analytical / Deep-Dive tracks to your level.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <Input
          type="search"
          placeholder="Filter by title…"
          aria-label="Filter documents by title"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="max-w-xs"
        />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by collection">
          <button
            className={`rounded-full border px-3 py-1 text-xs font-medium ${collection === "all" ? "bg-primary text-primary-foreground" : "bg-card"}`}
            onClick={() => setCollection("all")}
          >
            All
          </button>
          {manifest.collections.map((c) => (
            <button
              key={c.id}
              className={`rounded-full border px-3 py-1 text-xs font-medium ${collection === c.id ? "bg-primary text-primary-foreground" : "bg-card"}`}
              onClick={() => setCollection(c.id)}
            >
              {COLLECTION_LABELS[c.id] ?? c.title}
            </button>
          ))}
        </div>
      </div>

      {filtered.map((c) => (
        <section key={c.id} aria-label={c.title}>
          <h2 className="mb-3 text-lg font-semibold text-primary">{COLLECTION_LABELS[c.id] ?? c.title}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {c.docs.map((d) => (
              <Card key={d.id} className="transition-shadow hover:shadow-md">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm leading-snug">
                    <Link to={`/read/${d.id}`} className="hover:underline">
                      {d.title}
                    </Link>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <Badge variant={d.kind === "book" ? "default" : d.kind === "lab" ? "accent" : "secondary"}>
                    {d.kind}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      ))}
      {filtered.length === 0 && <p className="text-sm text-muted-foreground">No documents match “{filter}”.</p>}
    </div>
  );
}
