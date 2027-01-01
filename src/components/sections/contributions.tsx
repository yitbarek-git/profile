"use client";

import { GITHUB_PROFILE } from "@/data/social-links";
import Section from "../section";
import Image from "next/image";
import Link from "next/link";
import { useSound } from "../hooks/use-sound";

const GITHUB_USERNAME = "yitbarek-git";

export default function Contributions() {
  const { play } = useSound();

  return (
    <Section id="github" sectionNumber={5} sectionTitle="🌱 GitHub Contribution">
      <Link
        href={GITHUB_PROFILE}
        aria-label="View my GitHub profile"
        title="View my GitHub profile"
        onMouseEnter={() => play("hover")}
        onClick={() => play("click")}
        className="group block rounded-2xl border border-foreground/10 bg-card/60 p-3 shadow-sm transition-all duration-200 hover:border-primary/35 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 sm:p-5"
      >
        <div className="relative aspect-[3/1] w-full overflow-hidden rounded-xl bg-background/70 px-2 py-3 sm:px-4">
          <Image
            src={`https://ghchart.rshah.org/green/${GITHUB_USERNAME}`}
            alt={`GitHub contribution activity for ${GITHUB_USERNAME}`}
            fill
            sizes="100vw"
            className="object-contain transition-transform duration-300 group-hover:scale-[1.015]"
          />
        </div>
      </Link>
    </Section>
  );
}
