"use client";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { NewTeam } from "@/features/team/components/NewTeam";
import { Teams } from "@/features/team/components/Teams";
import { useGameState, useTeamState } from "@/store";
import { useShallow } from "zustand/react/shallow";
import { cn } from "@/lib/utils";
import { Timer } from "@/components/Timer";
import { Track, tracks, tracksAnswers } from "@/lib/tracks";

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
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const potRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/socket");
  }, []);

  //  AUDIO LOGIC

  useEffect(() => {
    if (audioRef.current && currentTrack) {
      audioRef.current.src = currentTrack.src;
      if (
        isPlaying &&
        String(currentTrack?.id) !== audioRef.current.dataset.lastId
      ) {
        audioRef.current.play().catch((e) => {
          console.error("Błąd odtwarzania:", e);
          setIsPlaying(false);
        });
        audioRef.current.dataset.lastId = currentTrack.id.toString();
      }
    }
  }, [currentTrack]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => setIsPlaying(false);

    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("ended", handleEnded);
    };
  }, []);

  const toggleGlobalPlayPause = () => {
    if (!audioRef.current || !currentTrack) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
  };

  const playTrack = (track: Track) => {
    const audio = audioRef.current;
    if (currentTrack?.id !== track.id) {
      setCurrentTrack(track);
      setIsPlaying(true);
      return;
    }
    if (isPlaying) {
      audio?.pause();
      setIsPlaying(false);
    } else {
      if (audio) {
        audio.currentTime = 0;
        audio.play().catch((e) => {
          console.error("Błąd odtwarzania:", e);
        });
      }
      setIsPlaying(true);
    }
  };

  // GAME LOGIC

  const handlePotChange = () => {
    if (gameId && potRef.current && +potRef.current.value >= 0) {
      updatePot(gameId, +potRef.current.value);
    }
  };
  const handleRoundStart = () => {
    initGame();
  };
  const handleCategoryDraw = () => {
    if (gameId) {
      const drawingAudio = tracks.find((t) => t.name === "drawing");
      if (!drawingAudio) return;
      playTrack(drawingAudio);
      setTimeout(() => {
        const beforeQuestionAudio = tracks.find(
          (t) => t.name === "before-question"
        );
        if (!beforeQuestionAudio) return;
        playTrack(beforeQuestionAudio);
      }, 16000);
      drawCategory(gameId);
    }
  };
  const handleAuctionStart = () => {
    if (gameId) {
      initPot(gameId);
    }
  };
  const handleAuctionEnd = () => {
    if (gameId) {
      resetAuctionPlayers();
    }
  };
  const handleQuestionDraw = () => {
    if (gameId && categoryId) {
      drawQuestion(gameId, categoryId);
    }
  };
  const handleRunAnswer = (showAnswers = false) => {
    if (gameId) {
      const answerAudio =
        tracksAnswers[Math.floor(Math.random() * tracksAnswers.length)];
      if (!answerAudio) return;
      playTrack(answerAudio);
      runAnswering(gameId, showAnswers);
    }
  };
  const handleToggleTimer = () => {
    if (gameId) {
      toggleGlobalPlayPause();
      toggleTimer(gameId);
    }
  };
  const handleResetGame = (passPot = false) => {
    if (gameId) {
      audioRef.current?.pause();
      resetGame(gameId, passPot);
    }
  };

  const date = answerEndTimestamp
    ? new Date(answerEndTimestamp).getTime()
    : null;

  return (
    <main className="view">
      <audio ref={audioRef} />
      <div className="flex gap-1 flex-wrap">
        <Button onClick={toggleGlobalPlayPause}>
          {isPlaying ? "Pauza" : "Odtwarzaj"}
        </Button>
        {tracks.map((track) => (
          <Button
            key={track.id}
            onClick={() => playTrack(track)}
            variant={
              currentTrack?.id === track.id && isPlaying
                ? "default"
                : "secondary"
            }
          >
            {track.name}
          </Button>
        ))}
      </div>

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
