"use client";

import { motion } from "motion/react";
import StackIcon, { type IconName } from "tech-stack-icons";

const TECH_ICON_NAMES: Record<string, IconName> = {
  "Node.js": "nodejs",
  React: "react",
  "Next.js": "nextjs",
  JavaScript: "js",
  TypeScript: "typescript",
  Java: "java",
  Python: "python",
  MySQL: "mysql",
  Git: "git",
  GitHub: "github",
  HTML: "html5",
  CSS: "css3",
  "Tailwind CSS": "tailwindcss",
  SQLite: "sqlite",
  "VS Code": "vscode",
  Figma: "figma",
};

type PillProps = {
  name: string;
};

export default function Pill({ name }: PillProps) {
  const iconName = TECH_ICON_NAMES[name];

  return (
    <motion.span
      whileHover={{
        scale: 1.04,
        backgroundColor: "var(--primary)",
        color: "var(--background)",
      }}
      className="inline-flex cursor-default items-center gap-2 rounded-full border border-primary/25 bg-background/70 px-3 py-1.5 text-xs font-medium text-foreground/80 shadow-sm transition-colors hover:border-primary"
    >
      {iconName && (
        <StackIcon name={iconName} className="h-4 w-4" aria-hidden="true" />
      )}
      {name}
    </motion.span>
  );
}
