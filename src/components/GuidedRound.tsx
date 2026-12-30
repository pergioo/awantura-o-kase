"use client";

import { FormEvent, ReactNode, useEffect, useState } from "react";
import {
  Check,
  Eye,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Shuffle,
  Sparkles,
  Users,
} from "lucide-react";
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
  onAddTeamClick?: () => void;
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
  const isValid =
    value !== "" && Number.isInteger(amount) && amount >= min && amount <= max;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!isValid) return;
    onBid(amount);
    setValue("");
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
      <Input
        type="number"
        step={1}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Łącznie…"
        aria-label={`Własna stawka: ${name}`}
        className={cn(
          "h-8 w-24 text-xs sm:w-28",
          value !== "" && !isValid && "border-destructive",
        )}
      />
      <Button
        type="submit"
        size="sm"
        variant="outline"
        disabled={!isValid}
        className="h-8 px-2.5 text-xs"
      >
        Ustaw
      </Button>
    </form>
  );
};

const Card = ({
  stage,
  title,
  hint,
  badge,
  footer,
  children,
}: {
  stage: number;
  title: string;
  hint: string;
  badge?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}) => (
  <div className="flex w-full flex-col gap-3">
    <ol className="grid grid-cols-5 gap-1.5" aria-label="Przebieg rundy">
      {STAGES.map((name, index) => (
        <li
          key={name}
          aria-current={index === stage ? "step" : undefined}
          className={cn(
            "flex items-center justify-center gap-1 truncate rounded-lg border px-1.5 py-1.5 text-center text-xs font-semibold transition-colors",
            index < stage && "border-green-500/30 bg-green-500/10 text-green-400",
            index === stage &&
              "border-primary bg-primary text-primary-foreground",
            index > stage && "bg-card/50 text-muted-foreground",
          )}
        >
          {index < stage ? (
            <Check className="size-3 shrink-0" />
          ) : (
            <span>{index + 1}.</span>
          )}
          <span className="truncate">{name}</span>
        </li>
      ))}
    </ol>

    <section
      className="flex flex-col gap-4 rounded-xl border-2 border-primary/80 bg-card p-5"
      aria-live="polite"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="label">Krok {stage + 1} z 5</span>
            {badge}
          </div>
          <h2 className="text-xl font-extrabold sm:text-2xl">{title}</h2>
          <p className="text-sm text-muted-foreground">{hint}</p>
        </div>
      </div>

      {children}

      {footer && (
        <div className="flex flex-wrap items-center gap-2 border-t pt-3">
          {footer}
        </div>
      )}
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
  onAddTeamClick,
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
    if (
      !confirm(`Licytację wygrywa ${winner.name} (${formatNumber(topBid)} PLN)?`)
    )
      return;
    setLeaderId(winner.id);
    try {
      sessionStorage.setItem(storageKey, String(winner.id));
    } catch {}
    closeAuction();
  };

  const redrawCategoryButton = (
    <Button
      type="button"
      size="sm"
      variant="ghost"
      onClick={onDrawCategory}
      disabled={isSpinning}
      className="text-xs text-muted-foreground"
    >
      <Shuffle className="size-3.5" />
      Wylosuj inną kategorię
    </Button>
  );

  if (!teams.length)
    return (
      <Card
        stage={0}
        title="Dodaj drużyny"
        hint="Dodaj co najmniej dwie drużyny w panelu Drużyny, aby rozpocząć rozgrywkę."
      >
        {onAddTeamClick && (
          <Button size="lg" variant="secondary" onClick={onAddTeamClick}>
            <Users className="size-4" />
            Przejdź do dodawania drużyn
          </Button>
        )}
      </Card>
    );

  if (!game.categoryId || isSpinning)
    return (
      <Card
        stage={0}
        title="Wylosuj kategorię"
        hint="Upewnij się, że ekran graczy jest widoczny, i rozpocznij losowanie."
      >
        <Button size="lg" onClick={onDrawCategory} disabled={isSpinning}>
          <Shuffle className={cn("size-4", isSpinning && "animate-spin")} />
          {isSpinning ? "Trwa losowanie… poczekaj" : "Losuj kategorię"}
        </Button>
      </Card>
    );

  const categoryBadge = game.category && (
    <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-semibold text-foreground">
      {game.category.title}
    </span>
  );

  if (!game.question && !game.entryPaid)
    return (
      <Card
        stage={1}
        title="Pobierz wpisowe"
        hint={`Ogłoś kategorię „${game.category?.title}”. Każda drużyna wpłaca ${formatNumber(ROUND_COST)} PLN do puli.`}
        badge={categoryBadge}
        footer={redrawCategoryButton}
      >
        <Button size="lg" onClick={() => initPot(game.id)}>
          Pobierz wpisowe ({formatNumber(ROUND_COST)} PLN / drużynę)
        </Button>
      </Card>
    );

  if (!game.question && topBid > 0)
    return (
      <Card
        stage={1}
        title="Licytacja"
        hint="Klikaj podbicia przy drużynach. Gdy nikt nie przebija, zakończ licytację."
        badge={
          <>
            {categoryBadge}
            <span className="rounded-md bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary tabular-nums">
              Najwyższa stawka: {formatNumber(topBid)} PLN
            </span>
          </>
        }
        footer={
          <>
            {redrawCategoryButton}
            {leaders.length !== 1 && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="text-xs text-muted-foreground"
                onClick={() =>
                  confirm("Zamknąć licytację mimo remisu (wyzerować stawki)?") &&
                  closeAuction()
                }
              >
                Zamknij licytację bez lidera
              </Button>
            )}
          </>
        }
      >
        <ul className="flex flex-col gap-2.5">
          {teams.map((team) => {
            const isTeamLeader =
              leaders.length === 1 && leaders[0].id === team.id;
            return (
              <li
                key={team.id}
                className={cn(
                  "flex flex-col gap-2.5 rounded-lg border border-l-8 bg-background/40 p-3 transition-colors",
                  isTeamLeader && "border-primary/60 bg-primary/5",
                )}
                style={{ borderLeftColor: team.color }}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{team.name}</span>
                    {isTeamLeader && (
                      <span className="rounded bg-primary/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                        Prowadzi
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    stawka{" "}
                    <strong className="text-foreground">
                      {formatNumber(team.inAuction)}
                    </strong>{" "}
                    · budżet{" "}
                    <strong className="text-foreground">
                      {formatNumber(team.balance)}
                    </strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {RAISES.map((raise) => {
                      const amount = topBid + raise;
                      return (
                        <Button
                          key={raise}
                          type="button"
                          size="sm"
                          variant="secondary"
                          title={`Postaw łącznie ${formatNumber(amount)} PLN`}
                          disabled={amount - team.inAuction > team.balance}
                          onClick={() => bid(game.id, team.id, amount)}
                        >
                          +{raise}
                        </Button>
                      );
                    })}
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={!team.balance}
                      onClick={() =>
                        confirm(`${team.name} stawia wszystko?`) &&
                        bid(game.id, team.id, team.balance + team.inAuction)
                      }
                    >
                      Va banque
                    </Button>
                  </div>
                  <CustomBid
                    name={team.name}
                    min={0}
                    max={team.balance + team.inAuction}
                    onBid={(amount) => bid(game.id, team.id, amount)}
                  />
                </div>
              </li>
            );
          })}
        </ul>

        <Button
          size="lg"
          disabled={leaders.length !== 1}
          onClick={handleCloseAuction}
        >
          {leaders.length === 1
            ? `Zakończ licytację — wygrywa ${leaders[0].name} (${formatNumber(topBid)} PLN)`
            : "Remis — ktoś musi przebić stawkę"}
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
        badge={
          <>
            {categoryBadge}
            {leader && (
              <span
                className="rounded-md border px-2 py-0.5 text-xs font-semibold"
                style={{ borderColor: leader.color }}
              >
                Odpowiada: {leader.name}
              </span>
            )}
          </>
        }
        footer={redrawCategoryButton}
      >
        <Button size="lg" onClick={() => drawQuestion(game.id)}>
          <Sparkles className="size-4" />
          Losuj pytanie
        </Button>
      </Card>
    );

  const leaderBadge = leader && (
    <span
      className="rounded-md border px-2 py-0.5 text-xs font-semibold"
      style={{ borderColor: leader.color }}
    >
      Odpowiada: {leader.name}
    </span>
  );

  const questionBlock = (
    <div className="flex flex-col gap-2.5 rounded-lg border bg-background/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>Widok prowadzącego (zielona odpowiedź jest poprawna)</span>
        {game.showAnswers && (
          <span className="rounded bg-primary/15 px-2 py-0.5 font-medium text-primary">
            Warianty A–D widoczne dla graczy
          </span>
        )}
      </div>
      <p className="text-lg font-bold leading-snug sm:text-xl">
        {game.question.title}
      </p>
      <Answers answers={game.question.answers} highlight className="text-sm" />
    </div>
  );

  if (!game.answerRevealed) {
    if (!game.answerEndTimestamp)
      return (
        <Card
          stage={3}
          title="Przeczytaj pytanie i uruchom czas"
          hint="Przeczytaj pytanie na głos, a potem włącz minutę na odpowiedź."
          badge={
            <>
              {categoryBadge}
              {leaderBadge}
            </>
          }
          footer={
            <>
              {!game.showAnswers && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={onShowHints}
                >
                  <Eye className="size-3.5" />
                  Pokaż warianty A–D
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => onReveal(false)}
                className="text-muted-foreground"
              >
                Odkryj poprawną
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={onRedrawQuestion}
                className="text-muted-foreground"
              >
                <RefreshCw className="size-3.5" />
                Losuj inne pytanie
              </Button>
            </>
          }
        >
          {questionBlock}
          <Button size="lg" variant="success" onClick={onStartTime}>
            <Play className="size-4" />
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
            ? "Gdy drużyna poda odpowiedź lub minie czas, odkryj poprawną odpowiedź."
            : "Gdy drużyna odpowie, pokaż warianty A–D (czas zatrzyma się). Jeśli prosi o podpowiedź, czas ruszy od nowa."
        }
        badge={
          <>
            {categoryBadge}
            {leaderBadge}
          </>
        }
        footer={
          <>
            {(game.isAnswerTime || isPaused) && (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={onToggleTime}
              >
                {isPaused ? (
                  <>
                    <Play className="size-3.5" />
                    Wznów czas
                  </>
                ) : (
                  <>
                    <Pause className="size-3.5" />
                    Pauza
                  </>
                )}
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onStartTime}
            >
              <RotateCcw className="size-3.5" />
              Zrestartuj czas
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => onReveal(false)}
              className="text-muted-foreground"
            >
              Odkryj od razu
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={onRedrawQuestion}
              className="text-muted-foreground"
            >
              <RefreshCw className="size-3.5" />
              Losuj inne pytanie
            </Button>
          </>
        }
      >
        {questionBlock}
        {game.showAnswers ? (
          <Button size="lg" onClick={() => onReveal(true)}>
            Odkryj poprawną odpowiedź (z animacją)
          </Button>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            <Button size="lg" onClick={onAnswered}>
              Jest odpowiedź: pokaż A–D
            </Button>
            <Button size="lg" variant="outline" onClick={onShowHints}>
              Podpowiedź: A–D (czas od nowa)
            </Button>
          </div>
        )}
      </Card>
    );
  }

  const otherTeams = leader
    ? teams.filter((team) => team.id !== leader.id)
    : [];

  return (
    <Card
      stage={4}
      title={
        leader
          ? `Czy ${leader.name} odpowiedziała dobrze?`
          : "Kto odpowiedział dobrze?"
      }
      hint={`Do wygrania: ${formatNumber(game.pot)} PLN. Wybór zakończy rundę i rozpocznie kolejną.`}
      badge={
        <>
          {categoryBadge}
          {leaderBadge}
        </>
      }
      footer={
        <>
          {otherTeams.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-muted-foreground">
                Przyznaj innej:
              </span>
              {otherTeams.map((team) => (
                <Button
                  key={team.id}
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 border-2 px-2 text-xs"
                  style={{ borderColor: team.color }}
                  onClick={() =>
                    onFinish(
                      `Przyznać ${formatNumber(game.pot)} PLN drużynie ${team.name}?`,
                      { winnerId: team.id },
                    )
                  }
                >
                  {team.name}
                </Button>
              ))}
            </div>
          )}
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="ml-auto text-xs text-destructive hover:bg-destructive/15 hover:text-destructive"
            onClick={() =>
              onFinish("Następna runda? Pula przepadnie.", {})
            }
          >
            Następna runda bez puli
          </Button>
        </>
      }
    >
      {questionBlock}
      <div className="grid gap-2 sm:grid-cols-2">
        {(leader ? [leader] : teams).map((team) => (
          <Button
            key={team.id}
            size="lg"
            variant="success"
            onClick={() =>
              onFinish(
                `Przyznać ${formatNumber(game.pot)} PLN drużynie ${team.name}?`,
                { winnerId: team.id },
              )
            }
          >
            {leader
              ? `TAK — ${formatNumber(game.pot)} PLN dla ${team.name}`
              : `Dobrze: ${team.name}`}
          </Button>
        ))}
        <Button
          size="lg"
          variant="destructive"
          onClick={() =>
            onFinish("Zła odpowiedź — przenieść pulę do następnej rundy?", {
              passPot: true,
            })
          }
        >
          {leader ? "NIE — pula przechodzi dalej" : "Nikt — pula przechodzi"}
        </Button>
      </div>
    </Card>
  );
};
