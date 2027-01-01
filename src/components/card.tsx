"use client";

import Image from "next/image";
import Link from "next/link";
import { useSound } from "./hooks/use-sound";

type CardProps = {
  src: string;
  alt: string;
  href?: string;
  children?: React.ReactNode;
};

export default function Card({ src, alt, href, children }: CardProps) {
  const { play } = useSound();
  const cardBody = (
    <article
      onMouseEnter={() => play("hover")}
      onClick={() => play("click")}
      className="group/card w-full overflow-hidden rounded-2xl border border-foreground/10 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10"
    >
      <div className="relative mb-0 overflow-hidden bg-foreground/5">
        <Image
          src={src}
          alt={alt}
          width={1280}
          height={720}
          className="block aspect-video w-full object-cover transition-transform duration-500 group-hover/card:scale-[1.035]"
        />
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-60" />
      </div>
      {children && <div className="px-4 pb-5 pt-4 sm:px-5">{children}</div>}
    </article>
  );

  if (href) {
    return (
      <Link href={href} className="block">
        {cardBody}
      </Link>
    );
  }

  return cardBody;
}
