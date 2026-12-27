import { useEffect, useMemo, useState } from "react";
import { QUIZZES } from "@/data/quizzes";
import { createMastery, type MasteryState } from "@/lib/mastery";
import { scoreQuiz, validateBank, type QuizResult } from "@/lib/quiz";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, FileSpreadsheet, RotateCcw, Upload } from "lucide-react";

// License: MIT — Ethical Hacking Academy portal.
// Mastery page: tracker dashboard + interactive quizzes with rationales.
export default function Mastery() {
  const store = useMemo(() => createMastery(), []);
  const [state, setState] = useState<MasteryState | null>(null);
  const [answers, setAnswers] = useState<number[]>(() => QUIZZES.map(() => -1));
  const [result, setResult] = useState<QuizResult | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const refresh = () => setState(store.get());
  useEffect(refresh, [store]);

  const bankErrors = useMemo(() => validateBank(QUIZZES), []);

  const submit = () => {
    const r = scoreQuiz(QUIZZES, answers);
    setResult(r);
    store.recordAttempt({ quizId: "core-bank", score: r.score, correct: r.correct, total: r.total, at: new Date().toISOString() });
    refresh();
  };

  const exportJson = () => {
    const blob = new Blob([store.exportJson()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "eha-mastery.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importJson = async (file: File) => {
    try {
      const text = await file.text();
      setState(store.importJson(text));
      setImportError(null);
    } catch (e) {
      setImportError(e instanceof RangeError ? e.message : String(e));
    }
  };

  const exportCsv = () => {
    const blob = new Blob([store.exportCsvProblemBank(QUIZZES)], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "eha-problem-bank.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const labIds = ["lab-01-roE", "lab-02-crypto", "lab-03-footprint", "lab-04-dossier", "lab-05-register",
    "lab-06-hashbench", "lab-07-session-audit", "lab-08-simkit", "lab-09-web", "lab-10-iot", "lab-11-detect", "lab-12-capstone"];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-primary">Mastery Tracker & Assessments</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Everything is stored locally in your browser: which documents you visited, which labs you marked complete,
          and every quiz attempt with its rationale review. Export as JSON to back up, import to restore, or export the
          whole problem bank as CSV for offline worksheets.
        </p>
      </header>

      {importError && (
        <div role="alert" className="rounded-lg border-l-4 border-l-accent bg-[#fdeee6] p-3 text-sm">{importError}</div>
      )}

      <section aria-label="Tracker summary" className="grid gap-3 sm:grid-cols-4" data-testid="tracker-summary">
        <Card><CardHeader className="pb-1"><CardTitle className="text-3xl">{state?.visited.length ?? 0}</CardTitle></CardHeader><CardContent className="text-xs text-muted-foreground">documents visited</CardContent></Card>
        <Card><CardHeader className="pb-1"><CardTitle className="text-3xl">{state?.labsCompleted.length ?? 0}<span className="text-sm text-muted-foreground">/12</span></CardTitle></CardHeader><CardContent className="text-xs text-muted-foreground">labs completed</CardContent></Card>
        <Card><CardHeader className="pb-1"><CardTitle className="text-3xl">{state?.attempts.length ?? 0}</CardTitle></CardHeader><CardContent className="text-xs text-muted-foreground">quiz attempts</CardContent></Card>
        <Card><CardHeader className="pb-1"><CardTitle className="text-3xl">{state?.attempts.length ? `${Math.round(Math.max(...state.attempts.map((a) => a.score)) * 100)}%` : "—"}</CardTitle></CardHeader><CardContent className="text-xs text-muted-foreground">best score</CardContent></Card>
      </section>

      <section aria-label="Lab completion" className="no-print">
        <h2 className="mb-3 text-lg font-semibold text-primary">Labs</h2>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {labIds.map((id) => {
            const done = state?.labsCompleted.includes(id) ?? false;
            return (
              <label key={id} className="flex cursor-pointer items-center gap-2 rounded-lg border bg-card p-3 text-sm">
                <input
                  type="checkbox"
                  checked={done}
                  onChange={() => { store.toggleLab(id); refresh(); }}
                  aria-label={`Mark ${id} ${done ? "incomplete" : "complete"}`}
                />
                <span className={done ? "font-medium text-primary" : ""}>{id}</span>
                {done && <Badge variant="accent" className="ml-auto">done</Badge>}
              </label>
            );
          })}
        </div>
      </section>

      <section aria-label="Core quiz bank" data-testid="quiz-section">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-primary">Core quiz bank ({QUIZZES.length} questions)</h2>
          <div className="flex flex-wrap gap-2 no-print">
            <Button size="sm" onClick={submit} aria-label="Score the quiz">Score my answers</Button>
            <Button size="sm" variant="outline" onClick={exportJson}><Download className="mr-1 h-4 w-4" aria-hidden /> Export JSON</Button>
            <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-input bg-card px-3 text-xs font-medium hover:bg-secondary">
              <Upload className="h-3.5 w-3.5" aria-hidden /> Import JSON
              <input type="file" accept="application/json,.json" className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) void importJson(f); e.target.value = ""; }} />
            </label>
            <Button size="sm" variant="outline" onClick={exportCsv}><FileSpreadsheet className="mr-1 h-4 w-4" aria-hidden /> CSV problem bank</Button>
            <Button size="sm" variant="ghost" onClick={() => { store.reset(); setState(store.get()); setResult(null); setAnswers(QUIZZES.map(() => -1)); }}>
              <RotateCcw className="mr-1 h-4 w-4" aria-hidden /> Reset tracker
            </Button>
          </div>
        </div>
        {bankErrors.length > 0 && (
          <p role="alert" className="mb-2 rounded bg-[#fdeee6] p-2 text-xs text-accent">bank problems: {bankErrors.join("; ")}</p>
        )}
        <ol className="space-y-5">
          {QUIZZES.map((q, qi) => (
            <li key={q.id} className="rounded-lg border bg-card p-4" data-testid="quiz-item">
              <p className="mb-2 text-sm font-semibold">
                {qi + 1}. {q.question} <Badge variant="secondary" className="ml-1 align-middle text-[10px]">{q.difficulty}</Badge>
              </p>
              <div className="grid gap-1.5">
                {q.options.map((opt, oi) => {
                  const chosen = answers[qi] === oi;
                  const isCorrect = Boolean(result) && oi === q.answerIndex;
                  const isWrongPick = Boolean(result) && chosen && oi !== q.answerIndex;
                  return (
                    <label key={oi} className={`flex items-start gap-2 rounded-md border p-2 text-sm ${isCorrect ? "border-primary bg-secondary" : isWrongPick ? "border-accent bg-[#fdeee6]" : ""}`}>
                      <input
                        type="radio"
                        name={`q-${q.id}`}
                        checked={chosen}
                        onChange={() => setAnswers((a) => a.map((v, j) => (j === qi ? oi : v)))}
                        aria-label={`Option ${oi + 1}`}
                      />
                      <span>{opt}</span>
                    </label>
                  );
                })}
              </div>
              {result && (
                <p className={`mt-2 text-xs leading-5 ${answers[qi] === q.answerIndex ? "text-primary" : "text-accent"}`} data-testid="rationale">
                  {answers[qi] === q.answerIndex ? "Correct. " : `Correct answer: ${q.options[q.answerIndex]}. `}{q.rationale}
                </p>
              )}
            </li>
          ))}
        </ol>
        {result && (
          <p className="mt-4 rounded-lg bg-secondary p-3 text-sm font-semibold" data-testid="quiz-score">
            Score: {result.correct}/{result.total} ({Math.round(result.score * 100)}%) — every rationale above is the
            curriculum; wrong answers are the fastest learning event in the course.
          </p>
        )}
      </section>
    </div>
  );
}
