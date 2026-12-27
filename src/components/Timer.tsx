"use client";

import { useEffect, useState } from "react";
import { useShallow } from "zustand/react/shallow";

import { useGameState } from "@/store";
import { ANSWER_SECONDS } from "@/lib/constans";
import { cn } from "@/lib/utils";

const useSecondsLeft = () => {
  const { isRunning, end, paused, offset } = useGameState(
    useShallow((state) => ({
      isRunning: state.game?.isAnswerTime,
      end: state.game?.answerEndTimestamp,
      paused: state.game?.answerSecondsLeft,
      offset: state.clockOffset,
    }))
  );
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!isRunning) return;
    setNow(Date.now());
    const interval = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(interval);
  }, [isRunning, end]);

  if (!isRunning) return paused ?? (end ? 0 : ANSWER_SECONDS);
  const left = Math.ceil((new Date(end!).getTime() - now - offset) / 1000);
  return Math.min(ANSWER_SECONDS, Math.max(0, left));
};

const Timer = ({ className }: { className?: string }) => {
  const seconds = useSecondsLeft();
  const text = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(
    seconds % 60
  ).padStart(2, "0")}`;

  return (
    <span
      role="timer"
      className={cn(
        "font-mono font-bold tabular-nums",
        seconds <= 10 && "text-destructive",
        seconds > 0 && seconds <= 10 && "motion-safe:animate-pulse",
        className
      )}
    >
      {text}
    </span>
  );
};

export { Timer };
