import { AtSign, Code2, Link2, CirclePlay, Music2 } from "lucide-react";
import { EMAIL, GITHUB_PROFILE, LINKED_IN_PROFILE } from "@/data/social-links";
import RollingLink from "../rolling-link";
import Section from "../section";

const CONTACT_LINKS = [
  {
    href: `mailto:${EMAIL}`,
    label: EMAIL,
    icon: AtSign,
  },
  {
    href: GITHUB_PROFILE,
    label: "GitHub",
    icon: Code2,
  },
  {
    href: LINKED_IN_PROFILE,
    label: "LinkedIn",
    icon: Link2,
  },
  {
    href: "https://www.youtube.com/@aplusacademy1",
    label: "YouTube · Aplus Academy (education)",
    icon: CirclePlay,
  },
  {
    href: "https://www.youtube.com/@yitbarekk",
    label: "YouTube · Personal channel",
    icon: CirclePlay,
  },
  {
    href: "https://www.tiktok.com/@yitbarekk21",
    label: "TikTok",
    icon: Music2,
  },
];

export default function ContactSection({ id }: { id?: string }) {
  return (
    <Section id={id} sectionNumber={4} sectionTitle="📩 Contact">
      <p className="mb-6 max-w-xl text-xl font-mono sm:text-2xl">
        Have a development project or collaboration in mind? I&apos;d be glad
        to hear about it.
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CONTACT_LINKS.map(({ href, label, icon: Icon }) => (
          <div
            key={href}
            className="group flex min-w-0 items-center gap-3 rounded-xl border border-foreground/10 bg-card/50 px-4 py-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card hover:shadow-md"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-primary/15 bg-primary/5 transition-colors group-hover:bg-primary/10">
              <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
            </span>
            <RollingLink
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="min-w-0 break-words font-mono text-sm font-semibold leading-snug text-primary focus-visible:outline-2 focus-visible:outline-offset-4 sm:text-base"
            >
              {label}
            </RollingLink>
          </div>
        ))}
      </div>
    </Section>
  );
}
