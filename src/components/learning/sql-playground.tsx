"use client";

import { useState } from "react";
import { completeLearningExercise } from "./article-tools";

const BOOKS = [
  { id: 1, title: "The Little Prince", author: "Antoine de Saint-Exupéry", published_year: 1943, available: true },
  { id: 2, title: "Things Fall Apart", author: "Chinua Achebe", published_year: 1958, available: false },
  { id: 3, title: "The Hobbit", author: "J. R. R. Tolkien", published_year: 1937, available: true },
];
const MEMBERS = [{ id: 1, name: "Maya" }, { id: 2, name: "Jon" }];
const LOANS = [{ id: 1, book_id: 2, member_id: 1, borrowed_on: "2026-11-02" }, { id: 2, book_id: 1, member_id: 2, borrowed_on: "2026-11-05" }];
const QUERIES = [
  "SELECT id, title, available FROM books ORDER BY title;",
  "SELECT title, author FROM books WHERE available = TRUE;",
  "SELECT members.name, books.title, loans.borrowed_on FROM loans JOIN members ON loans.member_id = members.id JOIN books ON loans.book_id = books.id;",
];
type Row = Record<string, string | number | boolean>;
type QueryResult = { columns: string[]; rows: Row[] };

function executeSampleQuery(source: string): QueryResult {
  const sql = source.trim().replace(/;\s*$/, "");
  if (/^select\s+members\.name\s*,\s*books\.title\s*,\s*loans\.borrowed_on\s+from\s+loans\s+join\s+members\s+on\s+loans\.member_id\s*=\s*members\.id\s+join\s+books\s+on\s+loans\.book_id\s*=\s*books\.id$/i.test(sql)) {
    const rows = LOANS.map((loan) => {
      const member = MEMBERS.find((item) => item.id === loan.member_id)!;
      const book = BOOKS.find((item) => item.id === loan.book_id)!;
      return { "members.name": member.name, "books.title": book.title, "loans.borrowed_on": loan.borrowed_on };
    });
    return { columns: ["members.name", "books.title", "loans.borrowed_on"], rows };
  }

  const match = sql.match(/^select\s+(.+?)\s+from\s+books(?:\s+where\s+(id|title|author|published_year|available)\s*(=|>=|<=|>|<)\s*(true|false|\d+|'[^']*'|"[^"]*")\s*)?(?:\s+order\s+by\s+(id|title|author|published_year|available)(?:\s+(asc|desc))?)?$/i);
  if (!match) throw new Error("Try SELECT columns FROM books, with an optional supported WHERE or ORDER BY clause, or choose the provided JOIN example.");

  const requested = match[1].trim() === "*" ? Object.keys(BOOKS[0]) : match[1].split(",").map((column) => column.trim());
  const validColumns = new Set(Object.keys(BOOKS[0]));
  if (requested.some((column) => !validColumns.has(column))) throw new Error("One or more selected columns are not in the sample books table.");
  let rows = [...BOOKS] as Row[];
  if (match[2]) {
    const column = match[2];
    const operator = match[3];
    const rawValue = match[4].trim();
    const value: string | number | boolean = /^true$/i.test(rawValue) ? true : /^false$/i.test(rawValue) ? false : /^['"]/.test(rawValue) ? rawValue.slice(1, -1) : Number(rawValue);
    rows = rows.filter((row) => {
      const current = row[column];
      if (operator === "=") return String(current).toLowerCase() === String(value).toLowerCase();
      if (typeof current !== "number" || typeof value !== "number") return false;
      return operator === ">" ? current > value : operator === "<" ? current < value : operator === ">=" ? current >= value : current <= value;
    });
  }
  if (match[5]) {
    const column = match[5];
    const direction = match[6]?.toLowerCase() === "desc" ? -1 : 1;
    rows.sort((left, right) => String(left[column]).localeCompare(String(right[column]), undefined, { numeric: true }) * direction);
  }
  return { columns: requested, rows: rows.map((row) => Object.fromEntries(requested.map((column) => [column, row[column]]))) };
}

export default function SqlPlayground() {
  const [query, setQuery] = useState(QUERIES[0]);
  const [result, setResult] = useState<QueryResult | null>(null);
  const [error, setError] = useState("");

  function runQuery() {
    try {
      setResult(executeSampleQuery(query));
      setError("");
      completeLearningExercise("databases-and-mysql-guide");
    } catch (caught) {
      setResult(null);
      setError(caught instanceof Error ? caught.message : "That query is outside the sample runner's supported SQL.");
    }
  }

  return (
    <section className="my-8 rounded-2xl border border-primary/20 bg-card/50 p-5 shadow-sm sm:p-6" aria-label="Interactive sample SQL playground">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Browser sample playground</p>
      <h3 className="mt-1 text-xl font-semibold">Try a query against library data</h3>
      <p className="mt-1 text-sm text-foreground/65">This small teaching runner executes a limited SELECT subset in your browser against the sample rows below. It is not a MySQL server, and it sends no query over the network.</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-3" aria-label="Sample database tables">
        <div className="rounded-xl border border-foreground/10 bg-background/60 p-3"><p className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary">books · primary key id</p><div className="space-y-1 text-xs">{BOOKS.map((book) => <p key={book.id} className="rounded-md bg-card px-2 py-1"><code>{book.id}</code> · {book.title} · available: {String(book.available)}</p>)}</div></div>
        <div className="rounded-xl border border-foreground/10 bg-background/60 p-3"><p className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary">members · primary key id</p><div className="space-y-1 text-xs">{MEMBERS.map((member) => <p key={member.id} className="rounded-md bg-card px-2 py-1"><code>{member.id}</code> · {member.name}</p>)}</div></div>
        <div className="rounded-xl border border-foreground/10 bg-background/60 p-3"><p className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary">loans · foreign keys</p><div className="space-y-1 text-xs">{LOANS.map((loan) => <p key={loan.id} className="rounded-md bg-card px-2 py-1"><code>{loan.id}</code> · book_id {loan.book_id} · member_id {loan.member_id}</p>)}</div></div>
      </div>

      <div className="mt-4 rounded-xl border border-foreground/10 bg-background/60 p-4">
        <div className="flex flex-wrap gap-2">
          {QUERIES.map((example, index) => <button key={example} type="button" onClick={() => { setQuery(example); setError(""); }} className="min-h-11 rounded-full border border-foreground/15 px-3 py-1.5 text-xs hover:border-primary/40">{["Select books", "Filter available", "Join tables"][index]}</button>)}
        </div>
        <label className="mt-3 block"><span className="sr-only">SQL query</span><textarea value={query} onChange={(event) => setQuery(event.target.value)} spellCheck={false} className="min-h-24 w-full resize-y rounded-lg border border-foreground/10 bg-[#15151a] p-3 font-mono text-xs leading-5 text-violet-100 focus:border-primary/50 focus:outline-none" /></label>
        <button type="button" onClick={runQuery} className="mt-3 min-h-11 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-background hover:opacity-90">Run sample query</button>
        {error && <p className="mt-3 text-sm text-rose-600" role="alert">{error}</p>}
        {result && (
          <div className="mt-4 overflow-x-auto rounded-lg border border-foreground/10" role="region" aria-label="SQL query results" aria-live="polite">
            <table className="w-full min-w-max border-collapse text-left text-xs sm:text-sm">
              <thead className="bg-foreground/5"><tr>{result.columns.map((column) => <th key={column} className="border-b border-foreground/10 px-3 py-2 font-mono font-semibold">{column}</th>)}</tr></thead>
              <tbody>{result.rows.length ? result.rows.map((row, rowIndex) => <tr key={rowIndex} className="odd:bg-background/50">{result.columns.map((column) => <td key={column} className="border-b border-foreground/5 px-3 py-2">{String(row[column])}</td>)}</tr>) : <tr><td colSpan={result.columns.length} className="px-3 py-3 text-foreground/60">No rows matched this query.</td></tr>}</tbody>
            </table>
            <p className="border-t border-foreground/10 px-3 py-2 text-xs text-foreground/50">{result.rows.length} row{result.rows.length === 1 ? "" : "s"} returned</p>
          </div>
        )}
      </div>
    </section>
  );
}
