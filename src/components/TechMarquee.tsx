"use client";

import { motion } from "framer-motion";

const tech = [
  "React",
  "Next.js",
  "TypeScript",
  "TailwindCSS",
  "Redux",
  "Framer Motion",
  "React Query",
  "Supabase",
  "Three.js",
  "Unit Testing",
  "UI/UX",
  "System Design",
  "Animations",
  "Accessibility",
  "Git",
];

const duplicated = [...tech, ...tech];

function Row({ direction }: { direction: "l" | "r" }) {
  return (
    <motion.div
      className="flex gap-8 shrink-0"
      animate={{ x: direction === "l" ? [0, -960] : [-960, 0] }}
      transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
    >
      {duplicated.map((t, i) => (
        <span
          key={`${direction}-${t}-${i}`}
          className="font-mono text-sm text-zinc-500 whitespace-nowrap"
        >
          {t}
        </span>
      ))}
    </motion.div>
  );
}

export default function TechMarquee() {
  return (
    <section className="py-12 border-t border-zinc-800/60 overflow-hidden">
      <div className="flex gap-8">
        <Row direction="l" />
        <Row direction="r" />
      </div>
    </section>
  );
}
