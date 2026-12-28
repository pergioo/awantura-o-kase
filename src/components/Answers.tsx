"use client";

import { useEffect, useState } from "react";
import type { Answer } from "@prisma/client";

import { cn } from "@/lib/utils";

const SCAN_INTERVAL_MS = 300;
const SCAN_PULSES = 13;

const Answers = ({
  answers,
  highlight,
  animateReveal = false,
  className,
}: {
  answers: Answer[];
  highlight: boolean;
  animateReveal?: boolean;
  className?: string;
}) => {
  const [scan, setScan] = useState<{ index: number; pulse: number } | null>(null);
  const [scanFinished, setScanFinished] = useState(false);
  const revealed = highlight && (!animateReveal || scanFinished);

  useEffect(() => {
    if (!highlight || !animateReveal || !answers.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setScanFinished(true);
      return;
    }

    let previous = -1;
    let pulse = 0;
    const step = () => {
      if (pulse === SCAN_PULSES) {
        clearInterval(interval);
        setScan(null);
        setScanFinished(true);
        return;
      }

      let next = Math.floor(
        Math.random() *
          (previous < 0 || answers.length === 1
            ? answers.length
            : answers.length - 1)
      );
      if (answers.length > 1 && previous >= 0 && next >= previous) next++;
      previous = next;
      setScan({ index: next, pulse: pulse++ });
    };
    const interval = setInterval(step, SCAN_INTERVAL_MS);
    step();

    return () => {
      clearInterval(interval);
      setScan(null);
      setScanFinished(false);
    };
  }, [highlight, animateReveal, answers.length]);

  return (
    <ol className={cn("grid gap-2 sm:grid-cols-2", className)}>
      {answers.map((answer, index) => (
        <li
          key={answer.id}
          className={cn(
            "relative flex items-center gap-3 rounded-lg border bg-secondary px-4 py-3 text-left font-semibold",
            revealed &&
              (answer.isCorrect
                ? "border-green-400 bg-green-600 text-white"
                : "opacity-40")
          )}
        >
          {scan?.index === index && (
            <span
              key={scan.pulse}
              aria-hidden="true"
              className="answer-reveal-scan pointer-events-none absolute inset-0 rounded-lg"
            />
          )}
          <span className={cn("font-bold", !revealed && "text-primary")}>
            {String.fromCharCode(65 + index)}
          </span>
          {answer.value}
          {revealed && answer.isCorrect && (
            <span className="ml-auto" aria-label="poprawna">
              ✓
            </span>
          )}
        </li>
      ))}
    </ol>
  );
};

export { Answers };
