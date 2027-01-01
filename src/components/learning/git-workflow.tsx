"use client";

import { useState } from "react";

const STEPS = [
  { label: "Edit", message: "A file changed in the working tree.", working: ["README.md*"], staged: [], commits: ["a12f · initial project"], remote: ["a12f"] },
  { label: "Stage", message: "git add selects the change for the next commit.", working: [], staged: ["README.md"], commits: ["a12f · initial project"], remote: ["a12f"] },
  { label: "Commit", message: "git commit records the staged snapshot locally.", working: [], staged: [], commits: ["a12f · initial project", "b38c · update README"], remote: ["a12f"] },
  { label: "Push", message: "git push sends the local commit to the configured remote.", working: [], staged: [], commits: ["a12f · initial project", "b38c · update README"], remote: ["a12f", "b38c"] },
];

export default function GitWorkflow() {
  const [step, setStep] = useState(0);
  const [showConflict, setShowConflict] = useState(false);
  const current = STEPS[step];

  return (
    <section className="my-8 rounded-2xl border border-primary/20 bg-card/50 p-5 shadow-sm sm:p-6" aria-label="Interactive Git workflow diagram">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Interactive workflow</p>
      <h3 className="mt-1 text-xl font-semibold">From edit to shared commit</h3>
      <p className="mt-1 text-sm text-foreground/65">Select a step to see where the change lives. This diagram models Git concepts; it does not run Git commands.</p>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Git workflow steps">
        {STEPS.map((item, index) => <button key={item.label} type="button" aria-pressed={step === index} onClick={() => setStep(index)} className={`min-h-11 rounded-full border px-4 py-2 text-sm font-medium ${step === index ? "border-primary bg-primary text-background" : "border-foreground/15 hover:border-primary/40"}`}>{index + 1}. {item.label}</button>)}
      </div>
      <p className="mt-3 min-h-6 text-sm" role="status">{current.message}</p>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {([
          ["Working tree", current.working],
          ["Staging area", current.staged],
          ["Local history", current.commits],
          ["Remote repository", current.remote],
        ] as const).map(([label, values], index) => (
          <div key={label} className={`min-h-32 rounded-xl border p-3 transition-colors ${index === step && step < 2 ? "border-primary/40 bg-primary/5" : "border-foreground/10 bg-background/60"}`}>
            <p className="text-xs font-semibold uppercase tracking-wider text-foreground/50">{label}</p>
            <div className="mt-3 space-y-2">
              {values.length ? values.map((value) => <div key={value} className="rounded-lg border border-foreground/10 bg-card px-2 py-1.5 font-mono text-xs">{value}</div>) : <p className="text-xs italic text-foreground/40">No change here yet</p>}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-foreground/10 bg-background/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-semibold">Branch and merge view</p>
            <p className="mt-1 text-sm text-foreground/65">A feature branch starts from main; merging brings its commit into the target branch.</p>
          </div>
          <button type="button" onClick={() => setShowConflict((value) => !value)} className="min-h-11 rounded-lg border border-foreground/15 px-3 py-2 text-sm hover:border-primary/40">{showConflict ? "Hide conflict example" : "Show merge conflict"}</button>
        </div>
        <div className="mt-4 overflow-x-auto rounded-lg bg-[#15151a] p-4 font-mono text-xs text-violet-100 sm:text-sm" aria-label="Branch commit diagram">
          <div className="min-w-[420px] space-y-2">
            <p><span className="text-emerald-300">main</span> ── ● A ── ● B {showConflict ? "── ◇ resolve" : "───────┐"}</p>
            <p><span className="text-sky-300">feature</span> ───────└── ● C {showConflict ? "── ⚠ same lines edited" : "────────┘ merge"}</p>
            {showConflict && <p className="pt-2 text-amber-200">Review both edits, choose the intended result, then commit the resolution.</p>}
          </div>
        </div>
        <p className="mt-3 text-xs text-foreground/55">A branch label points to a commit. The letters and graph above are a teaching diagram, not a repository history.</p>
      </div>
    </section>
  );
}
