"use client";

import Link from "next/link";
import {
  motion,
  MotionConfig,
  useReducedMotion,
  useIsPresent,
} from "motion/react";
import type { ComponentProps, ReactNode } from "react";

export function MotionShell({ children }: { children: ReactNode }) {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.22, ease: "easeOut" }}
    >
      {children}
    </MotionConfig>
  );
}

const MotionLink = motion.create(Link);

export function RevealLink({
  index = 0,
  external,
  ...props
}: Pick<ComponentProps<"a">, "children" | "className" | "rel" | "target"> & {
  index?: number;
  external?: boolean;
  href: string;
}) {
  const reduced = useReducedMotion();
  const Card = external ? motion.a : MotionLink;
  return (
    <Card
      {...props}
      initial={reduced ? false : { opacity: 0.7, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: reduced ? 0 : 0.24,
        delay: reduced ? 0 : (index % 6) * 0.035,
        ease: "easeOut",
      }}
    />
  );
}

export function CollectionPanel({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const present = useIsPresent();
  return (
    <motion.div
      inert={!present}
      className="overflow-hidden"
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.22, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
}
