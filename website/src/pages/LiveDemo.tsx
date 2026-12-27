import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Fullscreen, Minimize, RefreshCw, FileCode2, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

// License: MIT — Ethical Hacking Academy portal.
// Live Demo: the SecurityLab console bundle (website/public/app) rendered in a
// sandboxed iframe with Reset / View Source / Open Tutorial / Full-Screen controls.
export default function LiveDemo() {
  const [iframeKey, setIframeKey] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [offline, setOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);

  const appSrc = useMemo(() => {
    const base = import.meta.env.BASE_URL.replace(/\/$/, "");
    return `${base}/app/index.html`;
  }, []);

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      await el.requestFullscreen().then(() => setFullscreen(true)).catch(() => undefined);
    } else {
      await document.exitFullscreen().then(() => setFullscreen(false)).catch(() => undefined);
    }
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-primary">Live Demo — SecurityLab Console</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The reference application from the tutorial series, running fully client-side. Five teaching modules:
          Hash Lab, Entropy Auditor, Cipher Playground, Subnet Calculator, and Log Analyzer. Nothing you type leaves
          this browser tab.
        </p>
      </header>

      <div className="flex flex-wrap gap-2 no-print" role="toolbar" aria-label="Sandbox controls">
        <Button size="sm" onClick={() => setIframeKey((k) => k + 1)}>
          <RefreshCw className="mr-1 h-4 w-4" aria-hidden /> Reset / Sandbox State
        </Button>
        <Button size="sm" variant="outline" onClick={() => window.open(appSrc, "_blank", "noopener")}>
          <FileCode2 className="mr-1 h-4 w-4" aria-hidden /> View Source (standalone)
        </Button>
        <Link to="/read/tutorials/part-00-introduction">
          <Button size="sm" variant="outline">
            <BookOpen className="mr-1 h-4 w-4" aria-hidden /> Open Tutorial Step
          </Button>
        </Link>
        <Button size="sm" variant="outline" onClick={() => void toggleFullscreen()}>
          {fullscreen ? <Minimize className="mr-1 h-4 w-4" aria-hidden /> : <Fullscreen className="mr-1 h-4 w-4" aria-hidden />}
          {fullscreen ? "Exit Full-Screen" : "Full-Screen"}
        </Button>
      </div>

      {offline && (
        <div className="rounded-lg border-l-4 border-l-accent bg-[#fdeee6] p-3 text-sm" role="status">
          Running in client-side sandbox mode — network offline; all modules keep working from the local bundle.
        </div>
      )}

      <div
        ref={containerRef}
        className={fullscreen ? "fixed inset-0 z-50 bg-white p-2" : "relative"}
        data-testid="sandbox-container"
      >
        <iframe
          key={iframeKey}
          src={appSrc}
          title="SecurityLab Console (client-side sandbox)"
          sandbox="allow-scripts allow-same-origin allow-modals"
          className={`w-full rounded-xl border bg-white shadow-sm ${fullscreen ? "h-full" : "h-[560px]"}`}
          data-testid="sandbox-frame"
        />
      </div>

      <p className="text-xs text-muted-foreground">
        The frame is sandboxed (<code>sandbox="allow-scripts allow-same-origin"</code>). Reset reloads the bundle and
        clears state via the <code>securitylab:reset</code> message contract — see tutorials Part 9.
      </p>
    </div>
  );
}
