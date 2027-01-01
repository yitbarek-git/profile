import Section from "../section";
import MyImage from "../my-image";

export function AboutMe({ id }: { id?: string }) {
  return (
    <Section id={id} className="mt-8 sm:mt-12">
      <div className="relative mb-8 overflow-hidden rounded-3xl border border-foreground/10 bg-card/60 p-5 shadow-sm sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:radial-gradient(var(--foreground)_0.7px,transparent_0.7px)] [background-size:18px_18px]"
        />
        <div className="relative grid items-center gap-7 sm:grid-cols-[minmax(170px,0.72fr)_1.28fr] sm:gap-10">
          <div className="relative mx-auto w-full max-w-[240px] sm:max-w-none">
            <div aria-hidden="true" className="absolute -inset-3 rounded-[2rem] border border-primary/25 rotate-3" />
            <div className="relative overflow-hidden rounded-[1.5rem] ring-1 ring-foreground/15 shadow-xl shadow-primary/10">
              <MyImage />
            </div>
            <span aria-hidden="true" className="absolute -right-2 -top-2 h-5 w-5 rounded-full border-4 border-card bg-primary" />
          </div>
          <div className="text-center sm:text-left">
            <p className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-primary">Developer portfolio</p>
            <h1 className="font-mono text-3xl font-bold tracking-tight sm:text-4xl">Yitbarek.K</h1>
            <p className="mt-3 text-base leading-relaxed text-foreground/75 sm:text-lg">
              💻 Junior Full-stack Developer · Technology & Education Creator
            </p>
            <div aria-hidden="true" className="mx-auto mt-5 h-px w-20 bg-primary/50 sm:mx-0" />
          </div>
        </div>
      </div>

      <p className="mb-4">
        Hi, I&apos;m Yitbarek. I build full-stack web applications, working
        across the interface, backend, databases, and APIs. I enjoy taking a
        practical idea and turning it into something people can use.
      </p>

      <p className="mb-4">
        I use <span className="font-mono">Python</span> for small automation
        tools, including bots and web scrapers that handle repetitive tasks or
        gather publicly available information. I also work with{" "}
        <span className="font-mono">C++</span>,{" "}
        <span className="font-mono">Java</span>, and{" "}
        <span className="font-mono">MySQL</span>, and keep building my skills
        through hands-on projects.
      </p>

      <p className="mb-8">
        Alongside building software, I create programming and technology
        content about AI, digital skills, and learning. I&apos;m open to
        development projects and collaboration, and I enjoy making useful
        ideas easier to understand and put into practice.
      </p>

      <div className="grid grid-cols-3 overflow-hidden rounded-2xl border border-foreground/10 bg-card/50 text-center font-mono shadow-sm">
        <div className="min-w-0 border-r border-foreground/10 p-3 sm:p-5">
          <p className="text-lg font-bold text-primary sm:text-3xl">Python</p>
          <p className="text-sm text-foreground/50">Programming</p>
        </div>
        <div className="min-w-0 border-r border-foreground/10 p-3 sm:p-5">
          <p className="text-lg font-bold text-primary sm:text-3xl">SQL</p>
          <p className="text-sm text-foreground/50">Databases</p>
        </div>
        <div className="min-w-0 p-3 sm:p-5">
          <p className="text-lg font-bold text-primary sm:text-3xl">Web</p>
          <p className="text-sm text-foreground/50">Development</p>
        </div>
      </div>
    </Section>
  );
}
