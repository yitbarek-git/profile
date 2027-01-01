"use client";

import { useMemo, useState } from "react";
import { completeLearningExercise } from "./article-tools";

const STARTER = `<article>
  <h2>Learning HTML</h2>
  <p>HTML gives structure to content.</p>
  <a href="https://developer.mozilla.org">Learn more</a>
</article>`;

type TreeNode = { tag: string; children: TreeNode[] };
const VOID_TAGS = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);

function makeTagOutline(source: string): TreeNode {
  const root: TreeNode = { tag: "document", children: [] };
  const stack = [root];
  for (const match of source.matchAll(/<\s*(\/?)\s*([a-z][\w-]*)\b[^>]*>/gi)) {
    const closing = match[1] === "/";
    const tag = match[2].toLowerCase();
    if (closing) {
      const openIndex = stack.map((node) => node.tag).lastIndexOf(tag);
      if (openIndex > 0) stack.length = openIndex;
      continue;
    }
    const node = { tag, children: [] };
    stack[stack.length - 1].children.push(node);
    const selfClosing = match[0].endsWith("/>") || VOID_TAGS.has(tag);
    if (!selfClosing) stack.push(node);
  }
  return root;
}

function Tree({ node, depth = 0 }: { node: TreeNode; depth?: number }) {
  return (
    <li>
      <span className="font-mono text-sm text-primary">{node.tag === "document" ? "Document" : `<${node.tag}>`}</span>
      {node.children.length > 0 && (
        <ul className="ml-4 mt-1 space-y-1 border-l border-foreground/10 pl-3">
          {node.children.map((child, index) => <Tree key={`${child.tag}-${depth}-${index}`} node={child} depth={depth + 1} />)}
        </ul>
      )}
    </li>
  );
}

export default function HTMLPlayground() {
  const [source, setSource] = useState(STARTER);
  const outline = useMemo(() => makeTagOutline(source), [source]);
  const challengeDone =
    source !== STARTER && /<a\b/i.test(source) && /href\s*=/i.test(source);

  function updateSource(value: string) {
    setSource(value);
    if (value !== STARTER && /<a\b/i.test(value) && /href\s*=/i.test(value)) {
      completeLearningExercise("html-history-and-modern-use");
    }
  }

  return (
    <section className="my-8 rounded-2xl border border-primary/20 bg-card/50 p-4 shadow-sm sm:p-6" aria-label="Interactive HTML editor">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Try it yourself</p>
          <h3 className="mt-1 text-xl font-semibold">Edit HTML and see the result</h3>
          <p className="mt-1 text-sm text-foreground/65">The preview updates as you type. It runs in a sandboxed frame without scripts.</p>
        </div>
        <button type="button" onClick={() => setSource(STARTER)} className="min-h-11 rounded-lg border border-foreground/15 px-3 py-2 text-sm hover:border-primary/40">Reset example</button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <label className="block min-w-0">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-foreground/55">HTML source</span>
          <textarea value={source} onChange={(event) => updateSource(event.target.value)} spellCheck={false} aria-label="Editable HTML source" className="min-h-64 w-full resize-y rounded-xl border border-foreground/10 bg-[#15151a] p-4 font-mono text-sm leading-6 text-violet-100 outline-none focus:border-primary/50" />
        </label>
        <div className="min-w-0">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-foreground/55">Live browser preview</p>
          <iframe title="Live preview of edited HTML" sandbox="" srcDoc={source} className="h-64 w-full rounded-xl border border-foreground/10 bg-white" />
        </div>
      </div>

      <div className="mt-4 grid gap-4 rounded-xl border border-foreground/10 bg-background/60 p-4 sm:grid-cols-[1fr_auto]">
        <div>
          <p className="text-sm font-semibold">DOM element outline</p>
          <p className="mt-1 text-xs text-foreground/60">A simplified tree of the element tags in your editor; text nodes and browser error recovery are not shown.</p>
          <ul className="mt-3"><Tree node={outline} /></ul>
        </div>
        <div className="self-start rounded-lg border border-primary/15 bg-primary/5 p-3 text-sm sm:max-w-56">
          <p className="font-semibold">Small challenge</p>
          <p className="mt-1 text-foreground/70">Edit the markup and keep an anchor with an <code>href</code> attribute.</p>
          <p className={`mt-2 text-xs font-medium ${challengeDone ? "text-emerald-600" : "text-foreground/50"}`} role="status">{challengeDone ? "Challenge complete: edited markup includes an anchor with href." : "Edit the markup; the example must include an anchor with href."}</p>
        </div>
      </div>
    </section>
  );
}
