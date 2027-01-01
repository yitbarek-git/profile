"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  LEARNING_LESSONS,
  LEARNING_PROGRESS_EVENT,
  readLearningRecords,
  type LearningRecord,
} from "./article-tools";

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

  const completed = LEARNING_LESSONS.filter(
    (lesson) => records[lesson.slug]?.completed,
  ).length;
  const percentage = Math.round((completed / LEARNING_LESSONS.length) * 100);

  return (
    <section
      className="mb-8 border-y border-foreground/10"
      aria-label="Learning progress"
    >
      <details>
        <summary className="flex min-h-12 cursor-pointer list-none flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2 text-sm">
          <span className="font-medium">Learning progress</span>
          <span className="font-mono text-xs text-foreground/60">
            {completed}/{LEARNING_LESSONS.length} lessons · {percentage}%
          </span>
        </summary>
        <div className="border-t border-foreground/10 pb-3 pt-2">
          <div
            className="h-1 overflow-hidden rounded-full bg-foreground/10"
            role="progressbar"
            aria-label="Completed learning lessons"
            aria-valuenow={percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuetext={`${completed} of ${LEARNING_LESSONS.length} lessons completed`}
          >
            <div
              className="h-full rounded-full bg-primary transition-[width]"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <ul className="mt-2 grid gap-x-4 gap-y-1 sm:grid-cols-2">
            {LEARNING_LESSONS.map((lesson) => {
              const record = records[lesson.slug];
              return (
                <li
                  key={lesson.slug}
                  className="flex min-h-10 items-center justify-between gap-3 text-xs"
                >
                  <Link
                    href={lesson.href}
                    className="min-w-0 truncate hover:text-primary"
                  >
                    {lesson.title}
                  </Link>
                  <span
                    className={`shrink-0 ${record?.completed ? "text-emerald-600" : "text-foreground/55"}`}
                  >
                    {record?.completed
                      ? "Completed"
                      : `${record?.progress ?? 0}% read`}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-xs text-foreground/55">
            Saved in this browser. Completion reflects engagement, not proof of mastery.
          </p>
        </div>
      </details>
    </section>
  );
}
