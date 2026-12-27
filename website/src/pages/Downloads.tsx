import { useEffect, useState } from "react";
import { loadManifest } from "@/lib/content";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { HardDriveDownload } from "lucide-react";

// License: MIT — Ethical Hacking Academy portal.
export default function Downloads() {
  const [downloads, setDownloads] = useState<Array<{ name: string; path: string; size?: string; note?: string }>>([]);
  useEffect(() => {
    loadManifest().then((m) => setDownloads(m.downloads)).catch(() => undefined);
  }, []);
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-primary">Downloads</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every book, workbook, guide, and deck as a direct download. All files are FOSS: code under MIT, text and
          figures under CC BY-SA 4.0.
        </p>
      </header>
      <div className="grid gap-3 sm:grid-cols-2">
        {downloads.map((d) => (
          <Card key={d.path}>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <HardDriveDownload className="h-4 w-4 text-primary" aria-hidden /> {d.name}
              </CardTitle>
              <CardDescription>{d.note}</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <a
                href={d.path}
                className="text-sm font-medium text-primary underline-offset-2 hover:underline"
                download
              >
                Download {d.size ? `(${d.size})` : ""} →
              </a>
            </CardContent>
          </Card>
        ))}
      </div>
      {downloads.length === 0 && <p aria-busy="true">Loading downloads…</p>}
    </div>
  );
}
