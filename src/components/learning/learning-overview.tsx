"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  LEARNING_PROGRESS_EVENT,
  readLearningRecords,
  type LearningRecord,
  writeLearningRecord,
} from "./article-tools";

const LESSONS = [
  { slug: "html-history-and-modern-use", title: "HTML", href: "/blogs/html-history-and-modern-use/" },
  { slug: "css-history-and-modern-use", title: "CSS", href: "/blogs/css-history-and-modern-use/" },
  { slug: "javascript-history-and-modern-use", title: "JavaScript", href: "/blogs/javascript-history-and-modern-use/" },
  { slug: "python-beginners-guide", title: "Python", href: "/blogs/python-beginners-guide/" },
  { slug: "cpp-beginners-guide", title: "C++", href: "/blogs/cpp-beginners-guide/" },
  { slug: "git-and-github-guide", title: "Git and GitHub", href: "/blogs/git-and-github-guide/" },
  { slug: "databases-and-mysql-guide", title: "Databases and MySQL", href: "/blogs/databases-and-mysql-guide/" },
];

export default function LearningOverview() {
  const [records, setRecords] = useState<Record<string, LearningRecord>>({});
  useEffect(() => {
    const refresh = () => setRecords(readLearningRecords());
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener(LEARNING_PROGRESS_EVENT, refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(LEARNING_PROGRESS_EVENT, refresh);
    };
  }, []);
  const completed = LESSONS.filter((lesson) => records[lesson.slug]?.completed).length;
  const percentage = Math.round((completed / LESSONS.length) * 100);

  function toggleCompletion(slug: string) {
    const current = readLearningRecords()[slug];
    const nextCompleted = !current?.completed;
    writeLearningRecord(slug, {
      progress: nextCompleted ? 100 : current?.progress ?? 0,
      completed: nextCompleted,
      score: current?.score,
    });
  }

  return (
    <section className="mb-10 rounded-2xl border border-primary/20 bg-card/60 p-4 shadow-sm sm:p-5" aria-label="Learning progress">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Your learning progress</p>
          <p className="mt-1 text-sm text-foreground/65">Saved in this browser. No account needed.</p>
        </div>
        <p className="font-mono text-sm"><strong className="text-primary">{percentage}%</strong> complete · {completed}/{LESSONS.length} lessons completed</p>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-foreground/10" role="progressbar" aria-label="Completed learning lessons" aria-valuenow={percentage} aria-valuetext={`${completed} of ${LESSONS.length} lessons completed`} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${(completed / LESSONS.length) * 100}%` }} />
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {LESSONS.map((lesson) => {
          const record = records[lesson.slug];
          return (
            <div key={lesson.slug} className="min-w-0 rounded-lg border border-foreground/10 bg-background/60 p-3">
              <div className="flex min-h-11 min-w-0 items-center justify-between gap-2">
                <Link href={lesson.href} className="min-w-0 break-words text-sm font-medium hover:text-primary">
                  {lesson.title}
                </Link>
                <span className={`shrink-0 text-xs ${record?.completed ? "text-emerald-600" : "text-foreground/50"}`}>{record?.completed ? "Completed" : `${record?.progress ?? 0}% read`}</span>
              </div>
              <button
                type="button"
                aria-pressed={record?.completed ?? false}
                aria-label={`${record?.completed ? "Reopen" : "Mark"} ${lesson.title} lesson ${record?.completed ? "as incomplete" : "as completed"}`}
                onClick={() => toggleCompletion(lesson.slug)}
                className="mt-2 min-h-11 w-full rounded-lg border border-foreground/15 px-2 py-2 text-xs font-medium hover:border-primary/40"
              >
                {record?.completed ? "Completed · Reopen" : "Mark as completed"}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
