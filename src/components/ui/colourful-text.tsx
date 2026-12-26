"use client";

import { motion, useReducedMotion } from "motion/react";

const palette = ["#f6d29b", "#e8b9da", "#cbbaff", "#aeccff", "#d7bcf4", "#ffd6ad"];

export function ColourfulText({ text }: { text: string }) {
  const reduced = useReducedMotion();
  if (reduced) return text;

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {Array.from(text.matchAll(/\S+|\s+/gu)).map(({ 0: word, index }) => {
          if (/^\s+$/.test(word)) return word;
          return (
            <span key={index} className="colourful-word">
              {Array.from(word).map((letter, character) => {
                const i = index + character;
                return <motion.span key={character} className="inline-block"
                  initial={false}
                  animate={{ color: ["#f1d3a0", palette[i % palette.length], palette[(i + 2) % palette.length]], y: [0, -2, 0] }}
                  transition={{ duration: .75, delay: .14 + Math.min(i, 22) * .025, ease: "easeInOut" }}>
                  {letter}
                </motion.span>;
              })}
            </span>
          );
        })}
      </span>
    </>
  );
}
