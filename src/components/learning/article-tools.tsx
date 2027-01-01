"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export const LEARNING_STORAGE_KEY = "portfolio-learning-progress-v1";
export const LEARNING_PROGRESS_EVENT = "portfolio-learning-progress-change";

export const LEARNING_LESSONS = [
  { slug: "html-history-and-modern-use", title: "HTML", href: "/blogs/html-history-and-modern-use/", quizRequired: true, exerciseRequired: true },
  { slug: "css-history-and-modern-use", title: "CSS", href: "/blogs/css-history-and-modern-use/", quizRequired: false, exerciseRequired: false },
  { slug: "javascript-history-and-modern-use", title: "JavaScript", href: "/blogs/javascript-history-and-modern-use/", quizRequired: false, exerciseRequired: false },
  { slug: "python-beginners-guide", title: "Python", href: "/blogs/python-beginners-guide/", quizRequired: true, exerciseRequired: false },
  { slug: "cpp-beginners-guide", title: "C++", href: "/blogs/cpp-beginners-guide/", quizRequired: false, exerciseRequired: false },
  { slug: "git-and-github-guide", title: "Git and GitHub", href: "/blogs/git-and-github-guide/", quizRequired: true, exerciseRequired: false },
  { slug: "databases-and-mysql-guide", title: "Databases and MySQL", href: "/blogs/databases-and-mysql-guide/", quizRequired: true, exerciseRequired: true },
] as const;

export type LearningRecord = {
  progress: number;
  completed: boolean;
  score?: number;
  readToEnd?: boolean;
  quizPassed?: boolean;
  exerciseCompleted?: boolean;
  completionVerified?: boolean;
};

let volatileLearningRecords: Record<string, LearningRecord> = {};

export function canCompleteLesson(
  slug: string,
  record: LearningRecord | undefined,
) {
  const lesson = LEARNING_LESSONS.find((item) => item.slug === slug);
  return Boolean(
    lesson &&
      record?.readToEnd &&
      (!lesson.quizRequired || record.quizPassed) &&
      (!lesson.exerciseRequired || record.exerciseCompleted),
  );
}

function isLearningRecord(value: unknown): value is LearningRecord {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.progress === "number" &&
    Number.isFinite(record.progress) &&
    record.progress >= 0 &&
    record.progress <= 100 &&
    typeof record.completed === "boolean" &&
    (record.score === undefined ||
      (typeof record.score === "number" && Number.isFinite(record.score))) &&
    (record.readToEnd === undefined || typeof record.readToEnd === "boolean") &&
    (record.quizPassed === undefined || typeof record.quizPassed === "boolean") &&
    (record.exerciseCompleted === undefined ||
      typeof record.exerciseCompleted === "boolean") &&
    (record.completionVerified === undefined ||
      typeof record.completionVerified === "boolean")
  );
}

function normalizeLearningRecord(value: LearningRecord): LearningRecord {
  const verified = value.completed && value.completionVerified === true;
  return {
    ...value,
    completed: verified,
    ...(verified ? { completionVerified: true } : { completionVerified: false }),
  };
}

export function readLearningRecords(): Record<string, LearningRecord> {
  if (typeof window === "undefined") return { ...volatileLearningRecords };
  try {
    const raw = window.localStorage.getItem(LEARNING_STORAGE_KEY);
    if (!raw) return { ...volatileLearningRecords };

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ...volatileLearningRecords };
    }

    const entries: [string, LearningRecord][] = [];
    for (const [slug, value] of Object.entries(parsed)) {
      if (isLearningRecord(value)) {
        entries.push([slug, normalizeLearningRecord(value)]);
      }
    }
    return {
      ...volatileLearningRecords,
      ...Object.fromEntries(entries),
    };
  } catch {
    return { ...volatileLearningRecords };
  }
}

export function writeLearningRecord(
  slug: string,
  updates: Partial<LearningRecord>,
) {
  const records = readLearningRecords();
  const current = records[slug] ?? { progress: 0, completed: false };
  const safeRecord: LearningRecord = {
    ...current,
    ...updates,
    progress: Math.max(
      0,
      Math.min(100, updates.progress ?? current.progress),
    ),
  };
  if (updates.completed === true) {
    const eligible = canCompleteLesson(slug, safeRecord);
    safeRecord.completed = eligible;
    safeRecord.completionVerified = eligible;
  } else if (updates.completed === false) {
    safeRecord.completed = false;
    safeRecord.completionVerified = false;
  } else if (current.completed) {
    safeRecord.completed = true;
    safeRecord.completionVerified = true;
  }

  try {
    const updated = { ...records, [slug]: safeRecord };
    volatileLearningRecords = updated;
    window.localStorage.setItem(LEARNING_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    volatileLearningRecords = { ...volatileLearningRecords, [slug]: safeRecord };
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(LEARNING_PROGRESS_EVENT));
  }
}

export function completeLearningExercise(slug: string) {
  writeLearningRecord(slug, { exerciseCompleted: true });
}

type LessonLink = { href: string; label: string };
type CodeLanguage = "html" | "python" | "git" | "sql" | "plain";

type TocItem = { id: string; label: string };

function highlightCode(
  block: HTMLElement,
  source: string,
  language: CodeLanguage,
) {
  if (language === "plain") {
    block.textContent = source;
    block.dataset.language = language;
    return;
  }

  const pattern =
    language === "html"
      ? /(<!--[\s\S]*?-->)|(<\/?[a-z][\w:-]*)|([a-z_:][\w:.-]*(?=\s*=))|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\/?>)/gi
      : language === "sql"
        ? /(--[^\n]*)|('(?:''|[^'])*')|\b(?:SELECT|FROM|WHERE|ORDER|BY|ASC|DESC|JOIN|ON|CREATE|DATABASE|TABLE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|PRIMARY|KEY|FOREIGN|REFERENCES|AND|OR|NOT|NULL|TRUE|FALSE|DEFAULT|INT|VARCHAR|YEAR|BOOLEAN|DATE)\b|\b\d+(?:\.\d+)?\b/gi
      : language === "git"
        ? /(#[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(--[\w-]+)|\b(?:git|cd)\b/g
        : /(#[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(?:print|for|in|range|if|elif|else|while|def|return|class|import|from|as|True|False|None|and|or|not)\b|\b\d+(?:\.\d+)?\b/g;

  block.replaceChildren();
  let cursor = 0;
  for (const match of source.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > cursor) {
      block.append(document.createTextNode(source.slice(cursor, index)));
    }

    const token = match[0];
    const className =
      language === "html"
        ? match[1]
          ? "code-comment"
          : match[2] || match[5]
            ? "code-tag"
            : match[3]
              ? "code-attribute"
              : "code-string"
        : language === "sql"
          ? match[1]
            ? "code-comment"
            : match[2]
              ? "code-string"
              : /^\d/.test(token)
                ? "code-number"
                : "code-keyword"
            : language === "git"
              ? match[1]
                ? "code-comment"
                : match[2]
                  ? "code-string"
                  : match[3]
                    ? "code-attribute"
                    : "code-keyword"
              : match[1]
                ? "code-comment"
                : match[2]
                  ? "code-string"
                  : /^\d/.test(token)
                    ? "code-number"
                    : "code-keyword";
    const span = document.createElement("span");
    span.className = className;
    span.textContent = token;
    block.append(span);
    cursor = index + token.length;
  }
  if (cursor < source.length) {
    block.append(document.createTextNode(source.slice(cursor)));
  }
  block.dataset.language = language;
}

export default function ArticleTools({ slug }: { slug: string }) {
  const [progress, setProgress] = useState(0);
  const [record, setRecord] = useState<LearningRecord>({
    progress: 0,
    completed: false,
  });
  const [activeId, setActiveId] = useState("");
  const [toc, setToc] = useState<TocItem[]>([]);
  const lesson = LEARNING_LESSONS.find((item) => item.slug === slug);
  const eligible = canCompleteLesson(slug, record);

  /* eslint-disable react-hooks/set-state-in-effect -- Hydrate browser-only progress and collect headings from the static article. */
  useEffect(() => {
    const records = readLearningRecords();
    const savedRecord = records[slug];
    setRecord(savedRecord ?? { progress: 0, completed: false });
    setProgress(savedRecord?.progress ?? 0);
    let lastSavedProgress = savedRecord?.progress ?? 0;
    let lastSavedReadToEnd = savedRecord?.readToEnd ?? false;

    const headings = Array.from(
      document.querySelectorAll<HTMLElement>("main article h2"),
    );
    const items = headings.map((heading, index) => {
      const id = `${slug}-section-${index + 1}`;
      heading.id = id;
      return { id, label: heading.textContent?.trim() ?? `Section ${index + 1}` };
    });
    setToc(items);
    setActiveId(items[0]?.id ?? "");

    const updateProgress = () => {
      const firstHeading = headings[0];
      const endMarker = document.querySelector<HTMLElement>(
        "main article [data-learning-end]",
      );
      const start = firstHeading
        ? firstHeading.getBoundingClientRect().top + window.scrollY
        : 0;
      const end = endMarker
        ? endMarker.getBoundingClientRect().bottom + window.scrollY
        : document.documentElement.scrollHeight;
      const span = Math.max(1, end - start);
      const readPosition = window.scrollY + window.innerHeight - start;
      const clamped = Math.max(
        0,
        Math.min(100, Math.round((readPosition / span) * 100)),
      );
      const reachedEnd =
        lastSavedReadToEnd ||
        Boolean(
          endMarker &&
            window.scrollY > 0 &&
            window.scrollY + window.innerHeight >= end - 24,
        );
      setProgress((value) => value === clamped ? value : clamped);
      if (lastSavedProgress === clamped && lastSavedReadToEnd === reachedEnd) return;
      lastSavedProgress = clamped;
      lastSavedReadToEnd = reachedEnd;
      writeLearningRecord(slug, { progress: clamped, readToEnd: reachedEnd });
    };
    const refreshRecord = () => {
      const record = readLearningRecords()[slug];
      setRecord(record ?? { progress: 0, completed: false });
      setProgress(record?.progress ?? 0);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -70% 0px", threshold: 0 },
    );
    headings.forEach((heading) => observer.observe(heading));
    if (window.scrollY > 0) updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    window.addEventListener("storage", refreshRecord);
    window.addEventListener(LEARNING_PROGRESS_EVENT, refreshRecord);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      window.removeEventListener("storage", refreshRecord);
      window.removeEventListener(LEARNING_PROGRESS_EVENT, refreshRecord);
    };
  }, [slug]);
  /* eslint-enable react-hooks/set-state-in-effect */

  function markComplete() {
    const current = readLearningRecords()[slug] ?? record;
    if (!canCompleteLesson(slug, current) || current.completed) return;
    writeLearningRecord(slug, { completed: true });
    setRecord(readLearningRecords()[slug] ?? current);
  }

  function resumeReading() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: (scrollable * progress) / 100, behavior: "smooth" });
  }

  useEffect(() => {
    const blocks = Array.from(
      document.querySelectorAll<HTMLElement>("main article pre"),
    );
    const buttons: HTMLButtonElement[] = [];
    const language = slug.startsWith("html")
      ? "html"
      : slug.startsWith("python")
        ? "python"
        : slug.startsWith("git")
          ? "git"
          : slug.startsWith("databases")
            ? "sql"
            : "plain";

    blocks.forEach((block) => {
      if (block.querySelector("[data-copy-code]")) return;
      const code = block.textContent ?? "";
      highlightCode(block, code, language);
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.copyCode = "true";
      button.textContent = "Copy";
      button.className = "learning-copy-button";
      button.setAttribute("aria-label", "Copy code example");
      button.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(code);
          button.textContent = "Copied";
          window.setTimeout(() => (button.textContent = "Copy"), 1400);
        } catch {
          button.textContent = "Select code to copy";
          window.setTimeout(() => (button.textContent = "Copy"), 1600);
        }
      });
      block.classList.add("learning-code-block");
      block.append(button);
      buttons.push(button);
    });

    return () => buttons.forEach((button) => button.remove());
  }, [slug]);

  return (
    <>
      <div
        aria-label={`Reading progress: ${progress}%`}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        className="fixed inset-x-0 top-0 z-[60] h-0.5 bg-foreground/10"
      >
        <div className="h-full bg-primary transition-[width] duration-150" style={{ width: `${progress}%` }} />
      </div>

      <details
        className="my-4 border-y border-foreground/10 text-sm"
        aria-label={`Learning progress for ${lesson?.title ?? "lesson"}`}
      >
        <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2">
          <span className="font-medium">Lesson guide</span>
          <span className="font-mono text-xs text-foreground/60">
            {progress}% read · {record.completed ? "Completed" : "Not completed"}
          </span>
        </summary>
        <div className="border-t border-foreground/10 py-3">
          <nav aria-label="Table of contents" className="flex flex-wrap gap-2">
            {toc.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
                  document.getElementById(item.id)?.scrollIntoView({ behavior, block: "start" });
                }}
                aria-current={activeId === item.id ? "location" : undefined}
                className={`flex min-h-10 items-center rounded-full border px-3 py-1 text-xs transition-colors ${activeId === item.id ? "border-primary/50 bg-primary/10 text-primary" : "border-foreground/10 hover:border-primary/35"}`}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-3 border-t border-foreground/10 pt-3">
            <p className="text-xs text-foreground/65">
              Reading progress and completion are saved in this browser. Completion records engagement, not proof of mastery.
            </p>
            <ul className="mt-2 space-y-1 text-xs">
              <Requirement label="Reach the end of the lesson content" complete={record.readToEnd ?? false} />
              {lesson?.quizRequired && (
                <Requirement label="Pass the knowledge check (70% or higher)" complete={record.quizPassed ?? false} />
              )}
              {lesson?.exerciseRequired && (
                <Requirement label="Complete the practical activity" complete={record.exerciseCompleted ?? false} />
              )}
            </ul>
            {record.completed ? (
              <p className="mt-3 text-xs font-medium text-emerald-600" role="status">
                Lesson completed · an engagement indicator, not verification of understanding.
              </p>
            ) : eligible ? (
              <button
                type="button"
                onClick={markComplete}
                className="mt-3 min-h-11 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-background transition-opacity hover:opacity-85"
              >
                Complete lesson
              </button>
            ) : (
              <p className="mt-3 text-xs text-foreground/65" role="status">
                {completionRequirements(slug, record)}
              </p>
            )}
            {progress > 0 && progress < 95 && (
              <button type="button" onClick={resumeReading} className="ml-3 mt-3 min-h-11 text-xs text-primary underline-offset-4 hover:underline">
                Resume reading
              </button>
            )}
          </div>
        </div>
      </details>

    </>
  );
}

function Requirement({ label, complete }: { label: string; complete: boolean }) {
  return (
    <li className={complete ? "text-emerald-600" : "text-foreground/65"}>
      <span aria-hidden="true">{complete ? "✓" : "○"}</span> {label}
    </li>
  );
}

function completionRequirements(slug: string, record: LearningRecord) {
  const lesson = LEARNING_LESSONS.find((item) => item.slug === slug);
  const remaining = [];
  if (!record.readToEnd) remaining.push("reach the end of the lesson content");
  if (lesson?.quizRequired && !record.quizPassed) remaining.push("pass the knowledge check with at least 70%");
  if (lesson?.exerciseRequired && !record.exerciseCompleted) remaining.push("complete the practical activity");
  return `To complete this lesson, ${remaining.join(" and ")}.`;
}

export function LessonNavigation({
  previous,
  next,
}: {
  previous?: LessonLink;
  next?: LessonLink;
}) {
  if (!previous && !next) return null;

  return (
    <nav aria-label="Lesson navigation" className="my-8 grid gap-3 sm:grid-cols-2">
      {previous && (
        <Link href={previous.href} className="min-w-0 rounded-xl border border-foreground/10 bg-card/50 p-4 text-sm hover:border-primary/40">
          <span className="block text-xs text-foreground/50">Previous lesson</span>
          <span className="mt-1 block font-semibold">← {previous.label}</span>
        </Link>
      )}
      {next && (
        <Link href={next.href} className={`min-w-0 rounded-xl border border-foreground/10 bg-card/50 p-4 text-sm hover:border-primary/40 sm:text-right ${previous ? "" : "sm:col-start-2"}`}>
          <span className="block text-xs text-foreground/50">Next lesson</span>
          <span className="mt-1 block font-semibold">{next.label} →</span>
        </Link>
      )}
    </nav>
  );
}
