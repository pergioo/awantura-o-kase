"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { animate, motion, useMotionValue } from "motion/react";

import { useGameState } from "@/store";
import { cn } from "@/lib/utils";

const ITEM_WIDTH = 200;
// Ile kafli co najmniej przelatuje - niezależnie od liczby kategorii.
const MIN_TRAVEL = 200;

/** Animacja uruchamia się tylko po świeżym losowaniu, nie po odświeżeniu. */
export const CategoryDraw = () => {
  const draw = useGameState((state) => state.draw);
  const [finishedKey, setFinishedKey] = useState<number | null>(null);
  const [isSpinned, setIsSpinned] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const isVisible = !!draw && draw.key !== finishedKey;

  const items = useMemo(() => {
    if (!draw) return [];
    // Zapas 25 kafli za wygraną, żeby taśma wypełniała nawet ekran 4K.
    const repeats =
      Math.ceil(MIN_TRAVEL / draw.categories.length) +
      Math.ceil(25 / draw.categories.length) +
      1;
    return Array.from({ length: repeats }, () => draw.categories).flat();
  }, [draw]);

  useEffect(() => {
    if (!draw || !viewportRef.current) return;
    setIsSpinned(false);

    const count = draw.categories.length;
    const index =
      Math.ceil(MIN_TRAVEL / count) * count +
      draw.categories.indexOf(draw.winner);
    const offset = (Math.random() - 0.5) * ITEM_WIDTH * 0.8;
    const target =
      viewportRef.current.offsetWidth / 2 -
      (index * ITEM_WIDTH + ITEM_WIDTH / 2 + offset);

    x.set(0);
    let timeout: ReturnType<typeof setTimeout>;
    const controls = animate(x, target, {
      duration: 14,
      // Łagodniejsze hamowanie: ruch widać przez całe losowanie.
      ease: [0.2, 0.4, 0.2, 1],
      onComplete: () => {
        setIsSpinned(true);
        timeout = setTimeout(() => setFinishedKey(draw.key), 3000);
      },
    });

    return () => {
      controls.stop();
      clearTimeout(timeout);
    };
  }, [draw, x]);

  const winnerIndex = draw
    ? Math.ceil(MIN_TRAVEL / draw.categories.length) * draw.categories.length +
      draw.categories.indexOf(draw.winner)
    : -1;

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 bg-background">
      <p
        aria-live="polite"
        className="min-h-20 px-4 text-center text-4xl font-extrabold uppercase text-primary md:text-6xl"
      >
        {isSpinned ? draw.winner : "Losujemy kategorię…"}
      </p>
      <div ref={viewportRef} className="relative w-full overflow-hidden">
        <div className="absolute inset-y-0 left-1/2 z-10 w-1 -translate-x-1/2 bg-primary shadow-[0_0_20px_var(--primary)]" />
        <motion.div className="flex w-max" style={{ x }}>
          {items.map((category, index) => (
            <div
              key={index}
              style={{ width: ITEM_WIDTH }}
              className="shrink-0 px-1"
            >
              <div
                className={cn(
                  "flex h-[40vh] items-center justify-center rounded-lg border bg-card p-3",
                  isSpinned &&
                    index === winnerIndex &&
                    "border-4 border-primary bg-primary/15",
                )}
              >
                <b className="break-words text-center uppercase [overflow-wrap:anywhere]">
                  {category}
                </b>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};
