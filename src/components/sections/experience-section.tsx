
import Section from "@/components/section";
import Pill from "@/components/pill";
import { EXPERIENCE, TECH_STACK } from "@/data/experience";

export default function ExperienceSection({ id }: { id?: string }) {
  return (
    <Section id={id} sectionNumber={3} sectionTitle="💼 Experience">
      <div>
        <div className="relative ml-2 mt-2 rounded-2xl border border-foreground/10 bg-card/40 p-5 sm:p-7">
          <div className="absolute bottom-7 left-[1.75rem] top-7 w-px bg-gradient-to-b from-primary/60 via-primary/25 to-transparent" />

          {EXPERIENCE.map((job, i) => (
            <div
              key={`${job.company}-${i}`}
              className="relative pl-8 pb-10 last:pb-0"
            >
              <div className="absolute left-0 top-1.5 grid h-4 w-4 place-items-center rounded-full border-2 border-primary bg-background shadow-[0_0_0_4px_var(--card)]">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              </div>

      <div className="text-primary mb-1">{job.date}</div>

              <h3 className="font-bold">
                {job.role}
                {job.company && (
                  <span className="text-foreground/50 font-normal">
                    {" "}
                    @ {job.company}
                  </span>
                )}
              </h3>

              <ul className="text-sm mt-2 space-y-1 ml-4">
                {job.description.map((desc, i) => (
                  <li key={`${desc}-${i}`} className="list-disc">
                    {desc}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-2xl border border-primary/20 bg-card/60 p-4 shadow-sm sm:p-6">
          <p className="mb-5 font-mono text-base text-foreground">🛠️ Tech stack</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {TECH_STACK.map(({ category, items }) => (
              <div key={category} className="rounded-xl border border-foreground/10 bg-background/50 p-3 sm:p-4">
                <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-foreground/55">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-primary" />
                  {category}
                </p>
                <div className="flex flex-wrap gap-2">
                  {items.map((t) => (
                    <Pill key={`${category}-${t}`} name={t} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
