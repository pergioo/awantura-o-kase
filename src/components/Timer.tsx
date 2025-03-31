"use client";

import { Card } from "@/components/Card";
import { useEffect, useState } from "react";

type TimerProps = {
  isRunned: boolean | undefined;
  answerEndTimestamp: number | null;
};

const Timer = ({ isRunned, answerEndTimestamp }: TimerProps) => {
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    const updateTime = () => {
      if (!answerEndTimestamp) return;

      const now = Date.now();
      const end = answerEndTimestamp;
      const diff = Math.max(0, Math.floor((end - now) / 1000));

      setTimeLeft(diff);

      if (diff === 0 && interval) {
        clearInterval(interval);
        interval = null;
      }
    };

    if (isRunned && answerEndTimestamp) {
      updateTime();
      interval = setInterval(updateTime, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunned, answerEndTimestamp]);

  const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
      2,
      "0"
    )}`;
  };

  return (
    <Card title="Czas do końca">
      <div className="text-xl font-mono min-w-[120px] text-center py-2">
        {formatTime(timeLeft)}
      </div>
    </Card>
  );
};

export { Timer };
