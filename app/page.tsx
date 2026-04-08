"use client";

import { useEffect, useState } from "react";
import type {
  Attempt,
  GradeResponse,
  Mode,
  QuestionResponse,
} from "@/types/interview";

const STORAGE_KEY = "ai-interview-prep-attempts";

export default function Home() {
  const [mode, setMode] = useState<Mode>("behavioral");

  const [questionData, setQuestionData] = useState<QuestionResponse | null>(null);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<GradeResponse | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);

  const [loadingQuestion, setLoadingQuestion] = useState(false);
  const [loadingGrade, setLoadingGrade] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Attempt[];
      setAttempts(parsed);
    } catch {
      console.error("Failed to load attempts from localStorage");
    }
  }, []);

  function saveAttempts(nextAttempts: Attempt[]) {
    setAttempts(nextAttempts);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAttempts));
  }

  async function generateQuestion() {
    setLoadingQuestion(true);
    setError(null);
    setFeedback(null);
    setAnswer("");

    try {
      const res = await fetch("/api/question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error ?? "Failed to generate question");
      }

      const json = (await res.json()) as QuestionResponse;
      setQuestionData(json);
    } catch (e: any) {
      setError(e.message ?? "Something went wrong");
      setQuestionData(null);
    } finally {
      setLoadingQuestion(false);
    }
  }

  async function gradeAnswer() {
    if (!questionData) return;

    setLoadingGrade(true);
    setError(null);
    setFeedback(null);

    try {
      const res = await fetch("/api/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          question: questionData.question,
          answer,
          rubric: questionData.rubric,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error ?? "Failed to grade answer");
      }

      const json = (await res.json()) as GradeResponse;
      setFeedback(json);

      const newAttempt: Attempt = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        mode,
        question: questionData.question,
        rubric: questionData.rubric,
        answer,
        feedback: json,
      };

      const nextAttempts = [newAttempt, ...attempts];
      saveAttempts(nextAttempts);
    } catch (e: any) {
      setError(e.message ?? "Something went wrong");
    } finally {
      setLoadingGrade(false);
    }
  }

  function loadAttempt(attempt: Attempt) {
    setMode(attempt.mode);
    setQuestionData({
      question: attempt.question,
      rubric: attempt.rubric,
      hints: [],
    });
    setAnswer(attempt.answer);
    setFeedback(attempt.feedback);
    setError(null);
  }

  function clearHistory() {
    localStorage.removeItem(STORAGE_KEY);
    setAttempts([]);
  }

  const canGrade = !!questionData && answer.trim().length > 0 && !loadingGrade;

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-3xl font-bold">AI Interview Prep</h1>
      <p className="mt-2 text-gray-600">
        Generate interview questions, answer them, and get rubric-based feedback.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-xl border p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex items-center gap-2">
              <span className="font-medium">Mode:</span>
              <select
                className="rounded-md border px-2 py-1"
                value={mode}
                onChange={(e) => setMode(e.target.value as Mode)}
              >
                <option value="behavioral">Behavioral</option>
                <option value="coding">Coding</option>
              </select>
            </label>

            <button
              className="rounded-md bg-black px-4 py-2 text-white disabled:opacity-50"
              onClick={generateQuestion}
              disabled={loadingQuestion}
            >
              {loadingQuestion ? "Generating..." : "Generate question"}
            </button>
          </div>

          {error && (
            <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {questionData && (
            <div className="mt-6 space-y-5">
              <div>
                <p className="text-sm font-semibold text-gray-700">Question</p>
                <p className="mt-1 whitespace-pre-wrap">{questionData.question}</p>
              </div>

              {questionData.hints.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-gray-700">Hints</p>
                  <ul className="mt-1 list-disc pl-6 text-gray-800">
                    {questionData.hints.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <p className="text-sm font-semibold text-gray-700">Rubric (10 pts)</p>
                <ul className="mt-2 space-y-2">
                  {questionData.rubric.map((r, i) => (
                    <li key={i} className="rounded-md border p-3">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{r.category}</span>
                        <span className="text-sm text-gray-600">{r.maxScore} pts</span>
                      </div>
                      <p className="mt-1 text-sm text-gray-700">
                        {r.whatGoodLooksLike}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-sm font-semibold text-gray-700">Your answer</p>
                <textarea
                  className="mt-2 w-full rounded-md border p-3"
                  rows={7}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder={
                    mode === "behavioral"
                      ? "Write your STAR answer here..."
                      : "Write your approach + solution outline here..."
                  }
                />

                <div className="mt-3 flex items-center gap-3">
                  <button
                    className="rounded-md bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
                    onClick={gradeAnswer}
                    disabled={!canGrade}
                  >
                    {loadingGrade ? "Grading..." : "Get feedback"}
                  </button>

                  <span className="text-sm text-gray-600">
                    Tip: longer answers get better feedback.
                  </span>
                </div>
              </div>

              {feedback && (
                <div className="rounded-xl border p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-semibold">Feedback</p>
                    <p className="rounded-md bg-gray-100 px-3 py-1 text-sm">
                      Score: <span className="font-semibold">{feedback.overallScore}</span>/10
                    </p>
                  </div>

                  <div className="mt-4">
                    <p className="text-sm font-semibold text-gray-700">Breakdown</p>
                    <ul className="mt-2 space-y-2">
                      {feedback.scoreBreakdown.map((x, i) => (
                        <li key={i} className="rounded-md border p-3">
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{x.category}</span>
                            <span className="text-sm text-gray-600">{x.score} pts</span>
                          </div>
                          <p className="mt-1 text-sm text-gray-700">{x.note}</p>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4">
                    <p className="text-sm font-semibold text-gray-700">Strengths</p>
                    <ul className="mt-2 list-disc pl-6 text-gray-800">
                      {feedback.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4">
                    <p className="text-sm font-semibold text-gray-700">Gaps</p>
                    <ul className="mt-2 list-disc pl-6 text-gray-800">
                      {feedback.gaps.map((g, i) => (
                        <li key={i}>{g}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4">
                    <p className="text-sm font-semibold text-gray-700">Better answer</p>
                    <p className="mt-2 whitespace-pre-wrap rounded-md bg-gray-50 p-3 text-gray-900">
                      {feedback.betterAnswer}
                    </p>
                  </div>

                  <div className="mt-4">
                    <p className="text-sm font-semibold text-gray-700">Next steps</p>
                    <ul className="mt-2 list-disc pl-6 text-gray-800">
                      {feedback.nextSteps.map((n, i) => (
                        <li key={i}>{n}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <aside className="rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">History</h2>
            {attempts.length > 0 && (
              <button
                className="text-sm text-red-600 underline"
                onClick={clearHistory}
              >
                Clear
              </button>
            )}
          </div>

          {attempts.length === 0 ? (
            <p className="mt-3 text-sm text-gray-600">
              No attempts yet. Generate a question and get feedback to save one.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {attempts.map((attempt) => (
                <li
                  key={attempt.id}
                  className="cursor-pointer rounded-lg border p-3 hover:bg-gray-50"
                  onClick={() => loadAttempt(attempt)}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium capitalize">
                      {attempt.mode}
                    </span>
                    <span className="text-sm text-gray-600">
                      {attempt.feedback.overallScore}/10
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-3 text-sm text-gray-800">
                    {attempt.question}
                  </p>
                  <p className="mt-2 text-xs text-gray-500">
                    {new Date(attempt.createdAt).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </main>
  );
}