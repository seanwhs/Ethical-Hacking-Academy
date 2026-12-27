// License: MIT — Ethical Hacking Academy portal tests.
import { describe, expect, it } from "vitest";
import { createMastery } from "@/lib/mastery";
import { loadRigor, saveRigor, rigorVisible } from "@/lib/rigor";
import { QUIZZES } from "@/data/quizzes";

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() { return map.size; },
    clear: () => map.clear(),
    getItem: (k) => map.get(k) ?? null,
    key: (i) => [...map.keys()][i] ?? null,
    removeItem: (k) => void map.delete(k),
    setItem: (k, v) => void map.set(k, String(v)),
  };
}

describe("mastery tracker (localStorage)", () => {
  it("marks visited, toggles labs, records attempts", () => {
    const store = createMastery(memoryStorage());
    store.markVisited("main-book/ch-01");
    const done = store.toggleLab("lab-01-roE");
    expect(done).toBe(true);
    store.recordAttempt({ quizId: "core-bank", score: 0.75, correct: 18, total: 24, at: "2026-01-01T00:00:00Z" });
    const s = store.get();
    expect(s.visited).toContain("main-book/ch-01");
    expect(s.labsCompleted).toContain("lab-01-roE");
    expect(s.attempts).toHaveLength(1);
    expect(store.toggleLab("lab-01-roE")).toBe(false); // toggle back off
    expect(store.get().labsCompleted).toHaveLength(0);
  });

  it("JSON export/import round-trips and rejects malformed input", () => {
    const storage = memoryStorage();
    const store = createMastery(storage);
    store.markVisited("workbook/wb-labs");
    store.recordAttempt({ quizId: "q", score: 1, correct: 1, total: 1, at: "2026-01-01T00:00:00Z" });
    const json = store.exportJson();
    const store2 = createMastery(memoryStorage());
    const imported = store2.importJson(json);
    expect(imported.visited).toEqual(["workbook/wb-labs"]);
    expect(imported.attempts[0]!.score).toBe(1);
    expect(() => store2.importJson("{not json")).toThrow();
    expect(() => store2.importJson(JSON.stringify({ version: 99, visited: [] }))).toThrow(RangeError);
    expect(() => store2.importJson(JSON.stringify({ version: 1, visited: "nope", labsCompleted: [], attempts: [] }))).toThrow(RangeError);
  });

  it("reset clears state", () => {
    const store = createMastery(memoryStorage());
    store.markVisited("x");
    store.reset();
    expect(store.get().visited).toHaveLength(0);
  });

  it("CSV problem bank export includes header, all items, and escaped quotes", () => {
    const store = createMastery(memoryStorage());
    const csv = store.exportCsvProblemBank(QUIZZES);
    const lines = csv.split("\n");
    expect(lines[0]).toBe("id,module,difficulty,question,answerIndex,answer,rationale");
    expect(lines).toHaveLength(QUIZZES.length + 1);
    expect(csv.split('\n')[1]).toContain(',"'); // fields are quoted
  });
});

describe("rigor persistence", () => {
  it("defaults to analytical and persists changes", () => {
    const storage = memoryStorage();
    expect(loadRigor(storage)).toBe("analytical");
    saveRigor("deep", storage);
    expect(loadRigor(storage)).toBe("deep");
    saveRigor("applied", storage);
    expect(loadRigor(storage)).toBe("applied");
    // invalid stored values fall back
    storage.setItem("eha.rigor", "bogus");
    expect(loadRigor(storage)).toBe("analytical");
  });
  it("storage failures fall back to default without throwing", () => {
    const throwing = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } };
    expect(loadRigor(throwing)).toBe("analytical");
    expect(() => saveRigor("deep", throwing)).not.toThrow();
  });
});

describe("rigor visibility rules", () => {
  it("applied always visible; analytical hidden in applied mode; deep only in deep mode", () => {
    expect(rigorVisible("applied", "Applied (Simulation)")).toBe(true);
    expect(rigorVisible("applied", "Analytical (Standard)")).toBe(false);
    expect(rigorVisible("analytical", "Analytical (Standard)")).toBe(true);
    expect(rigorVisible("applied", "Deep-Dive (Formal)")).toBe(false);
    expect(rigorVisible("deep", "Deep-Dive (Formal)")).toBe(true);
    expect(rigorVisible("analytical", "Applied (Simulation)")).toBe(true);
  });
});
