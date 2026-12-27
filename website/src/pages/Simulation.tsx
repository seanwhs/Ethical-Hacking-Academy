import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import type { WebGLRenderer } from "three";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { GameSummary } from "@/components/PacketScene";

// License: MIT — Ethical Hacking Academy portal.
// 3D route: lazy-loads the R3F scene, handles WebGL unavailability and context
// loss with an explicit non-crashing 2D fallback (never an infinite spinner).

const PacketScene = lazy(() => import("@/components/PacketScene"));

function webglAvailable(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function TwoDFallback({ summary, onRestart }: { summary: GameSummary; onRestart: () => void }) {
  return (
    <div className="flex h-[420px] flex-col items-center justify-center rounded-xl border bg-card p-6 text-center" data-testid="game-fallback">
      <Badge variant="secondary" className="mb-3">2D fallback mode</Badge>
      <p className="max-w-md text-sm leading-6 text-muted-foreground">
        WebGL is unavailable or the 3D context was lost on this device — the simulation continues in 2D. The lesson is
        the same: block malicious traffic before it reaches the server, and let clean traffic through.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
        <span className="rounded bg-secondary px-3 py-1">Blocked: {summary.blocked}</span>
        <span className="rounded bg-secondary px-3 py-1">Leaks: {summary.leaked}</span>
        <span className="rounded bg-secondary px-3 py-1">False blocks: {summary.falseBlocks}</span>
        <span className="rounded bg-secondary px-3 py-1">Clean passed: {summary.passedClean}</span>
      </div>
      <Button className="mt-4" onClick={onRestart}>Restart simulation</Button>
    </div>
  );
}

export default function Simulation() {
  const [hasWebGL, setHasWebGL] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [summary, setSummary] = useState<GameSummary>({ blocked: 0, leaked: 0, falseBlocks: 0, passedClean: 0 });
  const [alarmed, setAlarmed] = useState(false);
  const summaryRef = useRef<GameSummary>({ blocked: 0, leaked: 0, falseBlocks: 0, passedClean: 0 });
  const [sceneKey, setSceneKey] = useState(0);

  useEffect(() => setHasWebGL(webglAvailable()), []);
  useEffect(() => {
    const t = setInterval(() => {
      const s = summaryRef.current;
      setSummary({ ...s });
      setAlarmed(s.leaked > 0);
    }, 400);
    return () => clearInterval(t);
  }, []);


  const restart = () => {
    summaryRef.current = { blocked: 0, leaked: 0, falseBlocks: 0, passedClean: 0 };
    setSummary({ blocked: 0, leaked: 0, falseBlocks: 0, passedClean: 0 });
    setAlarmed(false);
    setContextLost(false);
    setSceneKey((k) => k + 1);
  };

  const show3D = hasWebGL && !contextLost;

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-primary">Packet Quest — Interactive 3D Simulation</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Packets travel the line from Internet to Server, passing the Firewall and IDS. Click the malicious traffic
          (probes, injection attempts, C2 beacons) to block it before it reaches the server — and leave the clean
          traffic alone. Drag to orbit the scene.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <Badge>Blocked: {summary.blocked}</Badge>
        <Badge variant={alarmed ? "accent" : "secondary"}>Leaks: {summary.leaked}</Badge>
        <Badge variant="secondary">False blocks: {summary.falseBlocks}</Badge>
        <Badge variant="secondary">Clean passed: {summary.passedClean}</Badge>
        <Button size="sm" variant="outline" onClick={restart}>Restart</Button>
      </div>

      {alarmed && (
        <div role="status" className="rounded-lg border-l-4 border-l-accent bg-[#fdeee6] p-3 text-sm">
          A malicious packet reached the server — the alarm fired. In production this is your IDS page; the lesson is
          Chapter 11's loop: every attack step has a defensive answer.
        </div>
      )}

      <div className="h-[440px] overflow-hidden rounded-xl border bg-gradient-to-b from-white to-[#eef4f2]" data-testid="game-canvas-container">
        {show3D ? (
          <Suspense fallback={<div className="flex h-full items-center justify-center text-sm text-muted-foreground">Loading 3D scene…</div>}>
            <Canvas
              key={sceneKey}
              camera={{ position: [0, 7, 12], fov: 45 }}
              onCreated={(state) => {
                const gl: WebGLRenderer = state.gl;
                gl.domElement.addEventListener("webglcontextlost", (e: Event) => {
                  e.preventDefault();
                  setContextLost(true);
                });
              }}
            >
              <ambientLight intensity={0.9} />
              <directionalLight position={[5, 10, 7]} intensity={1.2} />
              <PacketScene summaryRef={summaryRef} alarmed={alarmed} />
            </Canvas>
          </Suspense>
        ) : (
          <TwoDFallback summary={summary} onRestart={restart} />
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        Teaching tie-ins: CIA triad (Ch 1), kill-chain stages (Ch 6), detection engineering (Ch 11). No network traffic
        is generated — every packet is a rendered mesh.
      </p>
    </div>
  );
}
