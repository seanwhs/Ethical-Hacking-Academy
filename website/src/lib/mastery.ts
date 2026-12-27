/* License: MIT — Ethical Hacking Academy portal.
 * Mastery Tracker: localStorage-persisted record of visited docs, completed
 * labs, and quiz attempts, with JSON export/import, CSV problem-bank export,
 * and reset. Storage is injected for testability. */

import type { QuizItem } from "./quiz";

export interface QuizAttempt {
  quizId: string;
  score: number; // 0..1
  correct: number;
  total: number;
  at: string; // ISO timestamp
}

export interface MasteryState {
  version: 1;
  visited: string[];        // content doc ids
  labsCompleted: string[];  // lab ids
  attempts: QuizAttempt[];
  updatedAt: string;
}

export interface MasteryStore {
  get(): MasteryState;
  markVisited(docId: string, at?: string): void;
  toggleLab(labId: string, at?: string): boolean; // returns new completed-state
  recordAttempt(a: QuizAttempt): void;
  reset(): void;
  exportJson(): string;
  importJson(json: string): MasteryState; // throws RangeError on invalid
  exportCsvProblemBank(quizzes: readonly QuizItem[]): string;
}

const KEY = "eha.mastery.v1";

function empty(): MasteryState {
  return { version: 1, visited: [], labsCompleted: [], attempts: [], updatedAt: new Date().toISOString() };
}

function validate(raw: unknown): MasteryState {
  if (typeof raw !== "object" || raw === null) throw new RangeError("mastery import: not an object");
  const r = raw as Partial<MasteryState>;
  if (r.version !== 1) throw new RangeError("mastery import: unsupported version");
  if (!Array.isArray(r.visited) || !Array.isArray(r.labsCompleted) || !Array.isArray(r.attempts)) {
    throw new RangeError("mastery import: missing arrays");
  }
  for (const a of r.attempts) {
    if (typeof a !== "object" || a === null || typeof (a as QuizAttempt).quizId !== "string" ||
        typeof (a as QuizAttempt).score !== "number" || typeof (a as QuizAttempt).at !== "string") {
      throw new RangeError("mastery import: malformed attempt");
    }
  }
  return {
    version: 1,
    visited: r.visited.filter((x): x is string => typeof x === "string"),
    labsCompleted: r.labsCompleted.filter((x): x is string => typeof x === "string"),
    attempts: r.attempts as QuizAttempt[],
    updatedAt: typeof r.updatedAt === "string" ? r.updatedAt : new Date().toISOString(),
  };
}

export function createMastery(storage: Pick<Storage, "getItem" | "setItem" | "removeItem"> = localStorage): MasteryStore {
  const load = (): MasteryState => {
    try {
      const raw = storage.getItem(KEY);
      if (!raw) return empty();
      return validate(JSON.parse(raw));
    } catch (e) {
      if (e instanceof RangeError) throw e;
      return empty();
    }
  };
  const save = (s: MasteryState): void => {
    try { storage.setItem(KEY, JSON.stringify({ ...s, updatedAt: new Date().toISOString() })); } catch { /* blocked */ }
  };
  return {
    get: load,
    markVisited(docId, at) {
      const s = load();
      if (!s.visited.includes(docId)) s.visited.push(docId);
      s.updatedAt = at ?? new Date().toISOString();
      save(s);
    },
    toggleLab(labId) {
      const s = load();
      const done = s.labsCompleted.includes(labId);
      const next = done ? s.labsCompleted.filter((l) => l !== labId) : [...s.labsCompleted, labId];
      save({ ...s, labsCompleted: next });
      return !done;
    },
    recordAttempt(a) {
      const s = load();
      s.attempts.push(a);
      save(s);
    },
    reset() {
      try { storage.removeItem(KEY); } catch { /* blocked */ }
    },
    exportJson() {
      return JSON.stringify(load(), null, 2);
    },
    importJson(json) {
      const state = validate(JSON.parse(json));
      save(state);
      return state;
    },
    exportCsvProblemBank(quizzes) {
      const esc = (v: string): string => `"${v.replace(/"/g, '""')}"`;
      const rows = [
        "id,module,difficulty,question,answerIndex,answer,rationale",
        ...quizzes.map((q) =>
          [q.id, q.module, q.difficulty, esc(q.question), String(q.answerIndex), esc(q.options[q.answerIndex] ?? ""), esc(q.rationale)].join(",")
        ),
      ];
      return rows.join("\n");
    },
  };
}
