"use client";

import Image from "next/image";
import { useShallow } from "zustand/react/shallow";

import { Answers } from "@/components/Answers";
import { CategoryDraw } from "@/components/CategoryDraw";
import { Status } from "@/components/Status";
import { Timer } from "@/components/Timer";
import { Teams } from "@/features/team/components/Teams";
import { useGameState } from "@/store";
import { formatNumber } from "@/lib/utils";

const Page = () => {
  const {
    pot,
    category,
    question,
    showAnswers,
    answerRevealed,
    animateAnswerReveal,
  } = useGameState(
    useShallow((state) => ({
      pot: state.game?.pot,
      category: state.game?.category,
      question: state.game?.question,
      showAnswers: state.game?.showAnswers,
      answerRevealed: state.game?.answerRevealed,
      animateAnswerReveal: state.animateAnswerReveal,
    }))
  );

  return (
    <main className="view stage tv:h-dvh tv:max-w-none tv:overflow-hidden tv:px-6 tv:py-4">
      <CategoryDraw />
      <Status />

      <div className="grid w-full gap-3 sm:grid-cols-3 tv:grid-cols-[auto_1fr_1fr_1fr]">
        <Image
          src="/awok.jpg"
          alt="Awantura o kasę"
          width={768}
          height={432}
          priority
          className="h-auto w-full max-w-sm justify-self-center rounded-xl sm:col-span-3 tv:col-span-1 tv:h-28 tv:w-auto"
        />
        <section className="panel">
          <h2 className="label">Kategoria</h2>
          <p className="line-clamp-2 text-2xl font-bold break-words">
            {category?.title ?? "—"}
          </p>
        </section>
        <section className="panel border-primary">
          <h2 className="label">Pula</h2>
          <p className="text-4xl font-extrabold text-primary tabular-nums tv:text-5xl">
            {formatNumber(pot ?? 0)} <span className="text-lg">PLN</span>
          </p>
        </section>
        <section className="panel">
          <h2 className="label">Czas</h2>
          <Timer className="text-4xl tv:text-5xl" />
        </section>
      </div>

      <section className="panel w-full gap-4 py-8 tv:min-h-0 tv:flex-1 tv:py-4" aria-live="polite">
        <h2 className="label">Pytanie</h2>
        <p className="text-2xl font-bold text-balance md:text-3xl tv:text-4xl">
          {question?.title ?? "Czekamy na pytanie…"}
        </p>
        {question && showAnswers && (
          <Answers
            answers={question.answers}
            highlight={!!answerRevealed}
            animateReveal={animateAnswerReveal}
            className="w-full text-lg tv:text-2xl"
          />
        )}
      </section>

      <Teams />
    </main>
  );
};

export default Page;
