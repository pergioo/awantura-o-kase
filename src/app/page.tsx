"use client";
import { useEffect } from "react";

import { Teams } from "@/features/team/components/Teams";
import { useGameState } from "@/store";
import { useShallow } from "zustand/react/shallow";
import { Timer } from "@/components/Timer";
import { Card } from "@/components/Card";
import { Separator } from "@/components/ui/separator";

const Page = () => {
  const {
    pot,
    answers,
    category,
    isAnswerTime,
    answerEndTimestamp,
    question,
    showAnswers,
  } = useGameState(
    useShallow((state) => ({
      pot: state.game?.pot,
      category: state.game?.category,
      question: state.game?.question,
      answers: state.game?.question?.answers,
      isAnswerTime: state.game?.isAnswerTime,
      showAnswers: state.game?.showAnswers,
      answerEndTimestamp: state.game?.answerEndTimestamp,
      answerSecondsLeft: state.game?.answerSecondsLeft,
    }))
  );

  useEffect(() => {
    fetch("/api/socket");
  }, []);

  const date = answerEndTimestamp
    ? new Date(answerEndTimestamp).getTime()
    : null;

  return (
    <main className="view">
      <b>Awantura o kase</b>
      <div className="flex flex-col gap-4 justify-center items-center">
        <Card title="Kategoria">
          <b>{category?.title || "Brak"}</b>
        </Card>
        <Card title="Pula">
          <b>{pot || 0}</b>
        </Card>
        <Card title="Pytanie">
          <b>{question?.title || "Brak"}</b>
        </Card>
        <Card title="Podpowiedzi">
          {showAnswers &&
            answers?.map((answer, index) => (
              <div key={`ANSWER_${index}`} className="flex items-center gap-1">
                <span className="text-xs">{index + 1})</span>
                <span>{answer.value}</span>
              </div>
            ))}
        </Card>
        <Timer isRunned={isAnswerTime} answerEndTimestamp={date} />
      </div>

      <Separator />
      <Teams />
    </main>
  );
};

export default Page;
