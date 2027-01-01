"use client";

import { useMemo, useState } from "react";
import { writeLearningRecord } from "./article-tools";

type Question = {
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
};

export default function KnowledgeCheck({
  title = "Quick knowledge check",
  questions,
  slug,
}: {
  title?: string;
  questions: Question[];
  slug: string;
}) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showAnswers, setShowAnswers] = useState(false);
  const score = useMemo(
    () => Object.entries(answers).reduce((total, [index, answer]) => total + (questions[Number(index)].answer === answer ? 1 : 0), 0),
    [answers, questions],
  );
  const answered = Object.keys(answers).length;

  function choose(questionIndex: number, optionIndex: number) {
    const next = { ...answers, [questionIndex]: optionIndex };
    setAnswers(next);
    const nextScore = Object.entries(next).reduce((total, [index, answer]) => total + (questions[Number(index)].answer === answer ? 1 : 0), 0);
    const isComplete = Object.keys(next).length === questions.length;
    writeLearningRecord(slug, {
      score: nextScore,
      quizPassed:
        isComplete && nextScore >= Math.ceil(questions.length * 0.7),
    });
  }

  function retry() {
    setAnswers({});
    setShowAnswers(false);
    writeLearningRecord(slug, { quizPassed: false, score: 0 });
  }

  return (
    <section aria-label={title} className="my-8 rounded-2xl border border-primary/20 bg-primary/[0.045] p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Check your understanding</p>
          <h3 className="mt-1 text-xl font-semibold">{title}</h3>
        </div>
        {answered > 0 && <p className="rounded-full border border-primary/20 bg-background/80 px-3 py-1 text-sm font-medium">Score: {score}/{answered}</p>}
      </div>

      <div className="space-y-5">
        {questions.map((question, questionIndex) => {
          const selected = answers[questionIndex];
          const answeredQuestion = selected !== undefined;
          return (
            <fieldset key={question.prompt} className="rounded-xl border border-foreground/10 bg-background/70 p-4">
              <legend className="px-1 font-medium leading-relaxed">{questionIndex + 1}. {question.prompt}</legend>
              <div className="mt-3 grid gap-2">
                {question.options.map((option, optionIndex) => {
                  const isCorrect = optionIndex === question.answer;
                  const isSelected = selected === optionIndex;
                  const reveal = showAnswers && isCorrect;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => choose(questionIndex, optionIndex)}
                      className={`min-h-11 rounded-lg border px-3 py-2 text-left text-sm transition-colors ${reveal || (answeredQuestion && isSelected && isCorrect) ? "border-emerald-500/50 bg-emerald-500/10" : answeredQuestion && isSelected ? "border-rose-500/50 bg-rose-500/10" : "border-foreground/10 hover:border-primary/40"}`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
              {answeredQuestion && <p className={`mt-3 text-sm ${selected === question.answer ? "text-emerald-600" : "text-rose-600"}`} role="status">{selected === question.answer ? "Correct. " : "Not quite. "}{question.explanation}</p>}
              {showAnswers && !answeredQuestion && <p className="mt-3 text-sm text-foreground/70">Answer: {question.options[question.answer]}. {question.explanation}</p>}
            </fieldset>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={() => setShowAnswers((value) => !value)} className="min-h-11 rounded-lg border border-foreground/15 px-3 py-2 text-sm hover:border-primary/40">{showAnswers ? "Hide answers" : "Reveal answers"}</button>
        {answered > 0 && <button type="button" onClick={retry} className="min-h-11 rounded-lg border border-foreground/15 px-3 py-2 text-sm hover:border-primary/40">Try again</button>}
      </div>
      {answered === questions.length && (
        <p className="mt-3 text-sm font-medium" role="status">
          {score >= Math.ceil(questions.length * 0.7)
            ? `Knowledge check passed (${score}/${questions.length}).`
            : `Not passed yet (${score}/${questions.length}); review the explanations and try again.`}
        </p>
      )}
    </section>
  );
}
