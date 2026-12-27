/* License: MIT — Ethical Hacking Academy portal.
 * Quiz bank + scoring. Every item carries the correct index AND a rationale
 * (checked by tests and the audit gate). */

export interface QuizItem {
  id: string;
  module: string;      // chapter or lab id
  difficulty: "applied" | "analytical" | "deep";
  question: string;
  options: string[];
  answerIndex: number;
  rationale: string;
}

export interface QuizResult {
  correct: number;
  total: number;
  score: number; // 0..1
  perQuestion: Array<{ id: string; chosen: number; correct: boolean }>;
}

export function scoreQuiz(items: readonly QuizItem[], answers: readonly number[]): QuizResult {
  if (answers.length !== items.length) throw new RangeError("answers length must match items length");
  const perQuestion = items.map((q, i) => ({
    id: q.id,
    chosen: answers[i] ?? -1,
    correct: answers[i] === q.answerIndex,
  }));
  const correct = perQuestion.filter((p) => p.correct).length;
  return { correct, total: items.length, score: items.length === 0 ? 1 : correct / items.length, perQuestion };
}

export function validateBank(bank: readonly QuizItem[]): string[] {
  const errors: string[] = [];
  for (const q of bank) {
    if (!q.id) errors.push("missing id");
    if (!Array.isArray(q.options) || q.options.length < 2) errors.push(`${q.id}: fewer than 2 options`);
    if (typeof q.answerIndex !== "number" || q.answerIndex < 0 || q.answerIndex >= (q.options?.length ?? 0)) {
      errors.push(`${q.id}: answerIndex out of range`);
    }
    if (typeof q.rationale !== "string" || q.rationale.length < 10) errors.push(`${q.id}: rationale missing or too short`);
    if (typeof q.question !== "string" || q.question.length < 8) errors.push(`${q.id}: question too short`);
  }
  return errors;
}
