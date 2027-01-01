"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export const LEARNING_STORAGE_KEY = "portfolio-learning-progress-v1";
export const LEARNING_PROGRESS_EVENT = "portfolio-learning-progress-change";

export type LearningRecord = {
  progress: number;
  completed: boolean;
  score?: number;
};

let volatileLearningRecords: Record<string, LearningRecord> = {};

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
      (typeof record.score === "number" && Number.isFinite(record.score)))
  );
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
      if (isLearningRecord(value)) entries.push([slug, value]);
    }
    return { ...volatileLearningRecords, ...Object.fromEntries(entries) };
  } catch {
    return { ...volatileLearningRecords };
  }
}

export function writeLearningRecord(slug: string, record: LearningRecord) {
  const safeRecord: LearningRecord = {
    progress: Math.max(0, Math.min(100, record.progress)),
    completed: record.completed,
    ...(record.score !== undefined && Number.isFinite(record.score)
      ? { score: record.score }
      : {}),
  };
  try {
    const records = readLearningRecords();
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
  const [completed, setCompleted] = useState(false);
  const [activeId, setActiveId] = useState("");
  const [toc, setToc] = useState<TocItem[]>([]);

  /* eslint-disable react-hooks/set-state-in-effect -- Hydrate browser-only progress and collect headings from the static article. */
  useEffect(() => {
    const records = readLearningRecords();
    const savedRecord = records[slug];
    setCompleted(savedRecord?.completed ?? false);
    setProgress(savedRecord?.progress ?? 0);
    let lastSavedProgress = savedRecord?.progress ?? 0;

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
      if (window.scrollY === 0) return;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const current = scrollable > 0 ? Math.round((window.scrollY / scrollable) * 100) : 100;
      const clamped = Math.max(0, Math.min(100, current));
      setProgress((value) => value === clamped ? value : clamped);
      if (lastSavedProgress === clamped) return;
      lastSavedProgress = clamped;
      const currentRecords = readLearningRecords();
      writeLearningRecord(slug, {
        progress: clamped,
        completed: currentRecords[slug]?.completed ?? false,
        score: currentRecords[slug]?.score,
      });
    };
    const refreshRecord = () => {
      const record = readLearningRecords()[slug];
      setCompleted(record?.completed ?? false);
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
    const nextCompleted = !completed;
    setCompleted(nextCompleted);
    const existing = readLearningRecords()[slug];
    writeLearningRecord(slug, {
      progress: nextCompleted ? 100 : progress,
      completed: nextCompleted,
      score: existing?.score,
    });
    if (nextCompleted) setProgress(100);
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
        className="fixed inset-x-0 top-0 z-[60] h-1 bg-foreground/10"
      >
        <div className="h-full bg-primary transition-[width] duration-150" style={{ width: `${progress}%` }} />
      </div>

      <div className="sticky top-16 z-30 my-5 rounded-xl border border-foreground/10 bg-background/95 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm">
            <span className="min-w-0 truncate font-medium">
              <span className="text-primary">On this page</span>
              {activeId && <span className="ml-2 text-foreground/60">{toc.find((item) => item.id === activeId)?.label}</span>}
            </span>
            <span className="shrink-0 font-mono text-xs text-foreground/55">{progress}% read · {completed ? "Completed" : "In progress"}</span>
          </summary>
          <div className="border-t border-foreground/10 px-4 pb-4 pt-3">
            <nav aria-label="Table of contents" className="flex max-h-48 flex-wrap gap-2 overflow-y-auto">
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
            <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-foreground/10 pt-3">
              <button type="button" onClick={markComplete} aria-pressed={completed} className="min-h-11 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-background transition-opacity hover:opacity-85">
                {completed ? "Completed · click to reopen" : "Mark as completed"}
              </button>
              {progress > 0 && progress < 95 && (
                <button type="button" onClick={resumeReading} className="min-h-11 text-xs text-primary underline-offset-4 hover:underline">Resume where I left off</button>
              )}
            </div>
          </div>
        </details>
      </div>

    </>
  );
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
