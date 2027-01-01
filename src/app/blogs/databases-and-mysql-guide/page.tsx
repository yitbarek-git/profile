import type { Metadata } from "next";
import Link from "next/link";
import SocialActions from "@/components/social-actions";
import Section from "@/components/section";
import { BlogByline, WrittenBy } from "@/components/blog-author";
import { SITE_URL } from "@/data/site";
import ArticleTools, { LessonNavigation } from "@/components/learning/article-tools";
import KnowledgeCheck from "@/components/learning/knowledge-check";
import LearningOverview from "@/components/learning/learning-overview";
import SqlPlayground from "@/components/learning/sql-playground";

const articleUrl =
  SITE_URL.replace(/\/$/, "") + "/blogs/databases-and-mysql-guide/";

export const metadata: Metadata = {
  title: "Databases and MySQL: A Practical Beginner's Guide | Yitbarek.K",
  description:
    "Learn what databases are, why applications use them, how common database types differ, and how to work with relational data using MySQL.",
  alternates: { canonical: articleUrl },
  openGraph: {
    type: "article",
    url: articleUrl,
    title: "Databases and MySQL: A Practical Beginner's Guide",
    description:
      "A beginner-friendly database overview with practical MySQL and SQL examples.",
  },
};

export default function DatabasesAndMySQLGuidePage() {
  return (
    <main className="py-16 md:py-24">
      <Section>
        <article className="mx-auto max-w-3xl">
          <Link href="/blogs/" className="text-sm text-blue-600 hover:underline">
            ← Back to blog and writing
          </Link>

          <header className="mt-8 mb-12 border-b border-muted pb-8">
            <p className="mb-4 text-sm font-medium uppercase tracking-widest text-blue-600">
              Databases · SQL · MySQL
            </p>
            <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
              <span aria-hidden="true">🗄️ </span>Databases and MySQL: A Practical Beginner&apos;s Guide
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-foreground/70">
              Learn how databases keep application data organized, when different
              database types are useful, and how to create and query tables with MySQL.
            </p>
            <BlogByline
              date="January 1, 2027"
              dateTime="2027-01-01"
              readTime="11 min read"
            />
          </header>

          <LearningOverview />
          <ArticleTools slug="databases-and-mysql-guide" />

          <div className="space-y-10 text-base leading-8 text-foreground/85">
            <section>
              <h2 className="mb-4 text-2xl font-semibold">1. What Is a Database?</h2>
              <p>
                A database is an organized collection of information that a
                computer program can store, find, update, and remove. A school
                might keep student names and courses; an online shop might keep
                products, customers, and orders. The database gives these
                applications a structured place to work with that information.
              </p>
              <p className="mt-4">
                A database management system (DBMS) is the software that manages
                a database. MySQL, PostgreSQL, and SQLite are examples of DBMSs.
                An application sends requests to a DBMS, which checks and
                processes them against the stored data.
              </p>
            </section>

            <section>
              <h2 className="mb-4 text-2xl font-semibold">2. Why Use a Database?</h2>
              <p>
                Programs can keep information in variables or files, but those
                approaches become difficult to manage when data grows or must be
                shared. A database is useful because it can:
              </p>
              <ul className="mt-4 list-disc space-y-2 pl-6">
                <li>Keep information organized and searchable.</li>
                <li>Update records without rewriting an entire file.</li>
                <li>Support multiple users and application requests.</li>
                <li>Enforce rules, such as requiring an email or unique ID.</li>
                <li>Control access and provide tools for backup and recovery.</li>
                <li>Connect related information, such as customers and orders.</li>
              </ul>
              <p className="mt-4">
                Databases do not automatically make an application secure or
                fast. Good table design, permissions, backups, and carefully
                written queries still matter.
              </p>
            </section>

            <section>
              <h2 className="mb-4 text-2xl font-semibold">3. Common Database Types</h2>
              <p>
                Different data shapes and workloads call for different database
                models. These are common examples:
              </p>
              <ul className="mt-4 list-disc space-y-3 pl-6">
                <li>
                  <strong>Relational:</strong> Data lives in tables with rows and
                  columns. Tables can connect through keys. MySQL and PostgreSQL
                  are relational databases; they work well for structured data
                  such as accounts, inventory, and orders.
                </li>
                <li>
                  <strong>Document:</strong> Records are stored as flexible
                  document-like objects, often JSON-shaped. MongoDB is a common
                  example, useful when records may have varying fields.
                </li>
                <li>
                  <strong>Key-value:</strong> Each value is looked up by a key.
                  Redis is a common example, often used for caching or short-lived
                  session data.
                </li>
                <li>
                  <strong>Graph:</strong> Nodes represent entities and edges
                  represent their relationships. Neo4j is an example for data
                  where connections are central, such as recommendation or
                  network analysis.
                </li>
              </ul>
              <p className="mt-4">
                These categories describe different ways to model and access
                data. Choose based on the shape of your information and the
                operations your application needs, rather than popularity alone.
              </p>
            </section>

            <section>
              <h2 className="mb-4 text-2xl font-semibold">4. What Is MySQL?</h2>
              <p>
                MySQL is a relational database management system. You define
                tables, choose data types for their columns, and use SQL
                (Structured Query Language) to create tables and work with rows.
                For example, a library could have a <code>books</code> table and
                a <code>members</code> table.
              </p>
              <p className="mt-4">
                MySQL is widely used for websites and business applications. It
                supports table relationships, indexes for lookups, user
                permissions, transactions, and tools for backup. MySQL is the
                database system; SQL is the language used to communicate with it.
              </p>
            </section>

            <section>
              <h2 className="mb-4 text-2xl font-semibold">5. Create a Database and Table</h2>
              <p>
                The following SQL creates a database for a small library and a
                table to store books. Run these statements in a MySQL client
                after connecting to a MySQL server:
              </p>
              <pre className="mt-4 overflow-x-auto rounded-xl bg-muted p-4 text-sm leading-6">
                {"CREATE DATABASE library;\nUSE library;\n\nCREATE TABLE books (\n    id INT AUTO_INCREMENT PRIMARY KEY,\n    title VARCHAR(200) NOT NULL,\n    author VARCHAR(120) NOT NULL,\n    published_year YEAR,\n    available BOOLEAN NOT NULL DEFAULT TRUE\n);"}
              </pre>
              <p className="mt-4">
                A table is made of columns and rows. <code>INT</code> stores a
                whole number, <code>VARCHAR</code> stores text up to a chosen
                length, and <code>YEAR</code> stores a year. The <code>id</code>{" "}
                column is the primary key: it uniquely identifies each row.
                <code> AUTO_INCREMENT</code> lets MySQL assign the next ID.
                <code> NOT NULL</code> requires a value, and <code>DEFAULT</code>{" "}
                provides one when a value is omitted.
              </p>
            </section>

            <section>
              <h2 className="mb-4 text-2xl font-semibold">6. Add and Read Data</h2>
              <p>
                Use <code>INSERT</code> to add a row and <code>SELECT</code> to
                read rows. Naming the columns in an insert makes it clear which
                values go where:
              </p>
              <pre className="mt-4 overflow-x-auto rounded-xl bg-muted p-4 text-sm leading-6">
                {"INSERT INTO books (title, author, published_year)\nVALUES ('The Little Prince', 'Antoine de Saint-Exupéry', 1943);\n\nSELECT id, title, author, available\nFROM books\nWHERE available = TRUE\nORDER BY title;"}
              </pre>
              <p className="mt-4">
                <code>WHERE</code> filters the results and <code>ORDER BY</code>{" "}
                sorts them. Without a filter, a query can return every row in a
                table, so use conditions when you only need a subset. Text values
                use quotes; table and column names do not.
              </p>
            </section>

            <section>
              <h2 className="mb-4 text-2xl font-semibold">7. Update and Delete Carefully</h2>
              <p>
                <code>UPDATE</code> changes existing rows and <code>DELETE</code>{" "}
                removes them. A <code>WHERE</code> condition is important: without
                one, these statements affect every row in the table.
              </p>
              <pre className="mt-4 overflow-x-auto rounded-xl bg-muted p-4 text-sm leading-6">
                {"UPDATE books\nSET available = FALSE\nWHERE id = 1;\n\nDELETE FROM books\nWHERE id = 1;"}
              </pre>
              <p className="mt-4">
                In an application, do not build SQL by joining user input into a
                string. Use prepared statements with parameters so values are
                treated as data, which helps prevent SQL injection. Confirm a
                filter with a <code>SELECT</code> before running a broad update or
                delete.
              </p>
            </section>

            <section>
              <h2 className="mb-4 text-2xl font-semibold">8. Connect Related Tables</h2>
              <p>
                Relational databases connect tables with keys. Suppose the
                library tracks which member borrowed each book. A foreign key
                can point from a loan to a member, ensuring that the referenced
                member exists:
              </p>
              <pre className="mt-4 overflow-x-auto rounded-xl bg-muted p-4 text-sm leading-6">
                {"CREATE TABLE members (\n    id INT AUTO_INCREMENT PRIMARY KEY,\n    name VARCHAR(120) NOT NULL\n);\n\nCREATE TABLE loans (\n    id INT AUTO_INCREMENT PRIMARY KEY,\n    book_id INT NOT NULL,\n    member_id INT NOT NULL,\n    borrowed_on DATE NOT NULL,\n    FOREIGN KEY (book_id) REFERENCES books(id),\n    FOREIGN KEY (member_id) REFERENCES members(id)\n);"}
              </pre>
              <p className="mt-4">
                The foreign keys link each loan to a book and member. A join can
                combine the related rows when you want to see who borrowed which
                book:
              </p>
              <pre className="mt-4 overflow-x-auto rounded-xl bg-muted p-4 text-sm leading-6">
                {"SELECT members.name, books.title, loans.borrowed_on\nFROM loans\nJOIN members ON loans.member_id = members.id\nJOIN books ON loans.book_id = books.id;"}
              </pre>
            </section>

            <SqlPlayground />

            <KnowledgeCheck
              slug="databases-and-mysql-guide"
              title="Tables, keys, and queries"
              questions={[
                {
                  prompt: "What does a primary key identify?",
                  options: [
                    "A unique row in its table",
                    "Every table related to the current table",
                    "The order in which rows are displayed",
                  ],
                  answer: 0,
                  explanation:
                    "A primary key uniquely identifies a row, such as a book's id in the lesson's example.",
                },
                {
                  prompt: "What does a WHERE clause do in a SELECT query?",
                  options: [
                    "Filters which rows are returned",
                    "Creates a new table",
                    "Changes the table's primary key",
                  ],
                  answer: 0,
                  explanation:
                    "WHERE limits results to rows that match its condition.",
                },
                {
                  prompt: "What does the loans table's member_id foreign key do?",
                  options: [
                    "References a member row",
                    "Stores the member's name",
                    "Sorts all loans by date",
                  ],
                  answer: 0,
                  explanation:
                    "The foreign key connects each loan to an existing member record.",
                },
              ]}
            />

            <section>
              <h2 className="mb-4 text-2xl font-semibold">9. Transactions and Good Habits</h2>
              <p>
                A transaction groups several changes into one unit. In MySQL,
                transactional tables such as InnoDB let you commit all the
                changes together or roll them back if something fails. This is
                useful when one action must update multiple related records.
              </p>
              <ul className="mt-4 list-disc space-y-2 pl-6">
                <li>Give each table a primary key and choose fitting data types.</li>
                <li>Use foreign keys to protect relationships between tables.</li>
                <li>Use indexes for columns commonly used to find or join rows.</li>
                <li>Use prepared statements for values supplied by users.</li>
                <li>Give database accounts only the permissions they need.</li>
                <li>Back up important data and practice restoring a backup.</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-4 text-2xl font-semibold">10. Conclusion</h2>
              <p>
                A database stores information so applications can organize and
                work with it reliably. Relational databases such as MySQL model
                data in connected tables, and SQL gives you commands to define
                those tables and create, read, update, and delete records.
              </p>
              <p className="mt-4">
                Start by practicing <code>CREATE TABLE</code>, <code>INSERT</code>,
                <code> SELECT</code>, <code>UPDATE</code>, and <code>DELETE</code>{" "}
                with sample data. Then learn joins, constraints, transactions,
                and prepared statements as you build applications that need
                persistent data.
              </p>
            </section>

            <SocialActions title="Databases and MySQL: A Practical Beginner's Guide" />
            <WrittenBy />

            <footer className="border-t border-muted pt-6">
              <p className="text-sm text-foreground/70">
                Model your data clearly. Query it carefully. Keep it protected.
              </p>
              <Link
                href="/blogs/"
                className="mt-5 inline-block font-medium text-blue-600 hover:underline"
              >
                ← More articles
              </Link>
            </footer>
          </div>
          <LessonNavigation
            previous={{
              href: "/blogs/git-and-github-guide/",
              label: "Git and GitHub",
            }}
          />
        </article>
      </Section>
    </main>
  );
}
