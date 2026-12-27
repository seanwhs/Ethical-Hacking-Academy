import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Printer } from "lucide-react";
import { loadDoc, loadManifest, type LoadedDoc } from "@/lib/content";
import { MdView } from "@/components/MdView";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// License: MIT — Ethical Hacking Academy portal.
export default function Reader() {
  const { "*": docId = "" } = useParams();
  const [state, setState] = useState<{ doc?: LoadedDoc; error?: string }>({});
  const [neighbors, setNeighbors] = useState<{ prev?: { id: string; title: string }; next?: { id: string; title: string } }>({});

  useEffect(() => {
    let alive = true;
    setState({});
    loadDoc(docId)
      .then((d) => alive && setState({ doc: d }))
      .catch((e) => alive && setState({ error: String(e) }));
    loadManifest()
      .then((m) => {
        if (!alive) return;
        const flat = m.collections.flatMap((c) => c.docs);
        const idx = flat.findIndex((d) => d.id === docId);
        setNeighbors({
          prev: idx > 0 ? { id: flat[idx - 1]!.id, title: flat[idx - 1]!.title } : undefined,
          next: idx >= 0 && idx < flat.length - 1 ? { id: flat[idx + 1]!.id, title: flat[idx + 1]!.title } : undefined,
        });
      })
      .catch(() => undefined);
    return () => { alive = false; };
  }, [docId]);

  const heading = useMemo(() => state.doc?.doc.title ?? "", [state.doc]);

  return (
    <article className="mx-auto max-w-3xl">
      {state.error && <p role="alert">Failed to load document: {state.error}</p>}
      {!state.doc && !state.error && <p aria-busy="true">Loading document…</p>}
      {state.doc && (
        <>
          <header className="mb-6 border-b pb-4">
            <div className="mb-2 flex items-center gap-2">
              <Badge>{state.doc.collection.title}</Badge>
              {heading.includes("Lab") && <Badge variant="accent">lab</Badge>}
            </div>
            <h1 className="text-2xl font-extrabold text-primary md:text-3xl">{heading}</h1>
            <div className="mt-3 flex flex-wrap gap-2 no-print">
              <Button variant="outline" size="sm" onClick={() => window.print()}>
                <Printer className="mr-1 h-4 w-4" aria-hidden /> Print worksheet
              </Button>
            </div>
          </header>
          <MdView blocks={state.doc.blocks} />
          <nav className="mt-10 flex flex-col gap-2 border-t pt-4 no-print sm:flex-row sm:justify-between" aria-label="Document navigation">
            {neighbors.prev ? (
              <Link to={`/read/${neighbors.prev.id}`} className="text-sm text-primary hover:underline">
                <ArrowLeft className="mr-1 inline h-4 w-4" aria-hidden /> {neighbors.prev.title}
              </Link>
            ) : <span />}
            {neighbors.next && (
              <Link to={`/read/${neighbors.next.id}`} className="text-sm text-primary hover:underline sm:text-right">
                {neighbors.next.title} <ArrowRight className="ml-1 inline h-4 w-4" aria-hidden />
              </Link>
            )}
          </nav>
        </>
      )}
    </article>
  );
}
