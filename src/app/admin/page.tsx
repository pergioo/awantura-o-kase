"use client";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { NewTeam } from "@/features/team/components/NewTeam";
import { Teams } from "@/features/team/components/Teams";
import { useGameState, useTeamState } from "@/store";
import { useShallow } from "zustand/react/shallow";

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
    console.log(gameId, categoryId);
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

  return (
    <main className="view">
      {!gameId && (
        <Button onClick={handleRoundStart}>Rozpocznij nową runde</Button>
      )}
      <Button variant="secondary" onClick={handleCategoryDraw}>
        Wylosuj kategorię
      </Button>
      <Button variant="secondary" onClick={handleAuctionStart}>
        Rozpoczynanie licytacji
      </Button>
      <Button variant="secondary" onClick={handleAuctionEnd}>
        Zamknij aukcję
      </Button>
      <Button variant="secondary" onClick={handleQuestionDraw}>
        Wylosuj pytanie
      </Button>
      <Button variant="secondary" onClick={() => handleRunAnswer()}>
        Rozpocznij odpowiedanie
      </Button>
      <Button variant="secondary" onClick={handleToggleTimer}>
        Toggle timer
      </Button>
      <Button variant="secondary" onClick={() => handleRunAnswer(true)}>
        Włącz podpowiedzi{" "}
        {!!answers &&
          `(${answers.findIndex((answer) => answer.isCorrect) + 1})`}
      </Button>
      <div className="flex gap-2">
        <Button variant="destructive" onClick={() => handleResetGame()}>
          Następna gra
        </Button>

        <Button variant="destructive" onClick={() => handleResetGame(true)}>
          Następna gra (z przekazaniem puli)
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
      <b>Dodaj zespół</b>
      <NewTeam />
      <Teams isAdmin />
    </main>
  );
};

export default Page;
