"use client";
import { useEffect } from "react";

import { Teams } from "@/features/team/components/Teams";
import { useGameState } from "@/store";
import { useShallow } from "zustand/react/shallow";
import { Timer } from "@/components/Timer";
import { Card } from "@/components/Card";
import { Separator } from "@/components/ui/separator";
import { formatNumber } from "@/lib/utils";
import Image from "next/image";
import { CategoryDraw } from "@/components/CategoryDraw";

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
      {category && <CategoryDraw category={category?.title} />}

      <Image
        src={"/awok.jpg"}
        alt="Awok"
        width={300}
        height={200}
        className="rounded-md mb-4"
      />

      <Teams />

      <Separator />

      <div className="flex flex-col gap-3 w-full">
        <div className="grid gap-3 w-full sm:grid-cols-3">
          <Card title="Kategoria">
            <b>{category?.title || "Brak"}</b>
          </Card>
          <Card title="Pula">
            <b>{pot ? formatNumber(pot) : 0} PLN</b>
          </Card>
          <Card title="Czas do końca">
            <b>
              <Timer isRunned={isAnswerTime} answerEndTimestamp={date} />
            </b>
          </Card>
        </div>
        <Card title="Pytanie">
          <b>{question?.title || "Brak"}</b>
          {answers && showAnswers && (
            <div>
              <ol className="list-inside list-decimal">
                {answers.map((answer, index) => (
                  <li key={`ANSWER_${index}`}>{answer.value}</li>
                ))}
              </ol>
            </div>
          )}
        </Card>
      </div>
    </main>
  );
};

export default Page;
