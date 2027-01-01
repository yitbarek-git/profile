"use client";

import { useState } from "react";

const STEPS = [
  { line: "total = 0", n: "—", total: "0", output: "No output yet", why: "Create total and store the integer 0." },
  { line: "for n in range(1, 4):", n: "1", total: "0", output: "No output yet", why: "range(1, 4) provides 1, then 2, then 3. This is the first pass." },
  { line: "total += n", n: "1", total: "1", output: "No output yet", why: "Add the current n (1) to total (0)." },
  { line: "total += n", n: "2", total: "3", output: "No output yet", why: "On the second pass, add 2 to the previous total of 1." },
  { line: "total += n", n: "3", total: "6", output: "No output yet", why: "On the third pass, add 3 to the previous total of 3." },
  { line: "print(total)", n: "—", total: "6", output: "6", why: "The loop ends, then print displays the final value." },
];

export default function PythonTrace() {
  const [step, setStep] = useState(0);
  const current = STEPS[step];

  return (
    <section className="my-8 rounded-2xl border border-primary/20 bg-card/50 p-5 shadow-sm sm:p-6" aria-label="Python step-through walkthrough">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Step-through walkthrough</p>
      <h3 className="mt-1 text-xl font-semibold">Follow a running total</h3>
      <p className="mt-1 text-sm text-foreground/65">This is a manually prepared trace of the example, not a Python interpreter. Use the controls to inspect each execution step.</p>

      <pre className="mt-4 overflow-x-auto rounded-xl bg-[#15151a] p-4 font-mono text-sm leading-6 text-violet-100">{"total = 0\nfor n in range(1, 4):\n    total += n\nprint(total)"}</pre>

      <div className="mt-4 grid gap-4 md:grid-cols-[1.05fr_1fr]">
        <div className="overflow-hidden rounded-xl border border-foreground/10">
          <div className="grid grid-cols-4 bg-foreground/5 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-foreground/55"><span>Step</span><span>Current line</span><span>n</span><span>total</span></div>
          {STEPS.map((item, index) => (
            <button key={`${item.line}-${index}`} type="button" onClick={() => setStep(index)} aria-current={step === index ? "step" : undefined} className={`grid min-h-11 w-full grid-cols-4 gap-1 border-t border-foreground/10 px-3 py-2 text-left text-xs sm:text-sm ${step === index ? "bg-primary/10 text-primary" : "hover:bg-foreground/5"}`}>
              <span>{index + 1}</span><code className="truncate">{item.line}</code><span>{item.n}</span><span>{item.total}</span>
            </button>
          ))}
        </div>
        <div className="rounded-xl border border-foreground/10 bg-background/60 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-foreground/50">Step {step + 1} of {STEPS.length}</p>
          <p className="mt-2 leading-relaxed">{current.why}</p>
          <div className="mt-4 rounded-lg border border-primary/15 bg-primary/5 p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-foreground/50">Program output at this point</p>
            <p className="mt-1 font-mono text-lg">{current.output}</p>
          </div>
          <div className="mt-4 flex gap-2">
            <button type="button" disabled={step === 0} onClick={() => setStep((value) => Math.max(0, value - 1))} className="min-h-11 rounded-lg border border-foreground/15 px-3 py-2 text-sm disabled:opacity-40">Previous</button>
            <button type="button" disabled={step === STEPS.length - 1} onClick={() => setStep((value) => Math.min(STEPS.length - 1, value + 1))} className="min-h-11 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-background disabled:opacity-40">Next step</button>
          </div>
        </div>
      </div>
    </section>
  );
}
