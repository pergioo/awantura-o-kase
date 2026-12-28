"use client";

import { FormEvent, ReactNode, useEffect, useState } from "react";
import { PauseIcon, PlayIcon } from "@heroicons/react/24/solid";
import { useShallow } from "zustand/react/shallow";

import { Answers } from "@/components/Answers";
import { GuidedRound } from "@/components/GuidedRound";
import { Status } from "@/components/Status";
import { Timer } from "@/components/Timer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NewTeam } from "@/features/team/components/NewTeam";
import { Teams } from "@/features/team/components/Teams";
import { useGameState, useTeamState } from "@/store";
import { answerTracks, tracks } from "@/lib/tracks";
import { useAudio } from "@/lib/useAudio";
import { ROUND_COST } from "@/lib/constans";
import { formatNumber } from "@/lib/utils";

const Step = ({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: ReactNode;
}) => (
  <section className="flex w-full flex-col gap-3 rounded-xl border bg-card p-4">
    <h2 className="flex items-center gap-2 font-bold">
      <span className="flex size-7 items-center justify-center rounded-full bg-primary text-sm text-primary-foreground">
        {number}
      </span>
      {title}
    </h2>
    {children}
  </section>
);

const Page = () => {
  const game = useGameState((state) => state.game);
  const actions = useGameState(
    useShallow((state) => ({
      initGame: state.initGame,
      updatePot: state.updatePot,
      drawCategory: state.drawCategory,
      initPot: state.initPot,
      drawQuestion: state.drawQuestion,
      runAnswering: state.runAnswering,
      setShowAnswers: state.setShowAnswers,
      toggleTimer: state.toggleTimer,
      revealAnswer: state.revealAnswer,
      finishRound: state.finishRound,
    })),
  );
  const { teams, closeAuction } = useTeamState(
    useShallow((state) => ({
      teams: state.teams,
      closeAuction: state.resetTeamsAuction,
    })),
  );
  const audio = useAudio();
  const [potInput, setPotInput] = useState("");
  // Blokada na czas animacji u graczy (14 s + 3 s pokazania wyniku).
  const [isSpinning, setIsSpinning] = useState(false);
  useEffect(() => {
    if (!isSpinning) return;
    const timeout = setTimeout(() => setIsSpinning(false), 17000);
    return () => clearTimeout(timeout);
  }, [isSpinning]);

  const handlePotChange = (event: FormEvent) => {
    event.preventDefault();
    if (!game || potInput === "") return;
    actions.updatePot(game.id, Number(potInput));
    setPotInput("");
  };

  const handleCategoryDraw = () => {
    if (!game) return;
    audio.play(tracks.drawing);
    audio.playLater(tracks.category, 16000);
    actions.drawCategory(game.id);
    setIsSpinning(true);
  };

  const handleRunAnswer = () => {
    if (!game) return;
    audio.play(answerTracks[Math.floor(Math.random() * answerTracks.length)]);
    actions.runAnswering(game.id);
  };

  const handleRedrawQuestion = () => {
    if (!game || !confirm("Wylosować inne pytanie? Czas zacznie się od nowa."))
      return;
    audio.pause();
    actions.drawQuestion(game.id);
  };

  const handleToggleHints = () => {
    if (!game) return;
    const show = !game.showAnswers;
    // Czas startuje od nowa, więc muzyka też.
    if (show && game.answerEndTimestamp && !game.answerRevealed)
      audio.play(answerTracks[Math.floor(Math.random() * answerTracks.length)]);
    actions.setShowAnswers(game.id, show);
  };

  const handleToggleTimer = () => {
    if (!game) return;
    if (game.isAnswerTime) audio.pause();
    else audio.resume();
    actions.toggleTimer(game.id);
  };

  const handleReveal = () => {
    if (!game) return;
    audio.pause();
    actions.revealAnswer(game.id);
  };

  const finish = (
    message: string,
    options: { winnerId?: number; passPot?: boolean },
  ) => {
    if (!game || !confirm(message)) return;
    audio.pause();
    actions.finishRound(game.id, options);
  };

  const canResume = !!game?.answerSecondsLeft;

  return (
    <main className="view">
      <audio {...audio.audioProps} />
      <Status />

      <div className="sticky top-0 z-40 flex w-full flex-wrap items-center justify-between gap-3 rounded-b-xl border bg-card/95 px-4 py-3 backdrop-blur">
        <div>
          <p className="label">Pula</p>
          <p className="text-2xl font-extrabold text-primary tabular-nums">
            {formatNumber(game?.pot ?? 0)} PLN
          </p>
        </div>
        <Timer className="text-3xl" />
        <Button
          variant="secondary"
          onClick={audio.isPlaying ? audio.pause : audio.resume}
          disabled={!audio.track}
        >
          {audio.isPlaying ? (
            <PauseIcon className="size-4" />
          ) : (
            <PlayIcon className="size-4" />
          )}
          {audio.track?.label ?? "Brak dźwięku"}
        </Button>
      </div>

      {!game ? (
        <Button size="lg" onClick={actions.initGame}>
          Rozpocznij nową grę
        </Button>
      ) : (
        <>
          <GuidedRound
            game={game}
            isSpinning={isSpinning}
            onDrawCategory={handleCategoryDraw}
            onStartTime={handleRunAnswer}
            onToggleTime={handleToggleTimer}
            onToggleHints={handleToggleHints}
            onRedrawQuestion={handleRedrawQuestion}
            onReveal={handleReveal}
            onFinish={finish}
          />
          <details className="w-full rounded-xl border p-3">
            <summary className="cursor-pointer font-semibold">
              Sterowanie ręczne (tylko do poprawiania pomyłek)
            </summary>
            <div className="mt-3 grid w-full items-start gap-3 md:grid-cols-2">
              <Step number={1} title="Kategoria">
                <p className="text-xl font-bold">
                  {game.category?.title ?? "—"}
                </p>
                <Button onClick={handleCategoryDraw} disabled={!!game.question}>
                  Wylosuj kategorię
                </Button>
              </Step>

              <Step number={2} title="Licytacja">
                <Button
                  onClick={() => actions.initPot(game.id)}
                  disabled={game.entryPaid}
                >
                  {game.entryPaid
                    ? "Wpisowe pobrane ✓"
                    : `Pobierz wpisowe (${ROUND_COST} PLN)`}
                </Button>
                <Button variant="secondary" onClick={closeAuction}>
                  Zamknij licytację
                </Button>
                <form onSubmit={handlePotChange} className="flex gap-1">
                  <Input
                    type="number"
                    min={0}
                    step={1}
                    value={potInput}
                    onChange={(e) => setPotInput(e.target.value)}
                    placeholder="Ręczna korekta puli"
                    aria-label="Ręczna korekta puli"
                  />
                  <Button type="submit" variant="outline">
                    Ustaw
                  </Button>
                </form>
              </Step>

              <Step number={3} title="Pytanie">
                <Button
                  onClick={() =>
                    game.question
                      ? handleRedrawQuestion()
                      : actions.drawQuestion(game.id)
                  }
                  disabled={!game.categoryId || !!game.answerRevealed}
                >
                  {game.question ? "Wylosuj inne pytanie" : "Wylosuj pytanie"}
                </Button>
                {game.question && (
                  <>
                    <p className="font-semibold">{game.question.title}</p>
                    <Answers
                      answers={game.question.answers}
                      highlight
                      className="text-sm"
                    />
                    <Button
                      variant="secondary"
                      aria-pressed={game.showAnswers}
                      onClick={handleToggleHints}
                    >
                      {game.showAnswers ? "Ukryj" : "Pokaż"} podpowiedzi graczom
                    </Button>
                  </>
                )}
              </Step>

              <Step number={4} title="Odpowiedź">
                <Button
                  variant="success"
                  onClick={handleRunAnswer}
                  disabled={!game.question}
                >
                  {game.answerEndTimestamp ? "Zrestartuj czas" : "Start czasu"}
                </Button>
                <Button
                  variant="secondary"
                  onClick={handleToggleTimer}
                  disabled={!game.isAnswerTime && !canResume}
                >
                  {!game.isAnswerTime && canResume ? "Wznów czas" : "Pauza"}
                </Button>
                <Button
                  onClick={handleReveal}
                  disabled={!game.question || game.answerRevealed}
                >
                  Odkryj poprawną odpowiedź
                </Button>
              </Step>

              <div className="md:col-span-2">
                <Step number={5} title="Zakończ rundę">
                  <p className="label">Dobra odpowiedź — pula dla:</p>
                  <div className="flex flex-wrap gap-2">
                    {teams.map((team) => (
                      <Button
                        key={team.id}
                        variant="outline"
                        className="border-2"
                        style={{ borderColor: team.color }}
                        onClick={() =>
                          finish(
                            `Przyznać ${game.pot} PLN drużynie ${team.name}?`,
                            { winnerId: team.id },
                          )
                        }
                      >
                        {team.name}
                      </Button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2 border-t pt-3">
                    <Button
                      onClick={() =>
                        finish("Przenieść pulę do następnej rundy?", {
                          passPot: true,
                        })
                      }
                    >
                      Zła odpowiedź — pula przechodzi
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() =>
                        finish("Następna runda? Pula przepadnie.", {})
                      }
                    >
                      Następna runda bez puli
                    </Button>
                  </div>
                </Step>
              </div>
            </div>
          </details>
        </>
      )}

      <details className="w-full rounded-xl border p-3">
        <summary className="cursor-pointer font-semibold">Dźwięki</summary>
        <div className="mt-3">
          <div className="flex w-full flex-wrap gap-1" aria-label="Dźwięki">
            {[...Object.values(tracks), ...answerTracks].map((track) => (
              <Button
                key={track.id}
                size="sm"
                variant={
                  audio.isPlaying && audio.track?.id === track.id
                    ? "default"
                    : "secondary"
                }
                onClick={() => audio.play(track)}
              >
                {track.label}
              </Button>
            ))}
          </div>
        </div>
      </details>

      <details className="w-full rounded-xl border p-3" open={!teams.length}>
        <summary className="cursor-pointer font-semibold">
          Drużyny (dodawanie i korekty)
        </summary>
        <div className="mt-3 flex flex-col items-center gap-3">
          <Teams isAdmin />
          <NewTeam />
        </div>
      </details>
    </main>
  );
};

export default Page;
