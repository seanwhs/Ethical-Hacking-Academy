import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { loadRigor, saveRigor, RIGOR_LABELS, RIGOR_ORDER, type Rigor } from "@/lib/rigor";
import { Button } from "@/components/ui/button";

// License: MIT — Ethical Hacking Academy portal.
interface RigorContextValue {
  rigor: Rigor;
  setRigor: (r: Rigor) => void;
}
const RigorContext = createContext<RigorContextValue>({ rigor: "analytical", setRigor: () => undefined });

export function RigorProvider({ children }: { children: ReactNode }) {
  const [rigor, setRigorState] = useState<Rigor>("analytical");
  useEffect(() => setRigorState(loadRigor()), []);
  const setRigor = useCallback((r: Rigor) => {
    setRigorState(r);
    saveRigor(r);
  }, []);
  return <RigorContext.Provider value={{ rigor, setRigor }}>{children}</RigorContext.Provider>;
}

export function useRigor(): RigorContextValue {
  return useContext(RigorContext);
}

export function RigorToggle() {
  const { rigor, setRigor } = useRigor();
  return (
    <div className="flex items-center gap-1 rounded-full border bg-card p-1" role="group" aria-label="Rigor level">
      {RIGOR_ORDER.map((r) => (
        <Button
          key={r}
          size="sm"
          variant={rigor === r ? "default" : "ghost"}
          className="rounded-full px-3 text-xs"
          aria-pressed={rigor === r}
          onClick={() => setRigor(r)}
          title={`Show content at ${RIGOR_LABELS[r]} depth`}
        >
          {r === "applied" ? "Applied" : r === "analytical" ? "Analytical" : "Deep-Dive"}
        </Button>
      ))}
    </div>
  );
}
