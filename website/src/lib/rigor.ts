/* License: MIT — Ethical Hacking Academy portal.
 * Rigor toggle: persisted per-learner depth preference (Applied / Analytical /
 * Deep-Dive). Provided as React context; localStorage persistence survives
 * reloads and is covered by unit tests. */

export type Rigor = "applied" | "analytical" | "deep";

export const RIGOR_ORDER: readonly Rigor[] = ["applied", "analytical", "deep"] as const;

export const RIGOR_LABELS: Record<Rigor, string> = {
  applied: "Applied · Simulation",
  analytical: "Analytical · Standard",
  deep: "Deep-Dive · Formal",
};

const KEY = "eha.rigor";

export function loadRigor(storage: Pick<Storage, "getItem" | "setItem"> = localStorage): Rigor {
  try {
    const v = storage.getItem(KEY);
    if (v === "applied" || v === "analytical" || v === "deep") return v;
  } catch { /* storage blocked — default below */ }
  return "analytical";
}

export function saveRigor(r: Rigor, storage: Pick<Storage, "getItem" | "setItem"> = localStorage): void {
  try { storage.setItem(KEY, r); } catch { /* blocked: in-memory only */ }
}

export function rigorVisible(rigor: Rigor, blockTitle: string): boolean {
  const t = blockTitle.toLowerCase();
  if (t.includes("applied")) return true; // Applied always visible (hands-on minimum)
  if (t.includes("analytical")) return rigor !== "applied";
  if (t.includes("deep")) return rigor === "deep";
  return true;
}
