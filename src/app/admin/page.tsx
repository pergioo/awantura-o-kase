"use client";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { NewTeam } from "@/features/team/components/NewTeam";
import { Teams } from "@/features/team/components/Teams";
import { useGameState, useTeamState } from "@/store";
import { useShallow } from "zustand/react/shallow";
import { cn } from "@/lib/utils";
import { Timer } from "@/components/Timer";

const Page = () => {
  const {
    initGame,
    drawCategory,
    gameId,
    pot,
    initPot,
    updatePot,
    drawQuestion,
    runAnswering,
    toggleTimer,
    resetGame,
    categoryId,
    answers,
    category,
    isAnswerTime,
    answerEndTimestamp,
    question,
    showAnswers,
  } = useGameState(
    useShallow((state) => ({
      categories: state.drawingCategories,
      gameId: state.game?.id,
      pot: state.game?.pot,
      initGame: state.initGame,
      drawCategory: state.drawCategory,
      initPot: state.initPot,
      updatePot: state.updatePot,
      drawQuestion: state.drawQuestion,
      runAnswering: state.runAnswering,
      toggleTimer: state.toggleTimer,
      resetGame: state.resetGame,
      categoryId: state.game?.categoryId,
      answers: state.game?.question?.answers,
      category: state.game?.category,
      question: state.game?.question,
      isAnswerTime: state.game?.isAnswerTime,
      answerEndTimestamp: state.game?.answerEndTimestamp,
      answerSecondsLeft: state.game?.answerSecondsLeft,
      showAnswers: state.game?.showAnswers,
    }))
  );
  const { resetAuctionPlayers } = useTeamState(
    useShallow((state) => ({
      resetAuctionPlayers: state.resetTeamsAuction,
    }))
  );
  const potRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/socket");
  }, []);

  const handlePotChange = () => {
    if (gameId && potRef.current && +potRef.current.value >= 0) {
      updatePot(gameId, +potRef.current.value);
    }
  };
  const handleRoundStart = () => {
    initGame();
  };
  const handleCategoryDraw = () => {
    if (gameId) drawCategory(gameId);
  };
  const handleAuctionStart = () => {
    if (gameId) initPot(gameId);
  };
  const handleAuctionEnd = () => {
    if (gameId) resetAuctionPlayers();
  };
  const handleQuestionDraw = () => {
    if (gameId && categoryId) drawQuestion(gameId, categoryId);
  };
  const handleRunAnswer = (showAnswers = false) => {
    if (gameId) runAnswering(gameId, showAnswers);
  };
  const handleToggleTimer = () => {
    if (gameId) toggleTimer(gameId);
  };
  const handleResetGame = (passPot = false) => {
    if (gameId) resetGame(gameId, passPot);
  };

  const date = answerEndTimestamp
    ? new Date(answerEndTimestamp).getTime()
    : null;

  return (
    <main className="view">
      {!gameId && (
        <Button onClick={handleRoundStart}>Rozpocznij nową grę</Button>
      )}
      <div className="w-full flex flex-col justify-center items-center gap-2">
        <Button variant="secondary" onClick={handleCategoryDraw}>
          Wylosuj kategorię
        </Button>
        {category?.title}
      </div>
      <Button variant="secondary" onClick={handleAuctionStart}>
        Rozpoczynanie licytacji
      </Button>
      <Button variant="secondary" onClick={handleAuctionEnd}>
        Zamknij aukcję
      </Button>
      <div className="w-full flex flex-col justify-center gap-2 text-left">
        <Button
          variant="secondary"
          onClick={handleQuestionDraw}
          className="self-center"
        >
          Wylosuj pytanie
        </Button>
        {question?.title}
        {answers && (
          <div>
            <ol className="list-inside list-decimal">
              {answers.map((answer, index) => (
                <li
                  key={`ANSWER_${index}`}
                  className={cn(answer.isCorrect && "text-green-600")}
                >
                  {answer.value}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
      <div className="w-full flex flex-col justify-center items-center gap-2">
        <Button
          variant={isAnswerTime ? "secondary" : "success"}
          onClick={() => handleRunAnswer()}
        >
          {isAnswerTime
            ? "Zresetuj czas odpowiadania"
            : "Rozpocznij odpowiedanie"}
        </Button>
      </div>
      <Timer isRunned={isAnswerTime} answerEndTimestamp={date} />
      <Button variant="secondary" onClick={handleToggleTimer}>
        Toggle timer
      </Button>
      <Button
        variant={showAnswers ? "destructive" : "secondary"}
        onClick={() => handleRunAnswer(!showAnswers)}
      >
        {showAnswers ? "Wyłącz" : "Włącz"} podpowiedzi
      </Button>
      <div className="flex gap-2">
        <Button variant="destructive" onClick={() => handleResetGame()}>
          Następna runda
        </Button>

        <Button variant="destructive" onClick={() => handleResetGame(true)}>
          Następna runda (z przekazaniem puli)
        </Button>
      </div>
      <div>Pula: {pot}</div>
      <div className="flex gap-2">
        <Input ref={potRef} type="number" placeholder="Pula" />
        <Button variant="outline" onClick={handlePotChange}>
          Zaktualizuj pule
        </Button>
      </div>

      <Separator />

      <Teams isAdmin />
      <b>Dodaj zespół</b>
      <NewTeam />
    </main>
  );
};

export default Page;
