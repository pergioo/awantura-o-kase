"use client";

import { FormEvent, ReactNode, useEffect, useState } from "react";
import { useShallow } from "zustand/react/shallow";

import { Answers } from "@/components/Answers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { GameWithCategoryQuestion } from "@/features/game/types";
import { useGameState, useTeamState } from "@/store";
import { ROUND_COST } from "@/lib/constans";
import { cn, formatNumber } from "@/lib/utils";

const STAGES = ["Kategoria", "Licytacja", "Pytanie", "Odpowiedź", "Wynik"];
const RAISES = [100, 200, 500];

type Props = {
  game: GameWithCategoryQuestion;
  isSpinning: boolean;
  onDrawCategory: () => void;
  onStartTime: () => void;
  onToggleTime: () => void;
  onShowHints: () => void;
  onAnswered: () => void;
  onRedrawQuestion: () => void;
  onReveal: (animate: boolean) => void;
  onFinish: (
    message: string,
    options: { winnerId?: number; passPot?: boolean },
  ) => void;
};

const CustomBid = ({
  name,
  min,
  max,
  onBid,
}: {
  name: string;
  min: number;
  max: number;
  onBid: (amount: number) => void;
}) => {
  const [value, setValue] = useState("");
  const amount = Number(value);
  const isValid = Number.isInteger(amount) && amount >= min && amount <= max;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!isValid) return;
    onBid(amount);
    setValue("");
  };

  return (
    <form onSubmit={handleSubmit} className="flex w-full items-center gap-2">
      <Input
        type="number"
        step={1}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Własna stawka (łącznie)"
        aria-label={`Własna stawka: ${name}`}
      />
      <Button type="submit" variant="secondary" disabled={!isValid}>
        Licytuj
      </Button>
      {value !== "" && !isValid && (
        <span className="text-xs text-destructive">
          {min > max
            ? "Brak środków na przebicie"
            : `Od ${formatNumber(min)} do ${formatNumber(max)}`}
        </span>
      )}
    </form>
  );
};

const Card = ({
  stage,
  title,
  hint,
  children,
}: {
  stage: number;
  title: string;
  hint: string;
  children: ReactNode;
}) => (
  <div className="flex w-full flex-col gap-3">
    <ol className="grid grid-cols-5 gap-1" aria-label="Przebieg rundy">
      {STAGES.map((name, index) => (
        <li
          key={name}
          aria-current={index === stage ? "step" : undefined}
          className={cn(
            "truncate rounded-md border px-1 py-2 text-center text-xs font-semibold",
            index < stage && "text-green-500",
            index === stage &&
              "border-primary bg-primary text-primary-foreground",
            index > stage && "text-muted-foreground",
          )}
        >
          {index < stage ? "✓ " : `${index + 1}. `}
          {name}
        </li>
      ))}
    </ol>
    <section
      className="flex flex-col gap-4 rounded-xl border-2 border-primary bg-card p-5"
      aria-live="polite"
    >
      <div>
        <p className="label">Teraz</p>
        <h2 className="text-2xl font-extrabold">{title}</h2>
        <p className="mt-1 text-muted-foreground">{hint}</p>
      </div>
      {children}
    </section>
  </div>
);

export const GuidedRound = ({
  game,
  isSpinning,
  onDrawCategory,
  onStartTime,
  onToggleTime,
  onShowHints,
  onAnswered,
  onRedrawQuestion,
  onReveal,
  onFinish,
}: Props) => {
  const { initPot, drawQuestion } = useGameState(
    useShallow((state) => ({
      initPot: state.initPot,
      drawQuestion: state.drawQuestion,
    })),
  );
  const { teams, bid, closeAuction } = useTeamState(
    useShallow((state) => ({
      teams: state.teams,
      bid: state.updateTeamAuction,
      closeAuction: state.resetTeamsAuction,
    })),
  );

  const storageKey = `leader-${game.id}`;
  const [leaderId, setLeaderId] = useState<number | null>(null);
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem(storageKey);
    } catch {}
    setLeaderId(saved ? Number(saved) : null);
  }, [storageKey]);

  const topBid = Math.max(0, ...teams.map((team) => team.inAuction));
  const leaders = teams.filter((team) => team.inAuction === topBid);
  const leader = teams.find((team) => team.id === leaderId);

  const handleCloseAuction = () => {
    const winner = leaders[0];
    if (!confirm(`Licytację wygrywa ${winner.name} (${topBid} PLN)?`)) return;
    setLeaderId(winner.id);
    try {
      sessionStorage.setItem(storageKey, String(winner.id));
    } catch {}
    closeAuction();
  };

  if (!teams.length)
    return (
      <Card
        stage={0}
        title="Dodaj drużyny"
        hint="Rozwiń „Drużyny” poniżej i dodaj co najmniej dwie."
      >
        {null}
      </Card>
    );

  if (!game.categoryId || isSpinning)
    return (
      <Card
        stage={0}
        title="Wylosuj kategorię"
        hint="Upewnij się, że gracze widzą swój ekran, i kliknij przycisk."
      >
        <Button size="lg" onClick={onDrawCategory} disabled={isSpinning}>
          {isSpinning ? "Trwa losowanie… poczekaj" : "Losuj kategorię"}
        </Button>
      </Card>
    );

  if (!game.question && !game.entryPaid)
    return (
      <Card
        stage={1}
        title="Pobierz wpisowe"
        hint={`Powiedz: „Kategoria to ${game.category?.title}”. Każda drużyna wpłaca ${ROUND_COST} PLN do puli.`}
      >
        <Button size="lg" onClick={() => initPot(game.id)}>
          Pobierz wpisowe
        </Button>
      </Card>
    );

  if (!game.question && topBid > 0)
    return (
      <Card
        stage={1}
        title="Licytacja"
        hint="Drużyny przebijają się. Gdy któraś podnosi stawkę, kliknij kwotę w jej wierszu. Gdy nikt nie chce więcej, zakończ licytację."
      >
        <ul className="flex flex-col gap-2">
          {teams.map((team) => (
            <li
              key={team.id}
              className="flex flex-wrap items-center gap-2 rounded-lg border border-l-8 p-3"
              style={{ borderLeftColor: team.color }}
            >
              <div className="min-w-40 flex-1">
                <b>{team.name}</b>
                <p className="text-sm text-muted-foreground">
                  stawka {formatNumber(team.inAuction)} · zostało{" "}
                  {formatNumber(team.balance)}
                </p>
              </div>
              {RAISES.map((raise) => {
                const amount = topBid + raise;
                return (
                  <Button
                    key={raise}
                    variant="secondary"
                    disabled={amount - team.inAuction > team.balance}
                    onClick={() => bid(game.id, team.id, amount)}
                  >
                    +{raise}
                  </Button>
                );
              })}
              <Button
                variant="outline"
                disabled={!team.balance}
                onClick={() =>
                  confirm(`${team.name} stawia wszystko?`) &&
                  bid(game.id, team.id, team.balance + team.inAuction)
                }
              >
                Va banque
              </Button>
              <CustomBid
                name={team.name}
                min={0}
                max={team.balance + team.inAuction}
                onBid={(amount) => bid(game.id, team.id, amount)}
              />
            </li>
          ))}
        </ul>
        <Button
          size="lg"
          disabled={leaders.length !== 1}
          onClick={handleCloseAuction}
        >
          {leaders.length === 1
            ? `Zakończ licytację: wygrywa ${leaders[0].name}`
            : "Remis - ktoś musi przebić stawkę"}
        </Button>
      </Card>
    );

  if (!game.question)
    return (
      <Card
        stage={2}
        title="Wylosuj pytanie"
        hint={
          leader
            ? `Odpowiada drużyna ${leader.name}. Pytanie od razu pojawi się na ekranie graczy.`
            : "Pytanie od razu pojawi się na ekranie graczy."
        }
      >
        <Button size="lg" onClick={() => drawQuestion(game.id)}>
          Losuj pytanie
        </Button>
      </Card>
    );

  const question = (
    <>
      <p className="text-xl font-bold">{game.question.title}</p>
      <p className="text-xs text-muted-foreground">
        Zielona odpowiedź jest poprawna - nie pokazuj tego ekranu graczom.
      </p>
      <Answers answers={game.question.answers} highlight />
      {!game.answerRevealed && (
        <Button variant="ghost" onClick={onRedrawQuestion}>
          Pytanie się powtórzyło? Losuj inne
        </Button>
      )}
    </>
  );
  const hints = game.showAnswers ? (
    <p className="text-sm text-muted-foreground">
      Warianty A–D są już widoczne dla graczy.
    </p>
  ) : (
    <Button variant="outline" onClick={onShowHints}>
      Opcjonalnie: pokaż graczom warianty A–D
    </Button>
  );

  if (!game.answerRevealed) {
    if (!game.answerEndTimestamp)
      return (
        <Card
          stage={3}
          title="Przeczytaj pytanie i włącz czas"
          hint="Przeczytaj pytanie na głos. Potem uruchom minutę na odpowiedź."
        >
          {question}
          {hints}
          <Button size="lg" variant="success" onClick={onStartTime}>
            Start czasu
          </Button>
        </Card>
      );

    const isPaused = !game.isAnswerTime && !!game.answerSecondsLeft;
    return (
      <Card
        stage={3}
        title={game.showAnswers ? "Odkryj odpowiedź" : "Czekaj na odpowiedź"}
        hint={
          game.showAnswers
            ? "Gdy drużyna poda odpowiedź (lub skończy się czas), odkryj poprawną."
            : "Gdy drużyna odpowie (lub skończy się czas), najpierw pokaż warianty A–D. Jeśli prosi o podpowiedź, czas ruszy od nowa."
        }
      >
        {question}
        {(game.isAnswerTime || isPaused) && (
          <Button variant="secondary" onClick={onToggleTime}>
            {isPaused ? "Wznów czas" : "Pauza"}
          </Button>
        )}
        {game.showAnswers ? (
          <Button size="lg" onClick={() => onReveal(true)}>
            Odkryj poprawną odpowiedź
          </Button>
        ) : (
          <>
            <Button size="lg" onClick={onAnswered}>
              Jest odpowiedź: pokaż warianty A–D
            </Button>
            <Button variant="outline" onClick={onShowHints}>
              Podpowiedź: pokaż warianty A–D (czas od nowa)
            </Button>
            <Button variant="ghost" onClick={() => onReveal(false)}>
              Odkryj od razu poprawną
            </Button>
          </>
        )}
      </Card>
    );
  }

  return (
    <Card
      stage={4}
      title={
        leader
          ? `Czy ${leader.name} odpowiedziała dobrze?`
          : "Kto odpowiedział dobrze?"
      }
      hint={`Do wygrania: ${formatNumber(game.pot)} PLN. Po wyborze zacznie się następna runda.`}
    >
      {question}
      <div className="grid gap-2 sm:grid-cols-2">
        {(leader ? [leader] : teams).map((team) => (
          <Button
            key={team.id}
            size="lg"
            variant="success"
            onClick={() =>
              onFinish(`Przyznać ${game.pot} PLN drużynie ${team.name}?`, {
                winnerId: team.id,
              })
            }
          >
            {leader ? "TAK - przyznaj pulę" : `Dobrze: ${team.name}`}
          </Button>
        ))}
        <Button
          size="lg"
          variant="destructive"
          onClick={() =>
            onFinish("Zła odpowiedź - przenieść pulę do następnej rundy?", {
              passPot: true,
            })
          }
        >
          {leader ? "NIE - pula przechodzi dalej" : "Nikt - pula przechodzi"}
        </Button>
      </div>
    </Card>
  );
};
