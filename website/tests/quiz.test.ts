// License: MIT — Ethical Hacking Academy portal tests.
import { describe, expect, it } from "vitest";
import { QUIZZES } from "@/data/quizzes";
import { scoreQuiz, validateBank } from "@/lib/quiz";
import bankJson from "../public/content/quizzes.json";

describe("quiz bank integrity", () => {
  it("every item has a valid answer index and a substantive rationale", () => {
    expect(validateBank(QUIZZES)).toEqual([]);
  });
  it("the JSON artifact mirrors the TS bank (audit gate)", () => {
    const items = (bankJson as { version: number; items: unknown[] }).items;
    expect((bankJson as { version: number }).version).toBe(1);
    expect(items).toHaveLength(QUIZZES.length);
    for (const q of QUIZZES) {
      const j = items.find((x) => (x as { id: string }).id === q.id) as typeof q | undefined;
      expect(j, `missing ${q.id} in quizzes.json`).toBeDefined();
      expect(j!.answerIndex).toBe(q.answerIndex);
      expect(j!.rationale).toBe(q.rationale);
    }
  });
  it("answer index is in range for every item", () => {
    for (const q of QUIZZES) {
      expect(q.answerIndex).toBeGreaterThanOrEqual(0);
      expect(q.answerIndex).toBeLessThan(q.options.length);
      expect(q.options[q.answerIndex]).toBeTruthy();
    }
  });
});

describe("scoreQuiz", () => {
  const items = [
    { id: "a", module: "m", difficulty: "applied" as const, question: "question one?", options: ["x", "y"], answerIndex: 1, rationale: "because one" },
    { id: "b", module: "m", difficulty: "analytical" as const, question: "question two?", options: ["x", "y"], answerIndex: 0, rationale: "because two" },
  ];
  it("scores correct/incorrect and computes the ratio", () => {
    const r = scoreQuiz(items, [1, 0]);
    expect(r.correct).toBe(2);
    expect(r.score).toBe(1);
  });
  it("partial scores and per-question detail", () => {
    const r = scoreQuiz(items, [1, 1]);
    expect(r.correct).toBe(1);
    expect(r.score).toBeCloseTo(0.5);
    expect(r.perQuestion[1]!.correct).toBe(false);
    expect(r.perQuestion[1]!.chosen).toBe(1);
  });
  it("throws when answers length mismatches", () => {
    expect(() => scoreQuiz(items, [1])).toThrow(RangeError);
  });
  it("validateBank flags malformed items", () => {
    const bad = [{ id: "", module: "m", difficulty: "applied" as const, question: "short", options: ["only"], answerIndex: 5, rationale: "" }];
    expect(validateBank(bad as never).length).toBeGreaterThan(0);
  });
});
